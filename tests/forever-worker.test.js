/* The Forever page's worker endpoints (worker/forever.js): its own plan store
   with a revision check, the digest Tabard reads, Blizzard reads, and the
   Campfire lookup. Blizzard and Campfire are stubbed with a fetch that
   answers by URL; KV is a Map. */

const test = require('node:test');
const assert = require('node:assert');
const F = require('../worker/forever.js');

function kv(seed = {}) {
  const m = new Map(Object.entries(seed).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
  return {
    m,
    async get(k, opts) { const v = m.get(k); if (v == null) return null; return opts && opts.type === 'json' ? JSON.parse(v) : v; },
    async put(k, v) { m.set(k, v); },
    async delete(k) { m.delete(k); },
  };
}

const put = (body) => new Request('https://agenda.7donuts.dev/api/forever/state', { method: 'PUT', body: JSON.stringify(body) });
const plan = (name) => ({ v: 2, active: 'c1', chars: { c1: { name, cls: 'mage', have: {}, done: {}, reps: {}, goals: [] } }, legacy: {} });

function fakeFetch(routes) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url: String(url), auth: init && init.headers && init.headers.Authorization });
    for (const [match, answer] of routes) {
      if (String(url).includes(match)) {
        const a = typeof answer === 'function' ? answer(String(url), init) : answer;
        return new Response(a.body == null ? '' : JSON.stringify(a.body), { status: a.status || 200 });
      }
    }
    return new Response('', { status: 404 });
  };
  fn.calls = calls;
  return fn;
}

test('rulesets come from the profile\'s ruleset first, and Roleplay PvP is not read as PvP', () => {
  assert.equal(F.rulesetOfRealm('Roleplay PvP'), 'RP-PvP');
  assert.equal(F.rulesetOfRealm('CAMWOW US2 Realm 7 RP-PvP'), 'RP-PvP');
  assert.equal(F.rulesetOfRealm('Roleplay'), 'Roleplaying');
  assert.equal(F.rulesetOfRealm('Something PvP'), 'PvP');
  assert.equal(F.rulesetOfRealm('Normal'), 'Normal');
  assert.equal(F.rulesetOfRealm(''), null);
  const [c] = F.parseAccount({ wow_accounts: [{ characters: [{ name: 'Ashara', surname: 'Duskmantle', level: 60, playable_class: { name: 'Priest' }, ruleset: { name: 'Roleplay PvP' } }] }] });
  assert.equal(c.name, 'Ashara Duskmantle');
  assert.equal(c.cls, 'priest');
  assert.equal(c.ruleset, 'RP-PvP');
});

test('a Forever name becomes its realmless armory path, and anything else is refused', () => {
  assert.equal(F.armorySlug('Ashara Duskmantle'), 'ashara-duskmantle');
  assert.equal(F.armorySlug("Zul'jin O'Malley"), "zul'jin-o'malley");
  assert.equal(F.armorySlug('../etc/passwd'), null);
  assert.equal(F.armorySlug('a'.repeat(65)), null);
});

test('the plan store checks the revision, keeps a bounded digest, and seeds once from the retail blob', async () => {
  const env = { USER_DATA: kv({ 'user:1': { wow_mn_forever: plan('Old') } }) };
  let r = await F.handleGetPlan(env, '1');
  let body = await r.json();
  assert.equal(body.rev, 0);
  assert.equal(body.seeded, true);
  assert.equal(body.doc.chars.c1.name, 'Old');
  assert.equal(r.headers.get('Cache-Control').includes('no-store'), true);

  r = await F.handlePutPlan(put({ doc: plan('New'), baseRev: 0, digest: {
    legacy: 4, chars: [{ name: 'New', cls: 'MAGE', raids: [{ id: 'rd_hyjal', title: 'Hyjal Summit', done: 3, total: 13, extra: 'x' }], goals: ['a', 'b'], goalsOpen: 2, secret: 'no' }],
  } }), env, '1');
  assert.equal(r.status, 200);
  assert.equal((await r.json()).rev, 1);

  // A second device that started from rev 0 is told what is there now.
  r = await F.handlePutPlan(put({ doc: plan('Other'), baseRev: 0 }), env, '1');
  assert.equal(r.status, 409);
  body = await r.json();
  assert.equal(body.conflict, true);
  assert.equal(body.rev, 1);
  assert.equal(body.doc.chars.c1.name, 'New');

  const digest = await F.readForeverDigest(env, '1');
  assert.equal(digest.legacy, 4);
  assert.equal(digest.chars[0].cls, 'mage');
  assert.deepEqual(Object.keys(digest.chars[0].raids[0]).sort(), ['done', 'id', 'title', 'total']);
  assert.equal(digest.chars[0].secret, undefined);

  r = await F.handlePutPlan(put({ doc: { nope: true }, baseRev: 1 }), env, '1');
  assert.equal(r.status, 400);
  r = await F.handlePutPlan(put({ doc: { chars: { c: { name: 'x'.repeat(F.FOREVER_STATE_MAX_BYTES) } } }, baseRev: 1 }), env, '1');
  assert.equal(r.status, 400);
});

test('the character list reads the member\'s Forever profile and drops a dead token', async () => {
  const env = { USER_DATA: kv() };
  let dropped = false;
  const auth = { region: 'eu', userToken: async () => 'U', dropUserToken: async () => { dropped = true; } };
  const ok = fakeFetch([['/profile/user/wow', { body: { wow_accounts: [{ characters: [{ name: 'Ashara', surname: 'Duskmantle', level: 60 }] }] } }]]);
  let r = await F.handleCharacters(env, auth, ok);
  assert.equal((await r.json()).characters[0].name, 'Ashara Duskmantle');
  assert.match(ok.calls[0].url, /^https:\/\/eu\.api\.blizzard\.com\/profile\/user\/wow\?namespace=profile-forever-eu/);
  r = await F.handleCharacters(env, auth, fakeFetch([['/profile/user/wow', { status: 401 }]]));
  assert.equal(r.status, 401);
  assert.equal(dropped, true);
});

test('an armory read takes every part on its own, keeps only Blizzard renders, and caches per reader', async () => {
  const env = { USER_DATA: kv() };
  const base = '/profile/wow/character/ashara-duskmantle';
  const routes = [
    [`${base}/character-media`, { body: { assets: [{ key: 'main-raw', value: 'https://render.worldofwarcraft.com/forever-us/a.png' }, { key: 'avatar', value: 'https://evil.example/a.png' }] } }],
    [`${base}/reputations`, { body: { reputations: [{ faction: { name: 'The Watchers' }, standing: { name: 'Honored', value: 10, max: 12000 } }] } }],
    [`${base}/encounters/raids`, { status: 500 }],
    [`${base}/professions`, { body: { primaries: [{ profession: { name: 'Tailoring' }, skill_points: 300 }] } }],
    [`${base}?`, { body: { name: 'Ashara', surname: 'Duskmantle', level: 60, character_class: { name: 'Priest' }, ruleset: { name: 'PvE' }, guild: { name: 'Night Watch' } } }],
  ];
  const auth = (sub, user) => ({ sub, region: 'us', userToken: async () => user, clientToken: async () => 'APP' });
  const req = () => new Request('https://agenda.7donuts.dev/api/forever/armory?name=Ashara%20Duskmantle');

  const f1 = fakeFetch(routes);
  let body = await (await F.handleArmory(req(), env, auth('1', 'U1'), f1)).json();
  assert.equal(body.summary.name, 'Ashara Duskmantle');
  assert.equal(body.summary.ruleset, 'PvE');
  assert.deepEqual(body.media, { mainRaw: 'https://render.worldofwarcraft.com/forever-us/a.png' });
  assert.equal(body.reputations[0].standing, 'Honored');
  assert.equal(body.raids, null);
  assert.equal(body.parts.raids, 500);
  assert.equal(body.parts.dungeons, 404);
  assert.ok(f1.calls.every((c) => c.auth === 'Bearer U1'));

  // Member 1's read is theirs: member 2 reads again, with their own token.
  const f2 = fakeFetch(routes);
  body = await (await F.handleArmory(req(), env, auth('2', 'U2'), f2)).json();
  assert.equal(body.cached, undefined);
  assert.ok(f2.calls.length > 0);
  // Member 1 asking again is served from cache.
  const f3 = fakeFetch(routes);
  body = await (await F.handleArmory(req(), env, auth('1', 'U1'), f3)).json();
  assert.equal(body.cached, true);
  assert.equal(f3.calls.length, 0);

  // Read with the app token: public, so shared.
  const f4 = fakeFetch(routes);
  await F.handleArmory(req(), env, auth('3', null), f4);
  assert.ok(f4.calls.every((c) => c.auth === 'Bearer APP'));
  const f5 = fakeFetch(routes);
  body = await (await F.handleArmory(req(), env, auth('4', null), f5)).json();
  assert.equal(body.cached, true);

  const bad = await F.handleArmory(new Request('https://agenda.7donuts.dev/api/forever/armory?name=%3Cscript%3E'), env, auth('1', 'U1'), fakeFetch([]));
  assert.equal(bad.status, 400);
});

test('Campfire links: exact names only, its own URLs, and only a real answer is cached', async () => {
  const matches = F.campfireMatches({ matches: [
    { kind: 'c', slug: 'abcdefghijkmnpqr', name: 'Ashara Duskmantle', className: 'Priest', level: 60 },
    { kind: 't', slug: 'abcdefghijkmnpq2', name: 'Ashara Duskmantles' },
    { kind: 'c', slug: '../../evil', name: 'Ashara Duskmantle' },
  ] }, 'ashara duskmantle');
  assert.equal(matches.length, 1);
  assert.equal(matches[0].url, 'https://campfire.7donuts.dev/c/abcdefghijkmnpqr');
  assert.equal(matches[0].journeyUrl, 'https://campfire.7donuts.dev/j/abcdefghijkmnpqr');

  const env = { USER_DATA: kv() };
  const req = () => new Request('https://agenda.7donuts.dev/api/forever/links?name=Ashara%20Duskmantle');
  let body = await (await F.handleLinks(req(), env, fakeFetch([['/api/public/characters', { status: 429 }]]))).json();
  assert.equal(body.campfireStatus, 429);
  assert.equal(env.USER_DATA.m.size, 0, 'a rate limit is not cached');
  body = await (await F.handleLinks(req(), env, fakeFetch([['/api/public/characters', { body: { matches: [] } }]]))).json();
  assert.deepEqual(body.campfire, []);
  assert.equal(body.addUrl, 'https://campfire.7donuts.dev/account');
  assert.equal(env.USER_DATA.m.size, 1);
});
