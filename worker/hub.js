/* The Agenda's side of 7donuts Accounts (accounts/PROTOCOL.md).

   Switched on by two settings: ACCOUNTS_URL (a var) and
   ACCOUNTS_CLIENT_SECRET (a secret). Without both, /auth/login goes straight
   to Battle.net exactly as before, so this can ship ahead of the hub.

   With them, sign-in goes through the hub, which hands back the same
   Battle.net account id the Agenda has always keyed everything by, plus a
   live Battle.net token, so nothing downstream changes: the session is
   still a JWT with `sub` = Battle.net id, and the token still lands in KV
   at token:<sub>. What the hub adds is `acct` and `sid` in that JWT, which
   is what lets a sign-out elsewhere end it here. */

import { randomToken, pkceChallenge, logoutHint, checkBodySignature } from '../accounts/src/crypto.js';

export const HUB_CLIENT_ID = 'agenda';
const COOKIE = '__Host-agenda_hub';
const SIGNOUT_TTL = 8 * 86400; // longer than a session JWT lives (7 days)

export function hubOn(env) {
  return !!(env && env.ACCOUNTS_URL && env.ACCOUNTS_CLIENT_SECRET && /^https:\/\//.test(env.ACCOUNTS_URL));
}

function hubBase(env) {
  return String(env.ACCOUNTS_URL).replace(/\/+$/, '');
}

function readCookie(request, name) {
  const m = (request.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? m[1] : null;
}

/** The redirect to the hub's /authorize, with PKCE kept in a cookie here. */
export async function startHubLogin(url, env, { region = 'us', popup = false, prompt = '' } = {}) {
  const state = randomToken(24);
  const verifier = randomToken(48);
  const q = new URLSearchParams({
    client_id: HUB_CLIENT_ID,
    redirect_uri: `${url.origin}/auth/callback`,
    state,
    code_challenge: await pkceChallenge(verifier),
    code_challenge_method: 'S256',
    need: 'battlenet',
    region,
  });
  if (prompt === 'login') q.set('prompt', 'login');
  const cookie = [state, verifier, region, popup ? '1' : '0'].join('~');
  return {
    location: `${hubBase(env)}/authorize?${q}`,
    setCookie: `${COOKIE}=${cookie}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
  };
}

export const clearHubCookie = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

/** True when this callback is the end of a hub sign-in this browser started. */
export function isHubCallback(request) {
  return !!readCookie(request, COOKIE);
}

/**
 * Finishes a hub sign-in. Returns
 *   { ok: true, popup, region, session: {sub, battletag, region, acct, sid}, token, expiresIn }
 *   { ok: false, popup, status, reason }   reason: 'cancelled' | 'state' | 'exchange' | 'no_battlenet'
 */
export async function finishHubLogin(request, env, fetchFn = fetch) {
  const url = new URL(request.url);
  const [state, verifier, region = 'us', popupFlag] = (readCookie(request, COOKIE) || '').split('~');
  const popup = popupFlag === '1';
  if (!state || !verifier || url.searchParams.get('state') !== state) return { ok: false, popup, status: 400, reason: 'state' };
  if (url.searchParams.get('error')) return { ok: false, popup, status: 200, reason: 'cancelled' };

  let res;
  try {
    res = await fetchFn(`${hubBase(env)}/token`, {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + btoa(`${HUB_CLIENT_ID}:${env.ACCOUNTS_CLIENT_SECRET}`),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: url.searchParams.get('code') || '',
        redirect_uri: `${url.origin}/auth/callback`,
        code_verifier: verifier,
      }),
    });
  } catch {
    return { ok: false, popup, status: 502, reason: 'exchange' };
  }
  if (!res.ok) return { ok: false, popup, status: 502, reason: 'exchange' };
  const body = await res.json().catch(() => null);
  const bnet = body && body.logins && body.logins.battlenet;
  // The Agenda asked with need=battlenet, so this only happens if the hub
  // misbehaves; without a Battle.net id there is nothing to key the data by.
  if (!bnet || !/^\d{1,20}$/.test(String(bnet.id)) || !bnet.access_token) {
    return { ok: false, popup, status: 502, reason: 'no_battlenet' };
  }
  const now = Math.floor(Date.now() / 1000);
  return {
    ok: true,
    popup,
    region,
    token: bnet.access_token,
    expiresIn: Math.max(60, Math.min(86400, (Number(bnet.expires_at) || now + 3600) - now)),
    session: {
      sub: String(bnet.id),
      battletag: bnet.battletag || '',
      region: ['us', 'eu', 'kr', 'tw'].includes(region) ? region : 'us',
      acct: String(body.account && body.account.id || ''),
      sid: /^[0-9a-f]{32}$/.test(body.sid || '') ? body.sid : '',
    },
  };
}

/** Where /auth/logout sends the browser once the Agenda's own cookie is gone. */
export async function hubLogoutUrl(env, returnUrl) {
  const t = Math.floor(Date.now() / 1000);
  const q = new URLSearchParams({
    client_id: HUB_CLIENT_ID,
    return: returnUrl,
    hint: await logoutHint(env.ACCOUNTS_CLIENT_SECRET, HUB_CLIENT_ID, t),
  });
  return `${hubBase(env)}/logout?${q}`;
}

/* ── Revocation ──────────────────────────────────────────────────────────
   One KV record per member, signout:<sub> = { all: iat, sids: { sid: iat } }.
   A hub session JWT issued at or before `all`, or carrying a listed sid, is
   no longer accepted. Sessions from before the hub (no `acct`) are never
   looked up, so they cost no read. */

export async function markSignedOut(env, sub, { sid = '', iat }) {
  if (!env.USER_DATA || !sub) return;
  const key = 'signout:' + sub;
  const rec = (await env.USER_DATA.get(key, { type: 'json' })) || { all: 0, sids: {} };
  const floor = iat - SIGNOUT_TTL;
  for (const [k, v] of Object.entries(rec.sids || {})) if (v < floor) delete rec.sids[k];
  if (sid) rec.sids = { ...(rec.sids || {}), [sid]: iat };
  else rec.all = Math.max(rec.all || 0, iat);
  await env.USER_DATA.put(key, JSON.stringify(rec), { expirationTtl: SIGNOUT_TTL });
}

export async function isSignedOut(env, payload) {
  if (!payload || !payload.acct || !env.USER_DATA) return false;
  const rec = await env.USER_DATA.get('signout:' + payload.sub, { type: 'json' });
  if (!rec) return false;
  if (rec.all && payload.iat <= rec.all) return true;
  return !!(payload.sid && rec.sids && rec.sids[payload.sid]);
}

/** POST /auth/hub/logout: the hub telling the Agenda someone signed out. */
export async function handleHubBackchannel(request, env) {
  if (!hubOn(env)) return new Response('Not found', { status: 404 });
  const raw = await request.text();
  const now = Math.floor(Date.now() / 1000);
  const ok = await checkBodySignature(env.ACCOUNTS_CLIENT_SECRET, request.headers.get('X-Accounts-Signature'), raw, now);
  if (!ok) return new Response('Bad signature', { status: 401 });
  let body;
  try { body = JSON.parse(raw); } catch { return new Response('Bad JSON', { status: 400 }); }
  const sub = body && body.logins && body.logins.battlenet;
  if (body.event === 'signout' && sub && /^\d{1,20}$/.test(String(sub))) {
    const iat = Number.isFinite(body.iat) ? Math.min(body.iat, now) : now;
    await markSignedOut(env, String(sub), { sid: /^[0-9a-f]{32}$/.test(body.sid || '') ? body.sid : '', iat });
  }
  return new Response(null, { status: 204 });
}
