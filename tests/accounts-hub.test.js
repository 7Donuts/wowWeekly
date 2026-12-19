/* The accounts hub (accounts/src): the whole sign-in round trip through a
   simulated browser, against the real app code on node:sqlite. Battle.net,
   Discord and the sites' back-channel endpoints are a fake fetch. */

const test = require('node:test');
const assert = require('node:assert');
const C = require('../accounts/src/crypto.js');
const { SECRETS, HUB, AGENDA_CB, CAMPFIRE_CB, setup, browser, pkce, throughProvider } = require('./hubkit.js');

function authorizePath(clientId, redirectUri, state, challenge, extra = {}) {
  const q = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, state, code_challenge: challenge, code_challenge_method: 'S256', ...extra });
  return '/authorize?' + q;
}

async function exchange(hub, clientId, secret, code, redirectUri, verifier) {
  const res = await hub.handle(new Request(HUB + '/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + btoa(`${clientId}:${secret}`), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirectUri, code_verifier: verifier }),
  }));
  return { status: res.status, body: await res.json() };
}

/** Signs a new browser in to the Agenda with Battle.net; returns the token body. */
async function agendaSignIn(env, b, person = { id: '111', tag: 'Kael#1234' }, code = 'bn1') {
  env.w.people.bnet[code] = person;
  const { verifier, challenge } = await pkce();
  const state = 'state-' + C.randomToken(12);
  let res = await b.go(authorizePath('agenda', AGENDA_CB, state, challenge, { need: 'battlenet', region: 'eu' }));
  assert.equal(res.headers.get('Location'), '/signin');
  res = await b.go('/signin/battlenet?region=eu');
  assert.match(res.headers.get('Location'), /^https:\/\/eu\.battle\.net\/oauth\/authorize\?/);
  res = await throughProvider(b, res, code);
  assert.match(res.headers.get('Location'), /^\/authorize\?/);
  res = await b.go(res.headers.get('Location'));
  const back = new URL(res.headers.get('Location'));
  assert.equal(back.origin + back.pathname, AGENDA_CB);
  assert.equal(back.searchParams.get('state'), state);
  return exchange(env.hub, 'agenda', SECRETS.CLIENT_SECRET_AGENDA, back.searchParams.get('code'), AGENDA_CB, verifier);
}

test('a first Battle.net sign-in creates an account and hands the site its token', async () => {
  const env = setup();
  const b = browser(env.hub);
  const { status, body } = await agendaSignIn(env, b);
  assert.equal(status, 200);
  assert.match(body.account.id, /^acc_/);
  assert.equal(body.account.display, 'Kael#1234');
  assert.match(body.sid, /^[0-9a-f]{32}$/);
  assert.deepEqual(
    { ...body.logins.battlenet, expires_at: undefined },
    { id: '111', battletag: 'Kael#1234', region: 'eu', access_token: 'bnet-token-111', expires_at: undefined },
  );
  assert.equal(body.logins.battlenet.expires_at, env.now() + 86400);
  assert.equal(body.logins.discord, undefined);
  assert.ok(b.jar['__Host-acct'], 'the hub keeps its own session');
  assert.equal(b.jar['__Host-acct_req'], undefined, 'the pending request is cleared');

  const row = env.db.first('SELECT token_enc FROM login WHERE provider = ?', 'battlenet');
  assert.ok(row.token_enc && !row.token_enc.includes('bnet-token'), 'the Battle.net token is stored encrypted');
  const session = env.db.first('SELECT token_hash FROM session');
  assert.notEqual(session.token_hash, b.jar['__Host-acct'], 'only the session hash is stored');
});

test('a code works once, only for its client, redirect and verifier', async () => {
  const env = setup();
  const b = browser(env.hub);
  env.w.people.bnet.x = { id: '5', tag: 'A#1' };
  const run = async () => {
    const { verifier, challenge } = await pkce();
    const res = await b.go(authorizePath('agenda', AGENDA_CB, 'state-abcdefghijklmnop', challenge));
    const loc = res.headers.get('Location');
    if (loc === '/signin') {
      const r2 = await throughProvider(b, await b.go('/signin/battlenet'), 'x');
      const r3 = await b.go(r2.headers.get('Location'));
      return { code: new URL(r3.headers.get('Location')).searchParams.get('code'), verifier };
    }
    return { code: new URL(loc).searchParams.get('code'), verifier };
  };

  let { code, verifier } = await run();
  assert.equal((await exchange(env.hub, 'agenda', 'wrong'.repeat(8), code, AGENDA_CB, verifier)).status, 401);
  assert.equal((await exchange(env.hub, 'campfire', SECRETS.CLIENT_SECRET_CAMPFIRE, code, CAMPFIRE_CB, verifier)).body.error, 'invalid_grant');

  ({ code, verifier } = await run());
  assert.equal((await exchange(env.hub, 'agenda', SECRETS.CLIENT_SECRET_AGENDA, code, AGENDA_CB, C.randomToken(48))).body.error, 'invalid_grant');
  assert.equal((await exchange(env.hub, 'agenda', SECRETS.CLIENT_SECRET_AGENDA, code, AGENDA_CB, verifier)).body.error, 'invalid_grant', 'a failed attempt spends the code');

  ({ code, verifier } = await run());
  env.tick(61);
  assert.equal((await exchange(env.hub, 'agenda', SECRETS.CLIENT_SECRET_AGENDA, code, AGENDA_CB, verifier)).body.error, 'invalid_grant', 'codes last 60 seconds');

  ({ code, verifier } = await run());
  assert.equal((await exchange(env.hub, 'agenda', SECRETS.CLIENT_SECRET_AGENDA, code, AGENDA_CB, verifier)).status, 200);
  assert.equal((await exchange(env.hub, 'agenda', SECRETS.CLIENT_SECRET_AGENDA, code, AGENDA_CB, verifier)).body.error, 'invalid_grant');
});

test('signed in once, every other site signs in without a page (and prompt=none answers at once)', async () => {
  const env = setup();
  const b = browser(env.hub);
  const first = await agendaSignIn(env, b);

  const { verifier, challenge } = await pkce();
  const res = await b.go(authorizePath('campfire', CAMPFIRE_CB, 'cf-state-0123456789', challenge, { prompt: 'none' }));
  const back = new URL(res.headers.get('Location'));
  assert.equal(back.origin + back.pathname, CAMPFIRE_CB);
  const { body } = await exchange(env.hub, 'campfire', SECRETS.CLIENT_SECRET_CAMPFIRE, back.searchParams.get('code'), CAMPFIRE_CB, verifier);
  assert.equal(body.account.id, first.body.account.id);
  assert.equal(body.sid, first.body.sid, 'same browser, same hub session');

  const stranger = browser(env.hub);
  const r2 = await stranger.go(authorizePath('campfire', CAMPFIRE_CB, 'cf-state-0123456789', challenge, { prompt: 'none' }));
  assert.equal(new URL(r2.headers.get('Location')).searchParams.get('error'), 'login_required');
});

test('links that are not from a registered site never redirect', async () => {
  const env = setup();
  const b = browser(env.hub);
  const { challenge } = await pkce();
  for (const path of [
    authorizePath('nope', AGENDA_CB, 'state-abcdefghijklmnop', challenge),
    authorizePath('agenda', 'https://evil.example/cb', 'state-abcdefghijklmnop', challenge),
    authorizePath('agenda', AGENDA_CB, 'short', challenge),
    authorizePath('agenda', AGENDA_CB, 'state-abcdefghijklmnop', 'x'),
  ]) {
    const res = await b.go(path);
    assert.equal(res.status, 400, path);
    assert.equal(res.headers.get('Location'), null);
  }
  // A site whose secret is not set on the hub does not exist yet.
  const bare = setup({ CLIENT_SECRET_TABARD: '' });
  const r = await browser(bare.hub).go(authorizePath('tabard', 'https://tabard.7donuts.dev/account/auth/hub/callback', 'state-abcdefghijklmnop', challenge));
  assert.equal(r.status, 400);
});

test('a Discord-only account asked for Battle.net is offered a link, and prompt=none says interaction_required', async () => {
  const env = setup();
  const b = browser(env.hub);
  env.w.people.discord.d1 = { id: '900', name: 'kael' };
  const { verifier, challenge } = await pkce();
  let res = await b.go(authorizePath('campfire', CAMPFIRE_CB, 'cf-state-0123456789', challenge));
  res = await throughProvider(b, await b.go('/signin/discord'), 'd1');
  res = await b.go(res.headers.get('Location'));
  const discordOnly = await exchange(env.hub, 'campfire', SECRETS.CLIENT_SECRET_CAMPFIRE, new URL(res.headers.get('Location')).searchParams.get('code'), CAMPFIRE_CB, verifier);
  assert.deepEqual(discordOnly.body.logins, { discord: { id: '900', username: 'kael' } });

  const p2 = await pkce();
  res = await b.go(authorizePath('agenda', AGENDA_CB, 'ag-state-0123456789', p2.challenge, { need: 'battlenet', prompt: 'none' }));
  assert.equal(new URL(res.headers.get('Location')).searchParams.get('error'), 'interaction_required');

  res = await b.go(authorizePath('agenda', AGENDA_CB, 'ag-state-0123456789', p2.challenge, { need: 'battlenet' }));
  assert.equal(res.headers.get('Location'), '/signin');
  const pageHtml = await (await b.go('/signin')).text();
  assert.match(pageHtml, /Link Battle\.net to this account/);
  assert.doesNotMatch(pageHtml, /Sign in with Discord/, 'a site that needs Battle.net is not offered Discord');
  const csrf = /name="csrf" value="([^"]+)"/.exec(pageHtml)[1];

  env.w.people.bnet.b1 = { id: '111', tag: 'Kael#1234' };
  res = await b.form('/link/battlenet', { csrf });
  res = await throughProvider(b, res, 'b1');
  res = await b.go(res.headers.get('Location'));
  const linked = await exchange(env.hub, 'agenda', SECRETS.CLIENT_SECRET_AGENDA, new URL(res.headers.get('Location')).searchParams.get('code'), AGENDA_CB, p2.verifier);
  assert.equal(linked.body.account.id, discordOnly.body.account.id, 'one account, now with both logins');
  assert.equal(linked.body.account.display, 'Kael#1234');
  assert.equal(linked.body.logins.discord.id, '900');
  assert.equal(linked.body.logins.battlenet.access_token, 'bnet-token-111');
});

test('linking a login from another account merges them only when they share no provider', async () => {
  const env = setup();
  env.w.people.bnet.b1 = { id: '111', tag: 'Kael#1234' };
  env.w.people.discord.d1 = { id: '900', name: 'kael' };
  env.w.people.discord.d2 = { id: '901', name: 'other' };

  // Two separate accounts: Battle.net on one browser, Discord on another.
  const one = browser(env.hub);
  await throughProvider(one, await one.go('/signin/battlenet'), 'b1');
  const two = browser(env.hub);
  await throughProvider(two, await two.go('/signin/discord'), 'd1');
  assert.equal(env.db.first('SELECT COUNT(*) n FROM account').n, 2);

  // From the Battle.net account, link that Discord: they become one.
  let html = await (await one.go('/account')).text();
  let csrf = /name="csrf" value="([^"]+)"/.exec(html)[1];
  let res = await throughProvider(one, await one.form('/link/discord', { csrf }), 'd1');
  assert.match(decodeURIComponent(res.headers.get('Location')), /now one/);
  assert.equal(env.db.first('SELECT COUNT(*) n FROM account').n, 1);
  const html2 = await (await two.go('/account')).text();
  assert.match(html2, /Kael#1234/, 'the other browser\'s session followed the merge');

  // A third account with its own Discord cannot be folded in: both have Discord.
  const three = browser(env.hub);
  await throughProvider(three, await three.go('/signin/discord'), 'd2');
  env.w.people.bnet.b2 = { id: '111', tag: 'Kael#1234' };
  html = await (await three.go('/account')).text();
  csrf = /name="csrf" value="([^"]+)"/.exec(html)[1];
  res = await throughProvider(three, await three.form('/link/battlenet', { csrf }), 'b2');
  assert.equal(res.status, 409);
  assert.equal(env.db.first('SELECT COUNT(*) n FROM account').n, 2);
});

test('forms need the session\'s CSRF token, and the last login cannot be unlinked', async () => {
  const env = setup();
  env.w.people.bnet.b1 = { id: '111', tag: 'Kael#1234' };
  const b = browser(env.hub);
  await throughProvider(b, await b.go('/signin/battlenet'), 'b1');
  assert.equal((await b.form('/account/unlink', { provider: 'battlenet' })).status, 403);
  assert.equal((await b.form('/account/unlink', { provider: 'battlenet', csrf: 'x'.repeat(64) })).status, 403);
  const csrf = /name="csrf" value="([^"]+)"/.exec(await (await b.go('/account')).text())[1];
  const cross = await b.go('/account/unlink', { method: 'POST', body: new URLSearchParams({ provider: 'battlenet', csrf }), headers: { Origin: 'https://evil.example', 'Content-Type': 'application/x-www-form-urlencoded' } });
  assert.equal(cross.status, 403, 'another origin is refused even with the token');
  const res = await b.form('/account/unlink', { provider: 'battlenet', csrf });
  assert.match(decodeURIComponent(res.headers.get('Location')), /only way to sign in/);
  assert.equal(env.db.first('SELECT COUNT(*) n FROM login').n, 1);
});

test('a lapsed Battle.net token sends the person back through Battle.net', async () => {
  const env = setup();
  const b = browser(env.hub);
  await agendaSignIn(env, b, { id: '111', tag: 'Kael#1234', expiresIn: 1200 });
  env.tick(400); // 800 s left: under the 15 minutes a site is promised
  const { challenge } = await pkce();
  const res = await b.go(authorizePath('agenda', AGENDA_CB, 'ag-state-0123456789', challenge, { need: 'battlenet' }));
  assert.equal(res.headers.get('Location'), '/signin/battlenet');
  const none = await b.go(authorizePath('agenda', AGENDA_CB, 'ag-state-0123456789', challenge, { need: 'battlenet', prompt: 'none' }));
  assert.equal(new URL(none.headers.get('Location')).searchParams.get('error'), 'interaction_required');
});

test('cancelling at Battle.net returns access_denied to the site; a forged callback is refused', async () => {
  const env = setup();
  const b = browser(env.hub);
  const { challenge } = await pkce();
  await b.go(authorizePath('agenda', AGENDA_CB, 'ag-state-0123456789', challenge));
  await b.go('/signin/battlenet');
  const res = await b.go('/callback/battlenet?error=access_denied&state=whatever');
  const back = new URL(res.headers.get('Location'));
  assert.equal(back.searchParams.get('error'), 'access_denied');
  assert.equal(back.searchParams.get('state'), 'ag-state-0123456789');

  env.w.people.bnet.b1 = { id: '111', tag: 'Kael#1234' };
  const victim = browser(env.hub);
  const attacker = browser(env.hub);
  const start = await attacker.go('/signin/battlenet');
  const state = new URL(start.headers.get('Location')).searchParams.get('state');
  const forged = await victim.go(`/callback/battlenet?code=b1&state=${encodeURIComponent(state)}`);
  assert.equal(forged.status, 400, 'the state is bound to the browser that started it');
  assert.equal(victim.jar['__Host-acct'], undefined);
});

test('signing out at a site ends the hub session and tells the other sites, scoped to that browser', async () => {
  const env = setup();
  const b = browser(env.hub);
  const first = await agendaSignIn(env, b);
  const { challenge } = await pkce();
  await b.go(authorizePath('campfire', CAMPFIRE_CB, 'cf-state-0123456789', challenge, { prompt: 'none' }));

  // Without a valid hint: a confirmation, nothing ended.
  let res = await b.go('/logout?client_id=agenda&return=' + encodeURIComponent('https://agenda.7donuts.dev/forever'));
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Sign out\?/);
  assert.equal(env.w.backchannel.length, 0);

  const hint = await C.logoutHint(SECRETS.CLIENT_SECRET_AGENDA, 'agenda', env.now());
  res = await b.go(`/logout?client_id=agenda&hint=${hint}&return=${encodeURIComponent('https://evil.example/')}`);
  assert.equal(res.headers.get('Location'), 'https://agenda.7donuts.dev/', 'returns stay on the site\'s origin');
  assert.equal(b.jar['__Host-acct'], undefined);
  assert.equal(env.db.first('SELECT COUNT(*) n FROM session').n, 0);

  assert.equal(env.w.backchannel.length, 1, 'only Campfire is told; the Agenda started it');
  const call = env.w.backchannel[0];
  assert.equal(call.url, 'https://campfire.7donuts.dev/auth/hub/logout');
  assert.ok(await C.checkBodySignature(SECRETS.CLIENT_SECRET_CAMPFIRE, call.sig, call.body, env.now()));
  assert.equal(await C.checkBodySignature(SECRETS.CLIENT_SECRET_TABARD, call.sig, call.body, env.now()), false);
  const payload = JSON.parse(call.body);
  assert.deepEqual(payload, { event: 'signout', account: first.body.account.id, logins: { battlenet: '111' }, iat: env.now(), sid: first.body.sid });

  // A stale hint is not enough.
  const b2 = browser(env.hub);
  await agendaSignIn(env, b2, { id: '111', tag: 'Kael#1234' }, 'bn2');
  const old = await C.logoutHint(SECRETS.CLIENT_SECRET_AGENDA, 'agenda', env.now() - 600);
  res = await b2.go(`/logout?client_id=agenda&hint=${old}`);
  assert.equal(res.status, 200, 'asks instead');
});

test('sign out everywhere ends every session and sends no sid', async () => {
  const env = setup();
  const phone = browser(env.hub);
  const desk = browser(env.hub);
  const signed = await agendaSignIn(env, phone);
  await agendaSignIn(env, desk, { id: '111', tag: 'Kael#1234' }, 'bn2');
  assert.equal(env.db.first('SELECT COUNT(*) n FROM session').n, 2);

  const csrf = /name="csrf" value="([^"]+)"/.exec(await (await desk.go('/account')).text())[1];
  const res = await desk.form('/account/signout-all', { csrf });
  assert.equal(res.headers.get('Location'), '/signin?signedout=1');
  assert.equal(env.db.first('SELECT COUNT(*) n FROM session').n, 0);
  assert.equal(env.w.backchannel.length, 1);
  const payload = JSON.parse(env.w.backchannel[0].body);
  assert.equal(payload.sid, undefined);
  assert.equal(payload.account, signed.body.account.id);
  assert.equal((await phone.go('/account')).headers.get('Location'), '/signin');
});

test('the hub refuses to run without its secret', async () => {
  const env = setup({ HUB_SECRET: '' });
  assert.equal((await env.hub.handle(new Request(HUB + '/account'))).status, 503);
});

test('signatures: hints and body signatures check time, client and content', async () => {
  const s = 'k'.repeat(40);
  const t = 1_766_000_000;
  const hint = await C.logoutHint(s, 'agenda', t);
  assert.ok(await C.checkLogoutHint(s, 'agenda', hint, t + 299));
  assert.equal(await C.checkLogoutHint(s, 'agenda', hint, t + 301), false);
  assert.equal(await C.checkLogoutHint(s, 'campfire', hint, t), false);
  const sig = await C.signBody(s, t, '{"a":1}');
  assert.ok(await C.checkBodySignature(s, sig, '{"a":1}', t));
  assert.equal(await C.checkBodySignature(s, sig, '{"a":2}', t), false);
  const sealed = await C.encrypt(s, 'secret-token');
  assert.equal(await C.decrypt(s, sealed), 'secret-token');
  assert.equal(await C.decrypt('x'.repeat(40), sealed), null);
});
