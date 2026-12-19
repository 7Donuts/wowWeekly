/* The Agenda signing in through 7donuts Accounts: the real _worker.js
   talking to the real hub (accounts/src), with only Battle.net faked. The
   Agenda's outbound fetch is pointed at the hub, and the hub's back-channel
   calls are pointed at the Agenda, so the whole loop runs in-process. */

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const C = require('../accounts/src/crypto.js');
const { SECRETS, HUB, setup, browser, throughProvider } = require('./hubkit.js');

const AGENDA = 'https://agenda.7donuts.dev';

function kv() {
  const data = new Map();
  return {
    data,
    async get(k, opts) { const v = data.get(k); if (v == null) return null; return opts && opts.type === 'json' ? JSON.parse(v) : v; },
    async put(k, v) { data.set(k, String(v)); },
    async delete(k) { data.delete(k); },
  };
}

let worker;
test.before(async () => {
  worker = (await import(path.join(__dirname, '..', '_worker.js'))).default;
});

function agendaEnv(over = {}) {
  return {
    USER_DATA: kv(),
    SESSION_SECRET: 'session-secret',
    BNET_CLIENT_ID: 'id',
    BNET_CLIENT_SECRET: 'secret',
    ACCOUNTS_URL: HUB,
    ACCOUNTS_CLIENT_SECRET: SECRETS.CLIENT_SECRET_AGENDA,
    ASSETS: { fetch: async () => new Response('static asset') },
    ...over,
  };
}

/* The Agenda's own cookies, kept separately from the hub's. */
function agendaBrowser(env) {
  const jar = {};
  async function go(p, init = {}) {
    const headers = new Headers(init.headers || {});
    const cookie = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
    if (cookie) headers.set('Cookie', cookie);
    const res = await worker.fetch(new Request(p.startsWith('http') ? p : AGENDA + p, { ...init, headers, redirect: 'manual' }), env);
    for (const sc of res.headers.getSetCookie()) {
      const [pair] = sc.split(';');
      const i = pair.indexOf('=');
      if (/Max-Age=0/.test(sc) || i === pair.length - 1) delete jar[pair.slice(0, i)];
      else jar[pair.slice(0, i)] = pair.slice(i + 1);
    }
    return res;
  }
  return { jar, go };
}

/* Runs fn with global fetch answering the hub's URLs from the hub. */
async function withHub(hubEnv, fn) {
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url).startsWith(HUB)) return hubEnv.hub.handle(new Request(String(url), init));
    return hubEnv.w.fetch(url, init);
  };
  try { return await fn(); } finally { globalThis.fetch = real; }
}

async function signIn(hubEnv, env, hubB, agB, code = 'bn1') {
  hubEnv.w.people.bnet[code] = { id: '111', tag: 'Kael#1234' };
  let res = await agB.go('/auth/login?return=/forever&region=eu');
  const to = new URL(res.headers.get('Location'));
  assert.equal(to.origin + to.pathname, HUB + '/authorize');
  assert.equal(to.searchParams.get('client_id'), 'agenda');
  assert.equal(to.searchParams.get('need'), 'battlenet');
  assert.equal(to.searchParams.get('redirect_uri'), AGENDA + '/auth/callback');

  res = await hubB.go(to.pathname + to.search);
  if (res.headers.get('Location') === '/signin') {
    res = await throughProvider(hubB, await hubB.go('/signin/battlenet?region=eu'), code);
    res = await hubB.go(res.headers.get('Location'));
  }
  const back = res.headers.get('Location');
  assert.ok(back.startsWith(AGENDA + '/auth/callback?code='), back);
  return withHub(hubEnv, () => agB.go(back));
}

test('signing in to the Agenda through the hub keeps the Battle.net id as the member\'s key', async () => {
  const hubEnv = setup();
  const env = agendaEnv();
  const hubB = browser(hubEnv.hub);
  const agB = agendaBrowser(env);

  const res = await signIn(hubEnv, env, hubB, agB);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('Location'), AGENDA + '/forever');
  assert.equal(env.USER_DATA.data.get('token:111'), 'bnet-token-111', 'the hub\'s Battle.net token is stored where the Agenda always kept it');

  const me = await (await agB.go('/api/user')).json();
  assert.deepEqual(me.user, { sub: '111', battletag: 'Kael#1234', region: 'eu' });
  assert.equal((await agB.go('/api/forever/state')).status, 200);
  assert.equal(agB.jar['__Host-agenda_hub'], undefined, 'the PKCE cookie is spent');
});

test('a callback that does not match the browser\'s own sign-in is refused', async () => {
  const hubEnv = setup();
  const env = agendaEnv();
  const victim = agendaBrowser(env);
  const attacker = agendaBrowser(env);
  const hubB = browser(hubEnv.hub);
  hubEnv.w.people.bnet.b1 = { id: '666', tag: 'Evil#1' };
  await victim.go('/auth/login');
  const res = await attacker.go('/auth/login');
  let hubRes = await hubB.go(new URL(res.headers.get('Location')).pathname + new URL(res.headers.get('Location')).search);
  hubRes = await throughProvider(hubB, await hubB.go('/signin/battlenet'), 'b1');
  hubRes = await hubB.go(hubRes.headers.get('Location'));
  const planted = await withHub(hubEnv, () => victim.go(hubRes.headers.get('Location')));
  assert.equal(planted.status, 400);
  assert.equal(victim.jar.session, undefined);
});

test('sign out everywhere at the hub ends the Agenda session; one browser\'s sign-out ends only that one', async () => {
  const hubEnv = setup();
  const env = agendaEnv();
  hubEnv.w.forward = (url, init) => worker.fetch(new Request(url, init), env);

  const phoneHub = browser(hubEnv.hub); const phone = agendaBrowser(env);
  const deskHub = browser(hubEnv.hub); const desk = agendaBrowser(env);
  await signIn(hubEnv, env, phoneHub, phone, 'p1');
  await signIn(hubEnv, env, deskHub, desk, 'd1');
  hubEnv.tick(5);

  // Campfire-style sign-out of the phone's hub session: only the phone's
  // Agenda session ends.
  const hint = await C.logoutHint(SECRETS.CLIENT_SECRET_CAMPFIRE, 'campfire', hubEnv.now());
  await phoneHub.go(`/logout?client_id=campfire&hint=${hint}`);
  assert.equal(hubEnv.w.backchannel.length, 1);
  assert.equal((await (await phone.go('/api/user')).json()).user, null);
  assert.equal((await (await desk.go('/api/user')).json()).user.sub, '111');

  // Sign out everywhere from the desk's hub page.
  const csrf = /name="csrf" value="([^"]+)"/.exec(await (await deskHub.go('/account')).text())[1];
  await deskHub.form('/account/signout-all', { csrf });
  assert.equal((await (await desk.go('/api/user')).json()).user, null);
  assert.equal((await desk.go('/api/forever/state')).status, 401);
});

test('signing out of the Agenda goes on to the hub with a hint the hub accepts', async () => {
  const hubEnv = setup();
  const env = agendaEnv();
  const hubB = browser(hubEnv.hub);
  const agB = agendaBrowser(env);
  await signIn(hubEnv, env, hubB, agB);
  const res = await agB.go('/auth/logout?return=/forever');
  const to = new URL(res.headers.get('Location'));
  assert.equal(to.origin + to.pathname, HUB + '/logout');
  assert.equal(to.searchParams.get('return'), AGENDA + '/forever');
  assert.equal(agB.jar.session, undefined);
  const hubRes = await hubB.go(to.pathname + to.search);
  assert.equal(hubRes.headers.get('Location'), AGENDA + '/forever', 'no confirmation page: the hint was valid');
  assert.equal(hubB.jar['__Host-acct'], undefined);
});

test('the back-channel endpoint wants a fresh signature and is absent without the hub', async () => {
  const env = agendaEnv();
  const body = JSON.stringify({ event: 'signout', account: 'acc_x', logins: { battlenet: '111' }, iat: Math.floor(Date.now() / 1000) });
  const post = (e, sig) => worker.fetch(new Request(AGENDA + '/auth/hub/logout', { method: 'POST', body, headers: { 'X-Accounts-Signature': sig } }), e);
  const now = Math.floor(Date.now() / 1000);
  assert.equal((await post(env, await C.signBody('x'.repeat(40), now, body))).status, 401);
  assert.equal((await post(env, await C.signBody(SECRETS.CLIENT_SECRET_AGENDA, now - 600, body))).status, 401);
  assert.equal((await post(env, await C.signBody(SECRETS.CLIENT_SECRET_AGENDA, now, body))).status, 204);
  assert.ok(JSON.parse(env.USER_DATA.data.get('signout:111')).all > 0);
  assert.equal((await post(agendaEnv({ ACCOUNTS_URL: '' }), await C.signBody(SECRETS.CLIENT_SECRET_AGENDA, now, body))).status, 404);
});

test('without the hub configured, sign-in goes straight to Battle.net as before', async () => {
  const env = agendaEnv({ ACCOUNTS_CLIENT_SECRET: '' });
  const res = await worker.fetch(new Request(AGENDA + '/auth/login?return=/forever', { redirect: 'manual' }), env);
  assert.match(res.headers.get('Location'), /^https:\/\/oauth\.battle\.net\/authorize\?/);
});
