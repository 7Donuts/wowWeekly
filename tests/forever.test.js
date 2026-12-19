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
    'fvMerge', 'fvSameData', 'fvApplyArmory', 'fvGroups', 'fvGroupProgress', 'fvSetGroup', 'fvLinkLegacy',
    'fvBisId', 'fvDigest', 'fvHasGoal', 'fvCleanBnet', 'fvIsBlankChar',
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
    ...D.tracks.map((t) => t.id),
    ...D.tracks.flatMap((t) => t.steps.map((s) => s.id)),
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
    ...D.tracks.map((t) => [t.id, t.conf]),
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


/* ── milestones, merge, Battle.net ───────────────────────────────────────── */

const track = (id) => D.tracks.find((t) => t.id === id);

test('milestone tracks point at real sections, Legacy challenges and reputations', () => {
  const secs = new Set(D.trackSections.map((x) => x.id));
  const legacy = new Set(D.legacy.categories.flatMap((c) => c.challenges.map((x) => x.id)));
  const reps = new Set(D.reps.map((r) => r.id));
  for (const t of D.tracks) {
    assert.ok(secs.has(t.section), `${t.id} is in unknown section ${t.section}`);
    assert.ok(t.steps.length > 0, `${t.id} has no steps`);
    if (t.legacy) assert.ok(legacy.has(t.legacy), `${t.id} names unknown Legacy ${t.legacy}`);
    if (t.expect) assert.equal(t.steps.filter((s) => !s.bonus).length, t.expect, `${t.id} should list ${t.expect} bosses`);
    for (const s of t.steps) {
      if (s.legacy) assert.ok(legacy.has(s.legacy), `${s.id} names unknown Legacy ${s.legacy}`);
      if (s.rep) assert.ok(reps.has(s.rep.id) && env.FV_STANDINGS.includes(s.rep.at), `${s.id} has a bad rep link`);
    }
  }
  assert.equal(track('rd_hyjal').steps.length, 13);
  assert.equal(track('rd_barrow').steps.filter((s) => !s.bonus).length, 8);
});

test('a raid is a goal that fills boss by boss, and ticking the goal ticks every boss', () => {
  const s = env.fvBlankState();
  env.fvToggleGoal(s, 'group', 'rd_barrow', 'Barrow Deeps');
  const ch = env.fvChar(s);
  const goal = ch.goals[0];
  assert.equal(env.fvGoalDone(ch, goal, s), false);
  env.fvToggleHave(s, 'rd_barrow_chillhowl');
  assert.deepEqual({ ...env.fvGroupProgress(ch, 'rd_barrow') }, { done: 1, total: 9 });
  env.fvCompleteGoal(s, goal.id);
  assert.equal(env.fvGoalDone(ch, goal, s), true);
  assert.ok(track('rd_barrow').steps.every((st) => ch.have[st.id]));
  env.fvCompleteGoal(s, goal.id);
  assert.equal(env.fvGroupProgress(ch, 'rd_barrow').done, 0);
});

test('path phases and Tier 0.5 are groups too, each on its own tick map', () => {
  const s = env.fvBlankState();
  const ch = env.fvChar(s);
  env.fvSetGroup(s, 'path_' + D.path[0].id, true);
  assert.ok(D.path[0].steps.every((st) => ch.done[st.id]));
  assert.equal(Object.keys(ch.have).length, 0);
  env.fvSetGroup(s, 'g_t05', true);
  assert.ok(D.gear.t05.steps.every((st) => ch.have[st.id]));
});

test('the last of the eight Barrow Deeps bosses earns the Legacy point; the hidden one is not needed', () => {
  const s = env.fvBlankState();
  for (const st of track('rd_barrow').steps.filter((x) => !x.bonus).slice(0, 7)) env.fvToggleHave(s, st.id);
  assert.deepEqual([...env.fvLinkLegacy(s)], []);
  env.fvToggleHave(s, 'rd_barrow_sonya_darkhallow');
  assert.deepEqual([...env.fvLinkLegacy(s)], ['lg_deeps']);
  assert.ok(s.legacy.lg_deeps);
  // Unticking a boss does not take a Legacy point back: the game never does.
  env.fvToggleHave(s, 'rd_barrow_sonya_darkhallow');
  env.fvLinkLegacy(s);
  assert.ok(s.legacy.lg_deeps);
});

test('profession and rank milestones earn their Legacy challenges', () => {
  const s = env.fvBlankState();
  env.fvToggleHave(s, 'pf_alchemy_225');
  env.fvToggleHave(s, 'pv_rank_7');
  env.fvToggleHave(s, 'pf_mining_300');
  const got = [...env.fvLinkLegacy(s)].sort();
  assert.deepEqual(got, ['lg_alchemy_225', 'lg_rank7']);
});

test('Legacy goals read the account, and points goals read the total', () => {
  const s = env.fvBlankState();
  env.fvToggleGoal(s, 'legacy', 'lg_lair', 'Conqueror of the Lair');
  env.fvToggleGoal(s, 'legacypts', 'lp_15', '15 Legacy points', 15);
  const ch = env.fvChar(s);
  const [lair, pts] = ch.goals;
  assert.equal(pts.target, 15);
  assert.equal(env.fvGoalDone(ch, lair, s), false);
  env.fvCompleteGoal(s, lair.id);
  assert.ok(s.legacy.lg_lair);
  env.fvCompleteGoal(s, pts.id); // reached by earning points, not by ticking
  assert.equal(env.fvGoalDone(ch, pts, s), false);
  const ids = D.legacy.categories.flatMap((c) => c.challenges.map((x) => x.id)).slice(0, 15);
  for (const id of ids) s.legacy[id] = true;
  assert.equal(env.fvGoalDone(ch, pts, s), true);
});

test('reputation goals can be set per tier, separately', () => {
  const s = env.fvBlankState();
  env.fvToggleGoal(s, 'rep', 'argent_dawn', 'Argent Dawn', 'Honored');
  env.fvToggleGoal(s, 'rep', 'argent_dawn', 'Argent Dawn', 'Exalted');
  const ch = env.fvChar(s);
  assert.equal(ch.goals.length, 2);
  assert.ok(env.fvHasGoal(ch, 'rep', 'argent_dawn', 'Honored'));
  env.fvSetRep(s, 'argent_dawn', 'Revered');
  assert.deepEqual(ch.goals.map((g) => env.fvGoalDone(ch, g, s)), [true, false]);
  env.fvToggleGoal(s, 'rep', 'argent_dawn', 'Argent Dawn', 'Honored');
  assert.deepEqual(ch.goals.map((g) => g.target), ['Exalted']);
});

test('merge keeps each device\'s newer characters and respects removals', () => {
  const base = env.fvBlankState();
  const a = JSON.parse(JSON.stringify(base));
  const b = JSON.parse(JSON.stringify(base));
  const shared = a.active;
  // Device A ticks a boss; device B, later, adds a character and ticks Legacy.
  env.fvToggleHave(a, 'rd_ony_onyxia');
  const bNew = env.fvAddChar(b, 'Second Alt', 'mage', 'PvE');
  env.fvToggleLegacy(b, 'lg_mage_60');
  b.chars[shared].updatedAt = 0; // B never touched the shared one
  const m = env.fvMerge(a, b);
  assert.ok(m.chars[shared].have.rd_ony_onyxia, 'A\'s tick survives');
  assert.ok(m.chars[bNew], 'B\'s new character arrives');
  assert.ok(m.legacy.lg_mage_60, 'the newer Legacy wins');
  assert.equal(m.active, shared, 'the active character is this device\'s choice');

  // B removes A\'s character after A last changed it: the removal holds.
  const c = JSON.parse(JSON.stringify(m));
  c.active = bNew;
  c.removed[shared] = m.chars[shared].updatedAt + 10;
  delete c.chars[shared];
  const m2 = env.fvMerge(a, c);
  assert.equal(m2.chars[shared], undefined);
  // But a change made after the removal brings it back.
  a.chars[shared].updatedAt = c.removed[shared] + 10;
  assert.ok(env.fvMerge(a, c).chars[shared]);
  assert.ok(env.fvSameData(m, env.fvMerge(m, m)));
});

test('a Battle.net read fills the character in and only ever adds', () => {
  const s = env.fvBlankState();
  const id = s.active;
  env.fvSetRep(s, 'argent_dawn', 'Exalted');
  env.fvToggleHave(s, 'dg_scholo_rattlegore'); // ticked by hand, unknown to Blizzard
  const armory = {
    summary: { name: 'Ashara Duskmantle', level: 60, cls: 'priest', race: 'Night Elf', faction: 'Alliance', guild: 'Night Watch', ruleset: 'PvE' },
    media: { mainRaw: 'https://render.worldofwarcraft.com/forever-us/character/x-main-raw.png', avatar: 'https://evil.example/x.png' },
    reputations: [
      { name: 'Argent Dawn', standing: 'Honored' },        // lower than the member set: ignored
      { name: 'The League of Arathor', standing: 'Revered' },
      { name: 'Guardians of Hyjal', standing: 'Friendly' },
    ],
    raids: [{ instance: 'Barrow Deeps', bosses: [{ name: 'Chillhowl', kills: 2 }, { name: 'Amethrax', kills: 0 }] }],
    dungeons: [{ instance: 'Blackrock Depths', bosses: [{ name: 'Emperor Dagran Thaurissan', kills: 1 }] }],
    professions: [{ name: 'Tailoring', skill: 300 }, { name: 'Fishing', skill: 250 }],
    pvp: { rank: 7 },
    equipment: [{ name: 'Wand of Eternal Light' }],
    mounts: [], pets: [], toys: [],
    readAt: 1,
  };
  const changes = env.fvApplyArmory(s, id, armory, D);
  const ch = s.chars[id];
  assert.equal(ch.name, 'Ashara Duskmantle');
  assert.equal(ch.cls, 'priest');
  assert.equal(ch.ruleset, 'PvE');
  assert.equal(ch.bnet.guild, 'Night Watch');
  assert.equal(ch.bnet.render.mainRaw, armory.media.mainRaw);
  assert.equal(ch.bnet.render.avatar, undefined, 'only Blizzard\'s render host is kept');
  assert.equal(ch.reps.argent_dawn, 'Exalted');
  assert.equal(ch.reps.league_defilers, 'Revered');
  assert.equal(ch.reps.guardians_hyjal, 'Friendly');
  assert.ok(ch.have.rd_barrow_chillhowl);
  assert.ok(ch.have.at_brooch_chill, 'the shard step follows its boss');
  assert.ok(!ch.have.rd_barrow_amethrax);
  assert.ok(ch.have.dg_brd_thaurissan);
  assert.ok(ch.have.dg_scholo_rattlegore, 'a hand tick is never removed');
  assert.ok(ch.have.pf_tailoring_300 && ch.have.pf_tailoring_75);
  assert.ok(ch.have.fi_artisan);
  assert.ok(ch.have.pv_rank_7 && !ch.have.pv_rank_8);
  assert.ok(ch.have[env.fvBisId('priest', D.gear.bis.priest.slots.find((x) => x.item === 'Wand of Eternal Light'))]);
  for (const lg of ['lg_priest_60', 'lg_tailoring_300', 'lg_tailoring_150', 'lg_rank3', 'lg_rank7']) assert.ok(s.legacy[lg], lg);
  assert.ok(!s.legacy.lg_rank10);
  assert.ok(changes.length > 5);
  // Twice is the same as once.
  assert.equal(env.fvApplyArmory(s, id, armory, D).length, 0);
});

test('the digest Tabard reads is a summary, raid by raid', () => {
  const s = env.fvBlankState();
  env.fvToggleHave(s, 'rd_hyjal_bandalar');
  env.fvAddCustomGoal(s, 'Farm 20 Black Lotus');
  const d = env.fvDigest(s, D);
  assert.equal(d.chars.length, 1);
  const hy = d.chars[0].raids.find((r) => r.id === 'rd_hyjal');
  assert.deepEqual({ done: hy.done, total: hy.total }, { done: 1, total: 13 });
  assert.deepEqual([...d.chars[0].goals], ['Farm 20 Black Lotus']);
  assert.equal(d.chars[0].goalsOpen, 1);
});

test('a fresh device joins the synced plan instead of keeping its empty placeholder', () => {
  const server = env.fvBlankState();
  env.fvAddChar(server, 'Ashara Duskmantle', 'priest', 'PvE');
  env.fvRemoveChar(server, Object.keys(server.chars)[0]);
  const fresh = env.fvBlankState();
  const m = env.fvMerge(fresh, server);
  assert.deepEqual(Object.values(m.chars).map((c) => c.name), ['Ashara Duskmantle']);
  assert.equal(m.active, server.active);
  // A placeholder the member renamed is theirs, and stays.
  const named = env.fvBlankState();
  named.chars[named.active].name = 'Mine';
  named.chars[named.active].updatedAt = 5;
  assert.equal(Object.keys(env.fvMerge(named, server).chars).length, 2);
});
