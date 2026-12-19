/* Shared by the accounts hub tests: a SQLite database on node:sqlite, a
   fake Battle.net and Discord, and a browser that keeps cookies. */

const assert = require('node:assert');
const { DatabaseSync } = require('node:sqlite');
const { createHub } = require('../accounts/src/app.js');
const C = require('../accounts/src/crypto.js');

const SECRETS = {
  HUB_SECRET: 'h'.repeat(48),
  BNET_CLIENT_ID: 'bnet-id', BNET_CLIENT_SECRET: 'bnet-secret',
  DISCORD_CLIENT_ID: 'disc-id', DISCORD_CLIENT_SECRET: 'disc-secret',
  CLIENT_SECRET_AGENDA: 'a'.repeat(40),
  CLIENT_SECRET_CAMPFIRE: 'c'.repeat(40),
  CLIENT_SECRET_TABARD: 't'.repeat(40),
};
const HUB = 'https://accounts.7donuts.dev';
const AGENDA_CB = 'https://agenda.7donuts.dev/auth/callback';
const CAMPFIRE_CB = 'https://campfire.7donuts.dev/auth/hub/callback';

function sqliteDb() {
  const d = new DatabaseSync(':memory:');
  let depth = 0;
  return {
    raw: d,
    all: (q, ...p) => d.prepare(q).all(...p),
    first: (q, ...p) => d.prepare(q).get(...p) ?? null,
    run: (q, ...p) => d.prepare(q).run(...p).changes,
    tx(fn) {
      if (depth) return fn();
      depth++;
      d.exec('BEGIN');
      try { const r = fn(); d.exec('COMMIT'); return r; } catch (e) { d.exec('ROLLBACK'); throw e; } finally { depth--; }
    },
  };
}

/* Who Battle.net and Discord say is signing in, per code. */
function world() {
  const people = { bnet: {}, discord: {} };
  const backchannel = [];
  const fetch = async (url, init = {}) => {
    url = String(url);
    const body = init.body ? String(init.body) : '';
    if (url.endsWith('/token') && url.includes('battle.net')) {
      const code = new URLSearchParams(body).get('code');
      const p = people.bnet[code];
      if (!p) return new Response('{}', { status: 400 });
      return Response.json({ access_token: 'bnet-token-' + p.id, expires_in: p.expiresIn ?? 86400 });
    }
    if (url.endsWith('/userinfo')) {
      const id = init.headers.Authorization.replace('Bearer bnet-token-', '');
      const p = Object.values(people.bnet).find((x) => x.id === id);
      return Response.json({ id: Number(p.id), sub: p.id, battletag: p.tag });
    }
    if (url === 'https://discord.com/api/oauth2/token') {
      const p = people.discord[new URLSearchParams(body).get('code')];
      if (!p) return new Response('{}', { status: 400 });
      return Response.json({ access_token: 'disc-token-' + p.id });
    }
    if (url === 'https://discord.com/api/users/@me') {
      const id = init.headers.Authorization.replace('Bearer disc-token-', '');
      const p = Object.values(people.discord).find((x) => x.id === id);
      return Response.json({ id: p.id, username: p.name });
    }
    if (url.endsWith('/auth/hub/logout')) {
      backchannel.push({ url, sig: init.headers['X-Accounts-Signature'], body });
      if (w.forward) return w.forward(url, init);
      return new Response(null, { status: 204 });
    }
    return new Response('not found', { status: 404 });
  };
  const w = { people, backchannel, fetch, forward: null };
  return w;
}

function setup(extraEnv = {}) {
  const w = world();
  const db = sqliteDb();
  let clock = Math.floor(Date.now() / 1000);
  const hub = createHub({ db, env: { ...SECRETS, ...extraEnv }, fetch: w.fetch, now: () => clock });
  return { hub, db, w, tick: (s) => { clock += s; }, now: () => clock };
}

/* A browser: keeps cookies per Set-Cookie, sends them back. */
function browser(hub) {
  const jar = {};
  async function go(path, init = {}) {
    const url = path.startsWith('http') ? path : HUB + path;
    const headers = new Headers(init.headers || {});
    const cookie = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
    if (cookie) headers.set('Cookie', cookie);
    const res = await hub.handle(new Request(url, { ...init, headers }));
    for (const sc of res.headers.getSetCookie()) {
      const [pair] = sc.split(';');
      const i = pair.indexOf('=');
      const k = pair.slice(0, i); const v = pair.slice(i + 1);
      if (/Max-Age=0/.test(sc) || !v) delete jar[k]; else jar[k] = v;
    }
    return res;
  }
  async function form(path, fields) {
    return go(path, { method: 'POST', body: new URLSearchParams(fields), headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: HUB } });
  }
  return { jar, go, form };
}

async function pkce() {
  const verifier = C.randomToken(48);
  return { verifier, challenge: await C.pkceChallenge(verifier) };
}

/* Follows the provider round trip: the hub sends the browser to Battle.net
   or Discord; the provider sends it back with `code`. */
async function throughProvider(b, res, code) {
  const loc = new URL(res.headers.get('Location'));
  assert.match(loc.host, /battle\.net|discord\.com/);
  const state = loc.searchParams.get('state');
  const provider = loc.host.includes('discord') ? 'discord' : 'battlenet';
  return b.go(`/callback/${provider}?code=${code}&state=${encodeURIComponent(state)}`);
}

module.exports = { SECRETS, HUB, AGENDA_CB, CAMPFIRE_CB, sqliteDb, world, setup, browser, pkce, throughProvider };
