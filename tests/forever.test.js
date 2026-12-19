/* The Forever companion: its state rules and its catalogue.

   forever.js keeps its rules as pure functions above the line where it starts
   touching the page, and the render half only runs when forever.html's
   #fv-app is there. So this loads the real files the way the page does, in
   one scope with no document, and exercises the rules directly.

   The catalogue checks are the ones that fail quietly in a browser: two
   entries sharing an id share one checkbox, so ticking one ticks the other,
   and nothing on screen says why. */

const test = require('node:test');
const assert = require('node:assert');
const { load } = require('./harness');

const env = load(['js/data-forever.js', 'js/forever.js'], {
  expose: [
    'FOREVER', 'FV_KEY', 'FV_STANDINGS', 'fvBlankState', 'fvNormalize', 'fvLoad', 'fvSave', 'fvChar',
    'fvTogglePath', 'fvToggleHave', 'fvSetRep', 'fvRepReached', 'fvToggleLegacy', 'fvLegacyPoints',
    'fvLegacyTotal', 'fvToggleGoal', 'fvAddCustomGoal', 'fvCompleteGoal', 'fvGoalDone', 'fvMoveGoal',
    'fvRemoveGoal', 'fvAddChar', 'fvRemoveChar', 'fvExport', 'fvImport', 'fvSummary', 'fvRich', 'fvEsc',
  ],
});

const D = env.FOREVER;

test('every id in the catalogue is unique', () => {
  const ids = [
    ...D.path.flatMap((p) => p.steps.map((s) => s.id)),
    ...D.legacy.categories.flatMap((c) => c.challenges.map((x) => x.id)),
    ...D.reps.map((r) => r.id),
    ...D.professions.recipes.map((r) => r.id),
    ...D.collect.map((c) => c.id),
    ...D.quests.map((q) => q.id),
    ...D.gear.t05.steps.map((s) => s.id),
  ];
  const seen = new Set();
  const dupes = ids.filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
  assert.deepEqual(dupes, [], 'shared ids share a checkbox: ' + dupes.join(', '));
  for (const id of ids) assert.match(id, /^[a-z0-9_]+$/, `id ${id} should be lowercase snake case`);
});

test('the catalogue only uses confidence marks the page can draw', () => {
  const ok = new Set(['forever', 'classic', 'check']);
  const marks = [
    ...D.path.flatMap((p) => p.steps.map((s) => [s.id, s.conf])),
    ...D.reps.map((r) => [r.id, r.conf]),
    ...D.professions.recipes.map((r) => [r.id, r.conf]),
    ...D.collect.map((c) => [c.id, c.conf]),
    ...D.quests.map((q) => [q.id, q.conf]),
    ...D.gear.path.map((g) => [g.title, g.conf]),
    ...D.gear.raids.map((r) => [r.name, r.conf]),
  ];
  for (const [id, conf] of marks) {
    assert.ok(conf === undefined || ok.has(conf), `${id} has an unknown confidence mark "${conf}"`);
  }
});

test('every class has a pre-raid list and a Tier 0 set', () => {
  for (const c of D.classes) {
    assert.ok(D.gear.bis[c.id] && D.gear.bis[c.id].slots.length >= 4, `${c.name} has no pre-raid list`);
    assert.ok(D.gear.t0.sets.some((s) => s.cls === c.id), `${c.name} has no Tier 0 set`);
  }
});

test('the legacy reward track sits inside the points there are to earn', () => {
  const L = D.legacy;
  const max = L.trackMax || L.cap;
  for (const m of L.milestones) assert.ok(m.pts > 0 && m.pts <= max, `${m.name} at ${m.pts} is off the track`);
  const sorted = [...L.milestones].map((m) => m.pts);
  assert.deepEqual(sorted, [...sorted].sort((a, b) => a - b), 'milestones must be in order');
});

test('a blank plan has one character and nothing ticked', () => {
  const s = env.fvBlankState();
  assert.equal(Object.keys(s.chars).length, 1);
  assert.ok(s.chars[s.active]);
  assert.deepEqual(env.fvSummary(s, D).pathDone, 0);
});

test('garbage in storage becomes a blank plan, not an exception', () => {
  for (const raw of [null, 'x', 42, [], { chars: 'no' }, { chars: {} }]) {
    const s = env.fvNormalize(raw);
    assert.equal(Object.keys(s.chars).length, 1, `from ${JSON.stringify(raw)}`);
  }
});

test('normalize repairs a plan from an older or damaged copy', () => {
  const s = env.fvNormalize({
    active: 'gone',
    chars: {
      a: { name: 'Thrall', cls: 'shaman', ruleset: 'PvP', reps: { ad: 'Revered', bogus: 'Best friends' }, goals: [{ title: '' }, { title: 'Exalted with Timbermaw', kind: 'custom' }] },
    },
    legacy: { x: true, y: false },
  });
  assert.equal(s.active, 'a', 'a missing active character falls back to one that exists');
  assert.equal(s.chars.a.reps.ad, 'Revered');
  assert.equal(s.chars.a.reps.bogus, undefined, 'an unknown standing is dropped');
  assert.equal(s.chars.a.goals.length, 1, 'a goal with no title is dropped');
  assert.deepEqual(Object.keys(s.legacy), ['x']);
});

test('it saves and loads through the namespaced key the Agenda syncs', () => {
  assert.match(env.FV_KEY, /^wow_mn_/, 'sync.js only carries wow_mn_ keys');
  const s = env.fvBlankState();
  env.fvTogglePath(s, D.path[0].steps[0].id);
  env.fvSave(env.localStorage, s);
  const back = env.fvLoad(env.localStorage);
  assert.equal(back.chars[back.active].done[D.path[0].steps[0].id], true);
});

test('reputation: neutral is unset, and reaching a target counts higher standings', () => {
  const s = env.fvBlankState();
  const rep = D.reps[0].id;
  env.fvSetRep(s, rep, 'Honored');
  const ch = env.fvChar(s);
  assert.ok(env.fvRepReached(ch, rep, 'Friendly'));
  assert.ok(env.fvRepReached(ch, rep, 'Honored'));
  assert.ok(!env.fvRepReached(ch, rep, 'Revered'));
  env.fvSetRep(s, rep, 'Neutral');
  assert.equal(ch.reps[rep], undefined);
  env.fvSetRep(s, rep, 'Besties');
  assert.equal(ch.reps[rep], undefined, 'an unknown standing is ignored');
});

test('a goal that points at something reads that thing, so the two cannot disagree', () => {
  const s = env.fvBlankState();
  const recipe = D.professions.recipes[0];
  env.fvToggleGoal(s, 'recipe', recipe.id, recipe.name);
  const ch = env.fvChar(s);
  const g = ch.goals[0];
  assert.equal(env.fvGoalDone(ch, g), false);
  env.fvToggleHave(s, recipe.id);
  assert.equal(env.fvGoalDone(ch, g), true, 'ticking the recipe completes the goal');
  env.fvCompleteGoal(s, g.id);
  assert.equal(ch.have[recipe.id], undefined, 'unticking the goal unticks the recipe');
  env.fvToggleGoal(s, 'recipe', recipe.id, recipe.name);
  assert.equal(ch.goals.length, 0, 'pressing Goal again removes it');
});

test('a reputation goal completes by reaching its target, and undoes to one below', () => {
  const s = env.fvBlankState();
  const rep = D.reps[0];
  env.fvToggleGoal(s, 'rep', rep.id, rep.name, 'Revered');
  const ch = env.fvChar(s);
  const g = ch.goals[0];
  env.fvCompleteGoal(s, g.id);
  assert.equal(ch.reps[rep.id], 'Revered');
  assert.ok(env.fvGoalDone(ch, g));
  env.fvCompleteGoal(s, g.id);
  assert.equal(ch.reps[rep.id], 'Honored');
  assert.ok(!env.fvGoalDone(ch, g));
});

test('custom goals tick themselves, reorder, and remove', () => {
  const s = env.fvBlankState();
  const a = env.fvAddCustomGoal(s, 'Farm Black Lotus');
  const b = env.fvAddCustomGoal(s, 'Swift Razzashi Raptor');
  assert.equal(env.fvAddCustomGoal(s, '   '), null, 'a blank goal is refused');
  env.fvCompleteGoal(s, a.id);
  const ch = env.fvChar(s);
  assert.ok(env.fvGoalDone(ch, ch.goals[0]));
  env.fvMoveGoal(s, b.id, -1);
  assert.deepEqual(ch.goals.map((g) => g.id), [b.id, a.id]);
  env.fvMoveGoal(s, b.id, -1);
  assert.deepEqual(ch.goals.map((g) => g.id), [b.id, a.id], 'moving past the top does nothing');
  env.fvRemoveGoal(s, a.id);
  assert.equal(ch.goals.length, 1);
});

test('legacy points are account-wide and counted only against the catalogue', () => {
  const s = env.fvBlankState();
  const first = D.legacy.categories[0].challenges[0];
  env.fvToggleLegacy(s, first.id);
  s.legacy.not_a_challenge = true;
  assert.equal(env.fvLegacyPoints(s, D.legacy), first.pts || 1);
  env.fvAddChar(s, 'Alt', 'mage', 'Normal');
  assert.equal(env.fvLegacyPoints(s, D.legacy), first.pts || 1, 'a new character sees the same points');
  assert.ok(env.fvLegacyTotal(D.legacy) >= D.legacy.cap, 'there are at least as many points to earn as the cap');
});

test('characters keep their own ticks, and the last one cannot be removed', () => {
  const s = env.fvBlankState();
  const first = s.active;
  env.fvToggleHave(s, 'x1');
  const second = env.fvAddChar(s, 'Jaina', 'mage', 'PvE');
  assert.equal(s.active, second);
  assert.equal(env.fvChar(s).have.x1, undefined);
  assert.ok(env.fvRemoveChar(s, second));
  assert.equal(s.active, first);
  assert.equal(env.fvRemoveChar(s, first), false);
});

test('a backup round trips, names included, and a foreign string is refused', () => {
  const s = env.fvBlankState();
  env.fvChar(s).name = 'Zul\'jin ✦';
  env.fvToggleLegacy(s, D.legacy.categories[0].challenges[0].id);
  const back = env.fvImport(env.fvExport(s));
  assert.equal(back.chars[back.active].name, 'Zul\'jin ✦');
  assert.deepEqual(back.legacy, s.legacy);
  assert.throws(() => env.fvImport('PLW2:abc'), /not a Forever plan/);
});

test('catalogue markup is escaped except for bold and https links', () => {
  assert.equal(env.fvRich('<img onerror=x>'), '&lt;img onerror=x&gt;');
  assert.equal(env.fvRich('**Exalted**'), '<b>Exalted</b>');
  assert.match(env.fvRich('[Icy Veins](https://www.icy-veins.com/)'), /^<a href="https:\/\/www\.icy-veins\.com\/" target="_blank" rel="noopener">Icy Veins<\/a>$/);
  assert.equal(env.fvRich('[x](javascript:alert(1))'), '[x](javascript:alert(1))', 'only https links become links');
});
