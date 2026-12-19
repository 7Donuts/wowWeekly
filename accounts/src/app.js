/* The accounts hub: every route, as one function of (request) with its
   storage, secrets, clock and outbound fetch passed in. The Durable Object in
   index.js supplies the real ones; the tests supply fakes. PROTOCOL.md is the
   contract with the sites. */

import {
  seal, unseal, randomToken, pkceChallenge, safeEqual, hmacHex, derive,
  encrypt, decrypt, checkLogoutHint, signBody,
} from './crypto.js';
import { CLIENTS, getClient, allClients, clientReturn } from './clients.js';
import { PROVIDER_INFO, REGIONS, providerReady, authorizeUrl, exchange } from './providers.js';
import * as S from './store.js';
import { page, messagePage, signinPage, accountPage, confirmLogoutPage } from './pages.js';

const SESSION_COOKIE = '__Host-acct';
const REQ_COOKIE = '__Host-acct_req';
const OAUTH_COOKIE = '__Host-acct_oauth';
const BNET_MIN_LIFE = 15 * 60;
const STATE_RE = /^[A-Za-z0-9._-]{16,256}$/;
const CHALLENGE_RE = /^[A-Za-z0-9_-]{43}$/;
const VERIFIER_RE = /^[A-Za-z0-9._~-]{43,128}$/;

function cookies(request) {
  const out = {};
  for (const part of (request.headers.get('Cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

function setCookie(name, value, maxAge) {
  return `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

function redirect(location, setCookies = []) {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  for (const c of setCookies) headers.append('Set-Cookie', c);
  return new Response(null, { status: 302, headers });
}

function withCookies(res, setCookies) {
  for (const c of setCookies) res.headers.append('Set-Cookie', c);
  return res;
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Pragma: 'no-cache' },
  });
}

function withQuery(base, params) {
  const u = new URL(base);
  for (const [k, v] of Object.entries(params)) if (v != null) u.searchParams.set(k, v);
  return u.href;
}

/**
 * @param {object} deps
 *   db       { all, first, run, tx } over SQLite
 *   env      secrets: HUB_SECRET, BNET_*, DISCORD_*, CLIENT_SECRET_*
 *   fetch    outbound fetch (Battle.net, Discord, back-channel)
 *   now      () => unix seconds
 *   clients  client registry (defaults to clients.js)
 *   waitUntil optional, for back-channel calls that should not hold a response
 */
export function createHub(deps) {
  const { db, env } = deps;
  const fetchFn = deps.fetch || fetch;
  const now = deps.now || (() => Math.floor(Date.now() / 1000));
  const registry = deps.clients || CLIENTS;
  let migrated = false;

  const ready = () => ({ battlenet: providerReady(env, 'battlenet'), discord: providerReady(env, 'discord') });
  const client = (id) => getClient(env, id, registry);

  async function csrfFor(session) {
    return hmacHex(await derive(env.HUB_SECRET, 'csrf'), session.token_hash);
  }

  async function checkForm(request, session) {
    const origin = request.headers.get('Origin');
    if (origin && origin !== new URL(request.url).origin) return null;
    let form;
    try { form = new URLSearchParams(await request.text()); } catch { return null; }
    if (session) {
      if (!safeEqual(form.get('csrf') || '', await csrfFor(session))) return null;
    }
    return form;
  }

  async function currentSession(request) {
    return S.readSession(db, cookies(request)[SESSION_COOKIE], now());
  }

  async function pendingRequest(request) {
    const r = await unseal(env.HUB_SECRET, 'req', cookies(request)[REQ_COOKIE]);
    return r && r.exp > now() ? r : null;
  }

  async function startSession(accountId, request) {
    const old = await currentSession(request);
    if (old) S.endSession(db, old.token_hash);
    const { token } = await S.createSession(db, accountId, now());
    return setCookie(SESSION_COOKIE, token, S.SESSION_DAYS * 86400);
  }

  /* ── /authorize ──────────────────────────────────────────────────── */

  async function authorize(request, url) {
    const q = url.searchParams;
    const c = client(q.get('client_id'));
    if (!c) return messagePage('Unknown site', 'This sign-in link is not from a site that uses 7donuts Accounts.', { status: 400 });
    const redirectUri = q.get('redirect_uri') || '';
    if (!c.redirects.includes(redirectUri)) return messagePage('Wrong return address', 'This sign-in link does not lead back to the site it names.', { status: 400 });
    const state = q.get('state') || '';
    const challenge = q.get('code_challenge') || '';
    if (!STATE_RE.test(state) || !CHALLENGE_RE.test(challenge) || q.get('code_challenge_method') !== 'S256') {
      return messagePage('Incomplete sign-in link', 'This sign-in link is missing a part it needs. Go back and try again.', { status: 400 });
    }
    const prompt = q.get('prompt') || '';
    const need = q.get('need') || '';
    const region = q.get('region') || '';
    if (!['', 'none', 'login'].includes(prompt) || !['', 'battlenet'].includes(need) || (region && !REGIONS.includes(region))) {
      return messagePage('Incomplete sign-in link', 'This sign-in link asks for something the hub does not offer.', { status: 400 });
    }

    const back = (params) => redirect(withQuery(redirectUri, { ...params, state }), [setCookie(REQ_COOKIE, '', 0)]);
    const remember = async () => {
      const keep = new URLSearchParams(q);
      keep.delete('prompt');
      const v = await seal(env.HUB_SECRET, 'req', { q: keep.toString(), c: c.id, need, region, exp: now() + 600 });
      return setCookie(REQ_COOKIE, v, 600);
    };

    const session = prompt === 'login' ? null : await currentSession(request);
    if (!session) {
      if (prompt === 'none') return back({ error: 'login_required' });
      return redirect('/signin', [await remember()]);
    }

    if (need === 'battlenet') {
      const bnet = S.loginsOf(db, session.account_id).find((l) => l.provider === 'battlenet');
      const live = bnet && bnet.token_enc && bnet.token_expires_at - now() >= BNET_MIN_LIFE;
      if (!live) {
        if (prompt === 'none') return back({ error: 'interaction_required' });
        // A known Battle.net login whose token has lapsed: go straight to
        // Battle.net, which normally answers without asking anything.
        if (bnet && providerReady(env, 'battlenet')) {
          return redirect(`/signin/battlenet${region ? `?region=${region}` : ''}`, [await remember()]);
        }
        return redirect('/signin', [await remember()]);
      }
    }

    const code = await S.issueCode(db, {
      clientId: c.id, redirectUri, challenge, accountId: session.account_id, authTime: session.auth_time, sid: session.sid,
    }, now());
    S.touchGrant(db, session.account_id, c.id, now());
    return back({ code });
  }

  /* ── Sign-in pages and provider round trips ──────────────────────── */

  async function signin(request, url) {
    const req = await pendingRequest(request);
    const c = req ? client(req.c) : null;
    const session = await currentSession(request);
    return signinPage({
      clientName: c ? c.name : '',
      need: req ? req.need : '',
      region: (req && req.region) || url.searchParams.get('region') || '',
      ready: ready(),
      session,
      csrf: session ? await csrfFor(session) : '',
      signedOut: url.searchParams.get('signedout') === '1',
    });
  }

  async function startProvider(provider, mode, url) {
    if (!PROVIDER_INFO[provider] || !providerReady(env, provider)) {
      return messagePage('Not available', 'That sign-in is not available right now.', { status: 404 });
    }
    const region = REGIONS.includes(url.searchParams.get('region')) ? url.searchParams.get('region') : 'us';
    const nonce = randomToken(16);
    const state = await seal(env.HUB_SECRET, 'oauth', { p: provider, n: nonce, m: mode, r: region, exp: now() + 600 });
    const location = authorizeUrl(env, provider, { redirectUri: `${url.origin}/callback/${provider}`, state, region });
    return redirect(location, [setCookie(OAUTH_COOKIE, nonce, 600)]);
  }

  async function callback(request, url, provider) {
    const clear = setCookie(OAUTH_COOKIE, '', 0);
    const req = await pendingRequest(request);
    const reqClient = req ? client(req.c) : null;

    if (url.searchParams.get('error')) {
      // Cancelled at Battle.net or Discord: hand the answer to the site that asked.
      if (reqClient) {
        const p = new URLSearchParams(req.q);
        const redirectUri = p.get('redirect_uri');
        if (reqClient.redirects.includes(redirectUri)) {
          return redirect(withQuery(redirectUri, { error: 'access_denied', state: p.get('state') }), [clear, setCookie(REQ_COOKIE, '', 0)]);
        }
      }
      return withCookies(messagePage('Sign-in cancelled', 'Nothing was changed.'), [clear]);
    }

    const st = await unseal(env.HUB_SECRET, 'oauth', url.searchParams.get('state'));
    const nonce = cookies(request)[OAUTH_COOKIE];
    if (!st || st.p !== provider || st.exp <= now() || !nonce || !safeEqual(nonce, st.n)) {
      return withCookies(messagePage('Sign-in expired', 'That sign-in took too long or was started in another window. Please try again.', { status: 400, link: '/signin', linkText: 'Try again' }), [clear]);
    }

    let who;
    try {
      who = await exchange(env, provider, { code: url.searchParams.get('code') || '', redirectUri: `${url.origin}/callback/${provider}`, region: st.r }, fetchFn);
    } catch {
      return withCookies(messagePage('Sign-in failed', `${PROVIDER_INFO[provider].name} did not confirm the sign-in. Please try again.`, { status: 502, link: '/signin', linkText: 'Try again' }), [clear]);
    }
    const t = now();
    const fields = { display: who.display, region: who.region ?? null };
    if (who.token) {
      fields.token_enc = await encrypt(env.HUB_SECRET, who.token);
      fields.token_expires_at = t + who.expiresIn;
    }

    const set = [clear];
    let flash = '';
    const session = st.m === 'link' ? await currentSession(request) : null;
    if (session) {
      const result = S.linkLogin(db, session.account_id, provider, who.subject, fields, t);
      if (result === 'conflict') {
        return withCookies(messagePage('Already in use', `That ${PROVIDER_INFO[provider].name} login belongs to another 7donuts account that also has a login of the same kind, so the two cannot be combined. Sign in with it to use that account instead.`, { status: 409 }), set);
      }
      if (result === 'has-one') {
        return withCookies(messagePage('Already linked', `This account already has a ${PROVIDER_INFO[provider].name} login. Unlink it first to link a different one.`, { status: 409 }), set);
      }
      flash = result === 'merged' ? 'Linked, and your two accounts are now one.' : 'Linked.';
    } else {
      const accountId = S.accountForLogin(db, provider, who.subject, fields, t);
      set.push(await startSession(accountId, request));
    }

    if (reqClient) {
      // Back to /authorize with the same request, which now finds a session.
      return redirect('/authorize?' + req.q, set);
    }
    return redirect('/account' + (flash ? `?done=${encodeURIComponent(flash)}` : ''), set);
  }

  /* ── /token ──────────────────────────────────────────────────────── */

  async function token(request) {
    let body;
    try { body = new URLSearchParams(await request.text()); } catch { return json({ error: 'invalid_request' }, 400); }
    let id = body.get('client_id');
    let secret = body.get('client_secret');
    const auth = request.headers.get('Authorization') || '';
    if (auth.startsWith('Basic ')) {
      try {
        const raw = atob(auth.slice(6));
        const i = raw.indexOf(':');
        id = decodeURIComponent(raw.slice(0, i));
        secret = decodeURIComponent(raw.slice(i + 1));
      } catch { return json({ error: 'invalid_client' }, 401); }
    }
    const c = client(id);
    if (!c || !secret || !safeEqual(secret, c.secret)) return json({ error: 'invalid_client' }, 401);
    if (body.get('grant_type') !== 'authorization_code') return json({ error: 'unsupported_grant_type' }, 400);

    const t = now();
    const row = await S.takeCode(db, body.get('code'), t);
    const verifier = body.get('code_verifier') || '';
    if (!row || row.client_id !== c.id || row.redirect_uri !== body.get('redirect_uri') ||
        !VERIFIER_RE.test(verifier) || !safeEqual(await pkceChallenge(verifier), row.challenge)) {
      return json({ error: 'invalid_grant' }, 400);
    }
    const account = S.getAccount(db, row.account_id);
    if (!account) return json({ error: 'invalid_grant' }, 400);

    const logins = {};
    for (const l of S.loginsOf(db, account.id)) {
      if (l.provider === 'battlenet') {
        const b = { id: l.subject, battletag: l.display, region: l.region || 'us' };
        if (l.token_enc && l.token_expires_at > t + 60) {
          const tok = await decrypt(env.HUB_SECRET, l.token_enc);
          if (tok) { b.access_token = tok; b.expires_at = l.token_expires_at; }
        }
        logins.battlenet = b;
      } else if (l.provider === 'discord') {
        logins.discord = { id: l.subject, username: l.display };
      }
    }
    S.touchGrant(db, account.id, c.id, t);
    return json({ account: { id: account.id, display: account.display }, auth_time: row.auth_time, sid: row.sid, logins });
  }

  /* ── Signing out ─────────────────────────────────────────────────── */

  /** Tells each site the account has used. Best effort, never retried. */
  async function backchannel(accountId, { sid = null, except = null } = {}) {
    const logins = {};
    for (const l of S.loginsOf(db, accountId)) logins[l.provider] = l.subject;
    const targets = S.grantsOf(db, accountId)
      .map((g) => client(g.client_id))
      .filter((c) => c && c.logout && c.id !== except);
    const t = now();
    const payload = { event: 'signout', account: accountId, logins, iat: t };
    if (sid) payload.sid = sid;
    const body = JSON.stringify(payload);
    const sends = targets.map(async (c) => {
      try {
        await fetchFn(c.logout, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Accounts-Signature': await signBody(c.secret, t, body) },
          body,
          signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined,
        });
      } catch { /* a site that is down keeps its session until it expires */ }
    });
    const all = Promise.allSettled(sends);
    if (deps.waitUntil) deps.waitUntil(all); else await all;
    return targets.map((c) => c.id);
  }

  async function logoutGet(request, url) {
    const c = client(url.searchParams.get('client_id'));
    const ret = clientReturn(c, url.searchParams.get('return')) || (c ? c.origin + '/' : null);
    const session = await currentSession(request);
    if (!session) return redirect(ret || '/signin?signedout=1', [setCookie(SESSION_COOKIE, '', 0)]);
    if (c && await checkLogoutHint(c.secret, c.id, url.searchParams.get('hint'), now())) {
      S.endSession(db, session.token_hash);
      await backchannel(session.account_id, { sid: session.sid, except: c.id });
      return redirect(ret, [setCookie(SESSION_COOKIE, '', 0)]);
    }
    return confirmLogoutPage({
      display: session.account.display, clientName: c ? c.name : '', clientId: c ? c.id : '', ret, csrf: await csrfFor(session),
    });
  }

  async function logoutPost(request) {
    const session = await currentSession(request);
    const form = await checkForm(request, session);
    if (!form) return messagePage('Expired form', 'That page was open too long. Please try again.', { status: 403 });
    const c = client(form.get('client_id'));
    const ret = clientReturn(c, form.get('return'));
    if (session) {
      S.endSession(db, session.token_hash);
      await backchannel(session.account_id, { sid: session.sid });
    }
    return redirect(ret || '/signin?signedout=1', [setCookie(SESSION_COOKIE, '', 0)]);
  }

  /* ── The account page ────────────────────────────────────────────── */

  async function account(request, url) {
    const session = await currentSession(request);
    if (!session) return redirect('/signin');
    const shown = {};
    for (const [id, c] of Object.entries(registry)) shown[id] = { name: c.name, origin: c.origin };
    const done = url.searchParams.get('done');
    return accountPage({
      account: session.account,
      logins: S.loginsOf(db, session.account_id),
      grants: S.grantsOf(db, session.account_id),
      clients: shown,
      csrf: await csrfFor(session),
      ready: ready(),
      flash: done && done.length < 120 ? done : '',
    });
  }

  async function needSessionForm(request) {
    const session = await currentSession(request);
    if (!session) return { fail: redirect('/signin') };
    const form = await checkForm(request, session);
    if (!form) return { fail: messagePage('Expired form', 'That page was open too long. Please try again.', { status: 403 }) };
    return { session, form };
  }

  async function link(request, url, provider) {
    const { session, fail } = await needSessionForm(request);
    if (fail) return fail;
    void session;
    return startProvider(provider, 'link', url);
  }

  async function unlink(request) {
    const { session, form, fail } = await needSessionForm(request);
    if (fail) return fail;
    const r = S.unlinkLogin(db, session.account_id, form.get('provider'));
    const msg = r === 'unlinked' ? 'Unlinked.' : r === 'last' ? 'That is your only way to sign in, so it stays.' : 'Nothing to unlink.';
    return redirect('/account?done=' + encodeURIComponent(msg));
  }

  async function signoutAll(request) {
    const { session, fail } = await needSessionForm(request);
    if (fail) return fail;
    S.endAllSessions(db, session.account_id);
    await backchannel(session.account_id);
    return redirect('/signin?signedout=1', [setCookie(SESSION_COOKIE, '', 0)]);
  }

  /* ── Routing ─────────────────────────────────────────────────────── */

  async function route(request) {
    const url = new URL(request.url);
    const { pathname: path } = url;
    const m = request.method;
    let p;
    if (m === 'GET' && path === '/') return redirect('/account');
    if (m === 'GET' && path === '/healthz') return new Response('ok');
    if (m === 'GET' && path === '/authorize') return authorize(request, url);
    if (m === 'GET' && path === '/signin') return signin(request, url);
    if (m === 'GET' && (p = /^\/signin\/(battlenet|discord)$/.exec(path))) return startProvider(p[1], 'signin', url);
    if (m === 'POST' && (p = /^\/link\/(battlenet|discord)$/.exec(path))) return link(request, url, p[1]);
    if (m === 'GET' && (p = /^\/callback\/(battlenet|discord)$/.exec(path))) return callback(request, url, p[1]);
    if (m === 'POST' && path === '/token') return token(request);
    if (m === 'GET' && path === '/logout') return logoutGet(request, url);
    if (m === 'POST' && path === '/logout') return logoutPost(request);
    if (m === 'GET' && path === '/account') return account(request, url);
    if (m === 'POST' && path === '/account/unlink') return unlink(request);
    if (m === 'POST' && path === '/account/signout-all') return signoutAll(request);
    return messagePage('Not found', 'There is nothing at this address.', { status: 404 });
  }

  return {
    async handle(request) {
      if (!env.HUB_SECRET || String(env.HUB_SECRET).length < 32) {
        return page('Not set up', '<div class="frame"><h1>Not set up yet</h1><p>The accounts service is missing its secret.</p></div>', { status: 503 });
      }
      if (!migrated) { S.migrate(db); migrated = true; }
      try {
        return await route(request);
      } catch (err) {
        console.error('accounts hub error', err && err.stack || err);
        return messagePage('Something went wrong', 'Please try again in a moment.', { status: 500 });
      }
    },
  };
}

export { allClients };
