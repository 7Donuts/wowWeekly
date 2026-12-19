/* ═══════════════════════════════════════════════════════════════════════════
   WOW: FOREVER · THE LEVEL 60 COMPANION
   Rendering and state for forever.html. The catalogue (what there is to do)
   is js/data-forever.js; this file is what the member has done about it, and
   js/forever-sync.js is how it reaches the member's other devices and how
   Battle.net fills it in.

   State is one localStorage key, `wow_mn_forever`. The page stands on its
   own: it has its own sign-in, its own store on the server (see
   worker/forever.js) and its own sync. The retail Agenda's sync leaves the
   key alone (js/sync.js), so one plan never has two writers.

   Sync merges rather than overwrites. Each character carries the time it was
   last changed, the account-wide Legacy ticks carry theirs, and a removed
   character leaves a dated marker. Two devices that changed different
   characters both keep their work; two that changed the same one keep the
   newer. That is per character, not per tick, which is the right grain for
   one person with a desktop and a laptop: what they cannot do is edit the
   same character on both at the same moment and expect both halves.

   Ticks: `done` is the path, `have` is every other per-character tick (a BiS
   piece, a recipe, a raid boss, an attunement step, a PvP rank, a profession
   tier). Ids are unique across the whole catalogue, so one map is enough.
   Legacy challenges are account-wide, like the game's Legacy Points.

   The top half of the file is pure functions over a state object, so
   tests/forever.test.js can run them without a DOM. The bottom half renders,
   and only runs when the page is actually there.
═══════════════════════════════════════════════════════════════════════════ */

const FV_KEY = 'wow_mn_forever';
const FV_VERSION = 2;
const FV_STANDINGS = ['Hated', 'Hostile', 'Unfriendly', 'Neutral', 'Friendly', 'Honored', 'Revered', 'Exalted'];
// The five a level 60 actually moves between; the bar still understands all eight.
const FV_STANDING_STEPS = ['Neutral', 'Friendly', 'Honored', 'Revered', 'Exalted'];
const FV_RULESETS = ['Normal', 'PvP', 'PvE', 'Roleplaying', 'RP-PvP', 'Hardcore'];
const FV_RENDER_HOST = 'render.worldofwarcraft.com';

/* ── STATE: pure ──────────────────────────────────────────────────────────── */

function fvNewId(prefix) {
  return (prefix || 'c') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function fvBlankChar(name, cls, ruleset) {
  return {
    name: String(name || 'Adventurer').slice(0, 64),
    cls: cls || 'warrior',
    ruleset: FV_RULESETS.includes(ruleset) ? ruleset : 'Normal',
    done: {},    // path step id -> true
    reps: {},    // faction id -> standing name
    have: {},    // every other per-character tick -> true
    goals: [],   // { id, title, kind, ref, target, done }
    bnet: null,  // what Battle.net said about it: { name, level, race, faction, guild, title, render, readAt }
    updatedAt: 0,
  };
}

function fvBlankState() {
  const id = fvNewId('c');
  return { v: FV_VERSION, active: id, chars: { [id]: fvBlankChar() }, legacy: {}, legacyAt: 0, removed: {} };
}

function fvRenderUrl(v) {
  if (typeof v !== 'string' || v.length > 400) return null;
  try { const u = new URL(v); return u.protocol === 'https:' && u.hostname === FV_RENDER_HOST ? v : null; } catch (_) { return null; }
}

/* What Battle.net told us, kept to known fields: it ends up in the page. */
function fvCleanBnet(b) {
  if (!b || typeof b !== 'object') return null;
  const s = (v, n) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null);
  const render = {};
  for (const k of ['avatar', 'inset', 'main', 'mainRaw']) {
    const u = fvRenderUrl(b.render && b.render[k]);
    if (u) render[k] = u;
  }
  return {
    name: s(b.name, 64),
    level: typeof b.level === 'number' ? b.level : null,
    race: s(b.race, 30),
    faction: s(b.faction, 20),
    guild: s(b.guild, 60),
    title: s(b.title, 80),
    render,
    readAt: typeof b.readAt === 'number' ? b.readAt : null,
  };
}

function fvCleanGoal(g) {
  const target = FV_STANDINGS.includes(g.target) ? g.target
    : (typeof g.target === 'number' && g.target > 0 ? g.target : null);
  return {
    id: String(g.id || fvNewId('g')),
    title: String(g.title).slice(0, 140),
    kind: String(g.kind || 'custom').slice(0, 20),
    ref: g.ref ? String(g.ref).slice(0, 80) : null,
    target,
    done: !!g.done,
  };
}

/* Anything that is not the shape this file writes is repaired rather than
   thrown away: a member's plan is worth more than strictness, and the plan
   can arrive from another device running an older copy of this page. */
function fvNormalize(raw) {
  if (!raw || typeof raw !== 'object' || !raw.chars || typeof raw.chars !== 'object') return fvBlankState();
  const out = { v: FV_VERSION, active: raw.active, chars: {}, legacy: {}, legacyAt: 0, removed: {} };
  for (const [id, c] of Object.entries(raw.chars)) {
    if (!c || typeof c !== 'object') continue;
    const ch = fvBlankChar(c.name, c.cls, c.ruleset);
    for (const k of ['done', 'have', 'reps']) {
      if (c[k] && typeof c[k] === 'object' && !Array.isArray(c[k])) ch[k] = { ...c[k] };
    }
    for (const [rep, standing] of Object.entries(ch.reps)) {
      if (!FV_STANDINGS.includes(standing)) delete ch.reps[rep];
    }
    if (Array.isArray(c.goals)) ch.goals = c.goals.filter((g) => g && typeof g.title === 'string' && g.title.trim()).map(fvCleanGoal);
    ch.bnet = fvCleanBnet(c.bnet);
    ch.updatedAt = typeof c.updatedAt === 'number' ? c.updatedAt : 0;
    out.chars[id] = ch;
  }
  if (raw.removed && typeof raw.removed === 'object') {
    for (const [id, at] of Object.entries(raw.removed)) {
      if (typeof at === 'number' && !(out.chars[id] && out.chars[id].updatedAt > at)) { out.removed[id] = at; delete out.chars[id]; }
    }
  }
  if (!Object.keys(out.chars).length) {
    const blank = fvBlankState();
    return { ...blank, removed: out.removed };
  }
  if (!out.chars[out.active]) out.active = Object.keys(out.chars)[0];
  if (raw.legacy && typeof raw.legacy === 'object' && !Array.isArray(raw.legacy)) {
    for (const [k, v] of Object.entries(raw.legacy)) if (v) out.legacy[k] = true;
  }
  out.legacyAt = typeof raw.legacyAt === 'number' ? raw.legacyAt : 0;
  return out;
}

function fvLoad(storage) {
  try { return fvNormalize(JSON.parse(storage.getItem(FV_KEY) || 'null')); }
  catch (_) { return fvBlankState(); }
}

function fvSave(storage, state) {
  storage.setItem(FV_KEY, JSON.stringify(state));
}

function fvChar(state) { return state.chars[state.active]; }

/* Every change to a character dates it, which is what the merge reads. */
function fvTouch(state, id) {
  const ch = state.chars[id || state.active];
  if (ch) ch.updatedAt = Math.max(Date.now(), (ch.updatedAt || 0) + 1);
}

function fvStandingIndex(name) { return FV_STANDINGS.indexOf(name); }

/* A reputation counts as reached when the standing is at or past the target.
   Unset means Neutral, which is where nearly every faction starts. */
function fvRepReached(ch, repId, target) {
  const have = fvStandingIndex(ch.reps[repId] || 'Neutral');
  return have >= fvStandingIndex(target || 'Exalted');
}

function fvTogglePath(state, stepId) {
  const ch = fvChar(state);
  if (ch.done[stepId]) delete ch.done[stepId]; else ch.done[stepId] = true;
  fvTouch(state);
  return !!ch.done[stepId];
}

function fvToggleHave(state, itemId) {
  const ch = fvChar(state);
  if (ch.have[itemId]) delete ch.have[itemId]; else ch.have[itemId] = true;
  fvTouch(state);
  return !!ch.have[itemId];
}

function fvSetHave(state, itemIds, on) {
  const ch = fvChar(state);
  for (const id of itemIds) { if (on) ch.have[id] = true; else delete ch.have[id]; }
  fvTouch(state);
}

function fvSetRep(state, repId, standing) {
  if (!FV_STANDINGS.includes(standing)) return;
  const ch = fvChar(state);
  if (standing === 'Neutral') delete ch.reps[repId]; else ch.reps[repId] = standing;
  fvTouch(state);
}

function fvToggleLegacy(state, challengeId) {
  if (state.legacy[challengeId]) delete state.legacy[challengeId]; else state.legacy[challengeId] = true;
  state.legacyAt = Math.max(Date.now(), (state.legacyAt || 0) + 1);
  return !!state.legacy[challengeId];
}

/* Points from ticked challenges. Ids the catalogue no longer has are ignored
   rather than counted, so a renamed challenge cannot inflate the total. */
function fvLegacyPoints(state, legacyData) {
  let pts = 0;
  for (const cat of legacyData.categories) {
    for (const c of cat.challenges) if (state.legacy[c.id]) pts += c.pts || 1;
  }
  return Math.min(pts, legacyData.cap || Infinity);
}

function fvLegacyTotal(legacyData) {
  let pts = 0;
  for (const cat of legacyData.categories) for (const c of cat.challenges) pts += c.pts || 1;
  return pts;
}

/* Milestone groups: a raid and its bosses, an attunement and its steps, a
   profession and its tiers, a phase of the path, the Tier 0.5 chain. Built
   once from the catalogue. `store` says which tick map the steps live in (the
   path is `done`, everything else `have`). A group's own goal is done when
   every step in it is. */
let fvGroupCache = null;
function fvGroups(data) {
  const d = data || (typeof FOREVER !== 'undefined' ? FOREVER : null);
  if (!d) return {};
  if (fvGroupCache && fvGroupCache.data === d) return fvGroupCache.map;
  const map = {};
  for (const t of d.tracks || []) map[t.id] = { title: t.title, store: 'have', steps: t.steps.map((s) => s.id) };
  for (const p of d.path || []) map['path_' + p.id] = { title: p.title, store: 'done', steps: p.steps.map((s) => s.id) };
  if (d.gear && d.gear.t05) map.g_t05 = { title: 'Tier 0.5', store: 'have', steps: d.gear.t05.steps.map((s) => s.id) };
  fvGroupCache = { data: d, map };
  return map;
}

/* How far into a group a character is: { done, total }. */
function fvGroupProgress(ch, groupId, data) {
  const g = fvGroups(data)[groupId];
  if (!g) return { done: 0, total: 0 };
  return { done: g.steps.filter((id) => ch[g.store][id]).length, total: g.steps.length };
}

function fvSetGroup(state, groupId, on) {
  const g = fvGroups()[groupId];
  if (!g) return;
  const ch = fvChar(state);
  for (const id of g.steps) { if (on) ch[g.store][id] = true; else delete ch[g.store][id]; }
  fvTouch(state);
}

/* A milestone that is also a Legacy challenge earns it: reaching Artisan
   Alchemy is the Legacy point, and so is the last Barrow Deeps boss. Only
   ever adds, because the game never takes a Legacy Point back. A track whose
   boss list is still incomplete here (`expect` says how many the raid has)
   cannot earn its clear. Returns the challenge ids it earned. */
function fvLinkLegacy(state, charId, data) {
  const d = data || (typeof FOREVER !== 'undefined' ? FOREVER : null);
  const ch = state.chars[charId || state.active];
  const earned = [];
  if (!d || !ch) return earned;
  const known = new Set(d.legacy.categories.flatMap((c) => c.challenges.map((x) => x.id)));
  const earn = (id) => { if (id && known.has(id) && !state.legacy[id]) { state.legacy[id] = true; earned.push(id); } };
  for (const t of d.tracks || []) {
    let all = t.steps.length > 0;
    for (const s of t.steps) { if (ch.have[s.id]) earn(s.legacy); else if (!s.bonus) all = false; }
    if (all && t.steps.filter((s) => !s.bonus).length >= (t.expect || 0)) earn(t.legacy);
  }
  if (earned.length) state.legacyAt = Math.max(Date.now(), (state.legacyAt || 0) + 1);
  return earned;
}

/* Goals. A goal that points at something on the page has no done flag of its
   own: it reads the thing it points at, so ticking the boss in its raid and
   ticking the goal are the same act and cannot disagree. Legacy goals read
   the account's Legacy ticks, because that is where the game keeps them. */
function fvGoalDone(ch, goal, state) {
  if (!goal.ref) return !!goal.done;
  switch (goal.kind) {
    case 'rep': return fvRepReached(ch, goal.ref, goal.target);
    case 'path': return !!ch.done[goal.ref];
    case 'legacy': return !!(state && state.legacy[goal.ref]);
    case 'legacypts': {
      if (!state || typeof FOREVER === 'undefined') return false;
      return fvLegacyPoints(state, FOREVER.legacy) >= (goal.target || Infinity);
    }
    case 'group': {
      const p = fvGroupProgress(ch, goal.ref);
      return p.total > 0 && p.done === p.total;
    }
    default: return !!ch.have[goal.ref];
  }
}

function fvHasGoal(ch, kind, ref, target) {
  return ch.goals.some((g) => g.ref === ref && g.kind === kind && (target == null || g.target === target));
}

function fvToggleGoal(state, kind, ref, title, target) {
  const ch = fvChar(state);
  const t = target == null || target === '' ? null : target;
  const at = ch.goals.findIndex((g) => g.ref === ref && g.kind === kind && (t == null || g.target === t));
  fvTouch(state);
  if (at >= 0) { ch.goals.splice(at, 1); return false; }
  ch.goals.push(fvCleanGoal({ id: fvNewId('g'), title, kind, ref, target: t, done: false }));
  return true;
}

function fvAddCustomGoal(state, title) {
  const t = String(title || '').trim().slice(0, 140);
  if (!t) return null;
  const g = { id: fvNewId('g'), title: t, kind: 'custom', ref: null, target: null, done: false };
  fvChar(state).goals.push(g);
  fvTouch(state);
  return g;
}

/* Ticking a goal ticks what it points at. For a reputation that means
   setting the standing to the target; for a group, every step in it. A
   Legacy points threshold is reached by ticking challenges, not by itself. */
function fvCompleteGoal(state, goalId) {
  const ch = fvChar(state);
  const g = ch.goals.find((x) => x.id === goalId);
  if (!g) return;
  const was = fvGoalDone(ch, g, state);
  if (!g.ref) { g.done = !g.done; fvTouch(state); return; }
  if (g.kind === 'rep') {
    if (was) fvSetRep(state, g.ref, FV_STANDINGS[fvStandingIndex(g.target || 'Exalted') - 1]);
    else fvSetRep(state, g.ref, g.target || 'Exalted');
  } else if (g.kind === 'path') {
    fvTogglePath(state, g.ref);
  } else if (g.kind === 'legacy') {
    fvToggleLegacy(state, g.ref);
  } else if (g.kind === 'legacypts') {
    return;
  } else if (g.kind === 'group') {
    fvSetGroup(state, g.ref, !was);
  } else {
    fvToggleHave(state, g.ref);
  }
}

function fvMoveGoal(state, goalId, delta) {
  const goals = fvChar(state).goals;
  const i = goals.findIndex((g) => g.id === goalId);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= goals.length) return;
  [goals[i], goals[j]] = [goals[j], goals[i]];
  fvTouch(state);
}

function fvRemoveGoal(state, goalId) {
  const ch = fvChar(state);
  ch.goals = ch.goals.filter((g) => g.id !== goalId);
  fvTouch(state);
}

function fvAddChar(state, name, cls, ruleset) {
  const id = fvNewId('c');
  state.chars[id] = fvBlankChar(name, cls, ruleset);
  state.active = id;
  fvTouch(state, id);
  return id;
}

function fvRemoveChar(state, id) {
  if (Object.keys(state.chars).length <= 1) return false;
  delete state.chars[id];
  state.removed = state.removed || {};
  state.removed[id] = Date.now();
  if (state.active === id) state.active = Object.keys(state.chars)[0];
  return true;
}

/* The placeholder a fresh page starts with: never edited, nothing on it. */
function fvIsBlankChar(c) {
  return !c.updatedAt && !c.bnet && !c.goals.length && !Object.keys(c.done).length
    && !Object.keys(c.have).length && !Object.keys(c.reps).length;
}

/* Two copies of one plan, as two devices left them. Per character, the newer
   wins; a character only one side has is kept unless the other side removed
   it after its last change; Legacy goes with whichever side ticked last. The
   active character is this device's choice, so `local` keeps it. */
function fvMerge(local, remote) {
  const a = fvNormalize(local);
  const b = fvNormalize(remote);
  // A device that has only its untouched placeholder brings nothing; it
  // should open on the plan it is joining, not beside an empty character.
  if (Object.keys(b.chars).length) {
    for (const [id, c] of Object.entries(a.chars)) if (fvIsBlankChar(c)) delete a.chars[id];
  }
  const removed = { ...b.removed };
  for (const [id, at] of Object.entries(a.removed)) removed[id] = Math.max(at, removed[id] || 0);
  const chars = {};
  for (const id of new Set([...Object.keys(a.chars), ...Object.keys(b.chars)])) {
    const x = a.chars[id];
    const y = b.chars[id];
    const pick = !x ? y : !y ? x : ((y.updatedAt || 0) > (x.updatedAt || 0) ? y : x);
    if (removed[id] && removed[id] >= (pick.updatedAt || 0)) continue;
    chars[id] = pick;
    delete removed[id];
  }
  const out = {
    v: FV_VERSION,
    active: chars[a.active] ? a.active : chars[b.active] ? b.active : Object.keys(chars)[0],
    chars,
    legacy: (b.legacyAt || 0) > (a.legacyAt || 0) ? b.legacy : a.legacy,
    legacyAt: Math.max(a.legacyAt || 0, b.legacyAt || 0),
    removed,
  };
  if (!Object.keys(chars).length) return { ...fvBlankState(), removed };
  return out;
}

/* Two plans hold the same data when their characters, ticks and Legacy agree;
   the active character is a device preference and does not count. */
function fvSameData(x, y) {
  const strip = (s) => JSON.stringify({ chars: s.chars, legacy: s.legacy, removed: s.removed });
  return strip(fvNormalize(x)) === strip(fvNormalize(y));
}

/* ── BATTLE.NET: what a profile read fills in ─────────────────────────────────
   Applies one /api/forever/armory answer to one character. It only ever adds
   progress: a tick Battle.net does not confirm is left as the member set it,
   and a reputation only moves up, because the API can lag the game and a
   member may know better. Returns what changed, for the toast. */

/* A BiS piece's tick id. Derived from the class, slot and item, as the page
   always has, so ticks made before this helper existed still match. */
function fvBisId(cls, slot) {
  return `bis_${cls}_${slot.slot}_${slot.item}`.toLowerCase().replace(/[^a-z0-9]+/g, '_');
}

function fvNorm(s) {
  return String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/^the\s+/, '').replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function fvApplyArmory(state, charId, armory, data) {
  const ch = state.chars[charId];
  const changes = [];
  if (!ch || !armory) return changes;
  const D = data || FOREVER;
  const tick = (id, label) => { if (!ch.have[id]) { ch.have[id] = true; changes.push(label); } };
  const s = armory.summary || {};

  // Who the character is.
  if (s.name) ch.name = String(s.name).slice(0, 64);
  if (s.cls && D.classes.some((c) => c.id === s.cls)) ch.cls = s.cls;
  if (s.ruleset && FV_RULESETS.includes(s.ruleset)) ch.ruleset = s.ruleset;
  ch.bnet = fvCleanBnet({
    name: s.name, level: s.level, race: s.race, faction: s.faction, guild: s.guild, title: s.title,
    render: armory.media || {}, readAt: armory.readAt || Date.now(),
  });

  // Reputations, by the faction's in-game name.
  if (Array.isArray(armory.reputations)) {
    const byName = new Map(armory.reputations.map((r) => [fvNorm(r.name), r.standing]));
    for (const rep of D.reps) {
      const names = [rep.name, ...(rep.api || [])].map(fvNorm);
      const standing = names.map((n) => byName.get(n)).find(Boolean);
      if (!standing || !FV_STANDINGS.includes(standing)) continue;
      if (fvStandingIndex(standing) > fvStandingIndex(ch.reps[rep.id] || 'Neutral')) {
        ch.reps[rep.id] = standing;
        changes.push(`${rep.name}: ${standing}`);
      }
    }
  }

  // Bosses, by name, from both the raid and the dungeon journals.
  const kills = new Set();
  for (const inst of [...(armory.raids || []), ...(armory.dungeons || [])]) {
    for (const b of inst.bosses || []) if (b.kills > 0) kills.add(fvNorm(b.name));
  }
  // Professions, by name.
  const skill = new Map((armory.professions || []).map((p) => [fvNorm(p.name), p.skill || 0]));
  // Collections and gear, by name.
  const owned = new Set([...(armory.mounts || []), ...(armory.pets || []), ...(armory.toys || [])].map(fvNorm));
  const worn = new Set((armory.equipment || []).map((i) => fvNorm(i.name)));

  for (const t of D.tracks || []) {
    for (const step of t.steps) {
      if (step.rep && fvRepReached(ch, step.rep.id, step.rep.at)) tick(step.id, step.title);
      const auto = step.auto;
      if (!auto) continue;
      if (auto.boss && [auto.boss, ...(auto.alt || [])].some((n) => kills.has(fvNorm(n)))) tick(step.id, step.title);
      if (auto.skill && (skill.get(fvNorm(auto.skill)) || 0) >= auto.at) tick(step.id, `${auto.skill} ${auto.at}`);
      if (auto.rank && armory.pvp && (armory.pvp.rank || 0) >= auto.rank) tick(step.id, step.title);
    }
  }
  for (const c of D.collect) if (owned.has(fvNorm(c.name))) tick(c.id, c.name);
  for (const [cls, set] of Object.entries(D.gear.bis)) {
    for (const sl of set.slots || []) if (worn.has(fvNorm(sl.item))) tick(fvBisId(cls, sl), sl.item);
  }

  // Legacy: what this character's level and professions have already earned
  // the account. Only the challenges whose rule is exact (a class reaching a
  // level, a profession reaching a skill) are filled in.
  const legacyIds = new Set(D.legacy.categories.flatMap((c) => c.challenges.map((x) => x.id)));
  const earn = (id) => {
    if (legacyIds.has(id) && !state.legacy[id]) { state.legacy[id] = true; changes.push('Legacy: ' + id); state.legacyAt = Math.max(Date.now(), (state.legacyAt || 0) + 1); }
  };
  if (s.cls && typeof s.level === 'number') for (const lv of [25, 45, 60]) if (s.level >= lv) earn(`lg_${s.cls}_${lv}`);
  for (const [name, val] of skill) {
    const craft = name.replace(/[^a-z]/g, '');
    for (const lv of [150, 225, 300]) if (val >= lv) earn(`lg_${craft}_${lv}`);
  }
  if (armory.pvp && armory.pvp.rank) for (let r = 3; r <= armory.pvp.rank; r++) earn(`lg_rank${r}`);
  const bgMaster = { stormpike_frostwolf: 'lg_av', league_defilers: 'lg_ab', silverwing_warsong: 'lg_wsg', theramore_darkspear: 'lg_dsi' };
  for (const [rep, id] of Object.entries(bgMaster)) if (ch.reps[rep] === 'Exalted') earn(id);

  for (const id of fvLinkLegacy(state, charId, D)) changes.push('Legacy: ' + id);
  fvTouch(state, charId);
  return changes;
}

/* Backups. A plain base64 of the JSON with a prefix naming it, so a pasted
   string from somewhere else is refused rather than half-applied. */
const FV_EXPORT_PREFIX = 'AGF1:';

function fvExport(state) {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return FV_EXPORT_PREFIX + btoa(bin);
}

function fvImport(text) {
  const s = String(text || '').trim();
  if (!s.startsWith(FV_EXPORT_PREFIX)) throw new Error('That is not a Forever plan backup (it should start with ' + FV_EXPORT_PREFIX + ').');
  const bin = atob(s.slice(FV_EXPORT_PREFIX.length));
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  if (!parsed || !parsed.chars) throw new Error('The backup has no characters in it.');
  return fvNormalize(parsed);
}

/* Progress the census strip shows. Counted against the catalogue so stale ids
   in an old plan do not count. */
function fvSummary(state, data) {
  const ch = fvChar(state);
  const steps = data.path.flatMap((p) => p.steps);
  const pathDone = steps.filter((s) => ch.done[s.id]).length;
  const repsExalted = data.reps.filter((r) => ch.reps[r.id] === 'Exalted').length;
  const repsTracked = data.reps.filter((r) => ch.reps[r.id] && ch.reps[r.id] !== 'Neutral').length;
  const goalsOpen = ch.goals.filter((g) => !fvGoalDone(ch, g, state)).length;
  const bosses = (data.tracks || []).filter((t) => t.section === 'raids').flatMap((t) => t.steps);
  return {
    pathDone, pathTotal: steps.length,
    legacy: fvLegacyPoints(state, data.legacy), legacyCap: data.legacy.cap,
    repsExalted, repsTracked, repsTotal: data.reps.length,
    goalsOpen, goalsTotal: ch.goals.length,
    bossesDone: bosses.filter((b) => ch.have[b.id]).length, bossesTotal: bosses.length,
  };
}

/* What the plan adds up to, for Tabard (through /api/share/forever, and only
   when the member has turned the forever.plan switch on). Sent with every
   save; the worker keeps it beside the plan. */
function fvDigest(state, data) {
  const d = data || FOREVER;
  const raids = (d.tracks || []).filter((t) => t.section === 'raids');
  return {
    legacy: fvLegacyPoints(state, d.legacy),
    chars: Object.values(state.chars).map((ch) => {
      const open = ch.goals.filter((g) => !fvGoalDone(ch, g, state));
      return {
        name: ch.name, cls: ch.cls, ruleset: ch.ruleset,
        level: ch.bnet && ch.bnet.level ? ch.bnet.level : null,
        guild: ch.bnet && ch.bnet.guild ? ch.bnet.guild : null,
        raids: raids.map((t) => ({ id: t.id, title: t.title, ...fvGroupProgress(ch, t.id, d) })),
        goalsOpen: open.length,
        goals: open.slice(0, 8).map((g) => g.title),
      };
    }),
  };
}

/* ── RENDERING ────────────────────────────────────────────────────────────── */

function fvEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* Catalogue strings may carry a little inline markup: **bold** and [label](url).
   Everything else is escaped first, so the data file cannot inject HTML. */
function fvRich(s) {
  return fvEsc(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}

const FV_CONF_LABEL = {
  forever: ['conf-forever', 'Forever', 'Confirmed for WoW: Forever by Blizzard or several Forever guides'],
  classic: ['conf-classic', 'Classic', 'Original 1.12 / Classic Era information that Forever guides say carries over, but not separately confirmed for Forever'],
  check: ['conf-check', 'Verify', 'Sources disagree or this is single-sourced; check in game before spending gold on it'],
};

function fvConf(c) {
  const v = FV_CONF_LABEL[c];
  if (!v) return '';
  return `<span class="conf ${v[0]}" title="${fvEsc(v[2])}">${v[1]}</span>`;
}

function fvQ(q) { return 'q-' + (q || 'common'); }

if (typeof document !== 'undefined' && document.getElementById('fv-app')) {
  (function boot() {
    'use strict';
    const D = FOREVER;
    let state = fvLoad(localStorage);
    const ui = { repTag: 'all', recipeProf: 'all', recipeQuery: '', collectKind: 'all', bisClass: null, openPhases: {}, trackSection: 'all', openTracks: {} };

    const $ = (id) => document.getElementById(id);
    // Every save tells the sync (js/forever-sync.js) there is something to push.
    const save = () => {
      fvSave(localStorage, state); renderPanel(); renderGoals();
      document.dispatchEvent(new CustomEvent('fv:changed'));
    };

    function toast(msg) {
      const t = $('fv-toast');
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(toast._t);
      toast._t = setTimeout(() => t.classList.remove('show'), 2200);
    }

    function classOf(id) { return D.classes.find((c) => c.id === id) || D.classes[0]; }

    // `mini` is the icon-only version, for dense grids.
    function goalBtn(kind, ref, title, target, mini) {
      const on = fvHasGoal(fvChar(state), kind, ref, target == null ? null : target);
      const plain = String(title).replace(/\*\*/g, '');
      const tip = `${on ? 'Remove from' : 'Add to'} your goals: ${plain}`;
      return `<button class="goal-btn${on ? ' on' : ''}${mini ? ' mini' : ''}" data-goal="${fvEsc(kind)}" data-ref="${fvEsc(ref)}" data-title="${fvEsc(plain)}"${target != null ? ` data-target="${fvEsc(target)}"` : ''} aria-pressed="${on}" title="${fvEsc(tip)}"${mini ? ` aria-label="${fvEsc(tip)}"` : ''}><i class="ph ${on ? 'ph-check' : 'ph-target'}"></i>${mini ? '' : on ? 'Goal set' : 'Goal'}</button>`;
    }

    function legacyName(id) {
      for (const cat of D.legacy.categories) { const c = cat.challenges.find((x) => x.id === id); if (c) return c.title; }
      return id;
    }

    // After any tick: earn the Legacy challenges the milestones now prove.
    function linkLegacy() {
      const got = fvLinkLegacy(state);
      if (got.length) { toast(`Legacy earned: ${got.map(legacyName).join(', ')}`); renderLegacy(); }
      return got;
    }

    /* ── hero panel ── */
    function renderPanel() {
      const ch = fvChar(state);
      const cls = classOf(ch.cls);
      const s = fvSummary(state, D);
      $('fv-char-name').textContent = ch.name;
      $('fv-char-name').style.color = cls.color;
      const b = ch.bnet;
      const bits = [`Level ${b && b.level ? b.level : 60}`, b && b.race ? `${b.race} ${cls.name}` : cls.name, `${ch.ruleset} ruleset`];
      if (b && b.guild) bits.push(`<${b.guild}>`);
      $('fv-char-sub').textContent = bits.join(' · ');
      $('fv-char-select').innerHTML = Object.entries(state.chars)
        .map(([id, c]) => `<option value="${fvEsc(id)}"${id === state.active ? ' selected' : ''}>${fvEsc(c.name)} (${fvEsc(classOf(c.cls).name)})</option>`).join('');
      const art = $('fv-char-art');
      if (art) {
        // Battle.net's own render of the character when we have one; the class
        // stand-in otherwise, and again if Blizzard's image fails to load.
        const own = b && b.render && (b.render.mainRaw || b.render.main || b.render.inset);
        const fallback = `img/forever/renders/${cls.render || 'human-warrior'}.webp`;
        art.onerror = () => { art.onerror = null; art.src = fallback; art.classList.remove('bnet'); };
        art.src = own || fallback;
        art.classList.toggle('bnet', !!own);
        art.alt = own ? `${ch.name}, as Battle.net shows them` : `${cls.name} render`;
      }
      const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
      const item = (icon, value, of, label, done, total, extra) => `
        <div class="census-item${extra || ''}"><img class="census-icon" src="img/forever/icons/${icon}.jpg" alt="" width="40" height="40">
          <div class="census-text"><span class="census-number">${value}<small>${of}</small></span><span class="census-label">${label}</span>
          <div class="meter"><i style="width:${pct(done, total)}%"></i></div></div></div>`;
      $('fv-stats').innerHTML =
        item('inv_misc_map_01', s.pathDone, ` / ${s.pathTotal}`, 'Path steps', s.pathDone, s.pathTotal) +
        item('spell_holy_holybolt', s.legacy, ` / ${s.legacyCap}`, 'Legacy points', s.legacy, s.legacyCap, ' legacy') +
        item('inv_misc_book_09', s.repsExalted, ' exalted', `${s.repsTracked} reps underway`, s.repsExalted, s.repsTotal) +
        item('inv_misc_rune_01', s.bossesDone, ` / ${s.bossesTotal}`, 'Raid bosses', s.bossesDone, s.bossesTotal) +
        item('inv_scroll_03', s.goalsOpen, ' open', `${s.goalsTotal} goals set`, s.goalsTotal - s.goalsOpen, s.goalsTotal);
    }

    /* ── goals board ── */
    function goalKindLabel(kind) {
      return { path: 'The path', rep: 'Reputation', bis: 'Gear', recipe: 'Recipe', collect: 'Collection', quest: 'Side quest', custom: 'Your own',
        step: 'Milestone', group: 'Milestones', legacy: 'Legacy challenge', legacypts: 'Legacy reward', t05: 'Tier 0.5' }[kind] || kind;
    }

    function renderGoals() {
      const ch = fvChar(state);
      const list = $('fv-goals');
      if (!ch.goals.length) {
        list.innerHTML = `<li class="goal-empty">No goals yet. Press <b>Goal</b> on anything below (a reputation, a recipe, a pet, a BiS piece) or write your own.</li>`;
        return;
      }
      list.innerHTML = ch.goals.map((g, i) => {
        const done = fvGoalDone(ch, g, state);
        let extra = g.kind === 'rep' ? ` (${fvEsc(g.target || 'Exalted')})` : '';
        let meter = '';
        if (g.kind === 'group') {
          const p = fvGroupProgress(ch, g.ref);
          extra = ` <span class="g-count">${p.done} / ${p.total}</span>`;
          meter = `<div class="meter"><i style="width:${p.total ? Math.round((p.done / p.total) * 100) : 0}%"></i></div>`;
        } else if (g.kind === 'legacypts') {
          const pts = fvLegacyPoints(state, D.legacy);
          extra = ` <span class="g-count">${Math.min(pts, g.target)} / ${g.target}</span>`;
          meter = `<div class="meter legacy"><i style="width:${Math.min(100, Math.round((pts / g.target) * 100))}%"></i></div>`;
        }
        const lock = g.kind === 'legacypts' ? ' disabled title="Reached by earning Legacy points"' : '';
        return `<li class="goal-item${done ? ' done' : ''}">
          <input type="checkbox" class="box" data-goal-done="${fvEsc(g.id)}" ${done ? 'checked' : ''}${lock} aria-label="Done: ${fvEsc(g.title)}">
          <div><div class="g-kind">${fvEsc(goalKindLabel(g.kind))}</div><div class="g-title">${fvEsc(g.title)}${extra}</div>${meter}</div>
          <div class="goal-tools">
            <button class="icon-btn" data-goal-move="${fvEsc(g.id)}" data-delta="-1" title="Move up" ${i === 0 ? 'disabled' : ''}><i class="ph ph-arrow-up"></i></button>
            <button class="icon-btn" data-goal-move="${fvEsc(g.id)}" data-delta="1" title="Move down" ${i === ch.goals.length - 1 ? 'disabled' : ''}><i class="ph ph-arrow-down"></i></button>
            <button class="icon-btn" data-goal-remove="${fvEsc(g.id)}" title="Remove goal"><i class="ph ph-x"></i></button>
          </div></li>`;
      }).join('');
    }

    /* ── the path ── */
    function renderPath() {
      const ch = fvChar(state);
      // Which phases are open is a reading choice, not progress, so it lives
      // in memory: the first unfinished phase opens, and the reader's own
      // clicks win for the rest of the visit.
      const firstOpen = D.path.findIndex((p) => p.steps.some((s) => !ch.done[s.id]));
      $('fv-path').innerHTML = D.path.map((phase, i) => {
        const n = phase.steps.filter((s) => ch.done[s.id]).length;
        const open = phase.id in ui.openPhases ? ui.openPhases[phase.id] : i === Math.max(0, firstOpen);
        return `<details class="card path-phase" data-phase="${fvEsc(phase.id)}"${open ? ' open' : ''}>
          <summary class="phase-head"><span class="phase-num">${i + 1}</span>
            <div><h3>${fvEsc(phase.title)}</h3><p>${fvEsc(phase.sub)}</p></div>
            <span class="phase-count">${n} / ${phase.steps.length}${n === phase.steps.length ? ' <i class="ph ph-check"></i>' : ''}</span><i class="ph ph-caret-down phase-caret"></i></summary>
          <div class="track-tools">${goalBtn('group', 'path_' + phase.id, phase.title)}</div>
          <ul class="checklist">${phase.steps.map((s) => {
            const done = !!ch.done[s.id];
            return `<li class="check-row${done ? ' done' : ''}">
              <input type="checkbox" class="box" data-path="${fvEsc(s.id)}" ${done ? 'checked' : ''} aria-label="${fvEsc(s.title)}">
              <div><div class="row-title">${fvRich(s.title)}</div>${s.note ? `<div class="row-note">${fvRich(s.note)}</div>` : ''}</div>
              <div class="row-meta">${fvConf(s.conf)}${goalBtn('path', s.id, s.title)}</div></li>`;
          }).join('')}</ul></details>`;
      }).join('');
      $('fv-path').querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => { ui.openPhases[d.dataset.phase] = d.open; }));
    }

    /* ── milestones: raids, dungeons, attunements, professions, ranks ── */
    function trackShown(t, ch) {
      // A faction-only chain hides once Battle.net has told us the faction.
      if (t.faction && ch.bnet && ch.bnet.faction && ch.bnet.faction !== t.faction) return false;
      return ui.trackSection === 'all' || t.section === ui.trackSection;
    }

    function renderTracks() {
      const ch = fvChar(state);
      const secs = D.trackSections;
      const secOf = (id) => secs.find((x) => x.id === id) || { name: id, icon: 'ph-list-checks' };
      const count = (list) => list.reduce((a, t) => { const p = fvGroupProgress(ch, t.id); return [a[0] + p.done, a[1] + p.total]; }, [0, 0]);
      $('fv-track-chips').innerHTML = [{ id: 'all', name: 'Everything' }, ...secs].map((x) => {
        const [d, n] = count(D.tracks.filter((t) => x.id === 'all' || t.section === x.id));
        return `<button class="chip" data-track-sec="${fvEsc(x.id)}" aria-pressed="${ui.trackSection === x.id}">${fvEsc(x.name)} <small>${d}/${n}</small></button>`;
      }).join('');
      const shown = D.tracks.filter((t) => trackShown(t, ch));
      const [d, n] = count(shown);
      $('fv-track-count').textContent = `${d} of ${n} steps done`;
      $('fv-tracks').innerHTML = shown.map((t) => {
        const p = fvGroupProgress(ch, t.id);
        const full = p.total > 0 && p.done === p.total;
        const goalOn = fvHasGoal(ch, 'group', t.id);
        // Open: whatever the reader opened, else anything underway or set as a goal.
        const open = t.id in ui.openTracks ? ui.openTracks[t.id] : (goalOn || (p.done > 0 && !full));
        const sec = secOf(t.section);
        const sub = [sec.name, t.size ? `${t.size} players` : '', t.faction || ''].filter(Boolean).join(' · ');
        const lg = t.legacy ? `<span class="tag spectral" title="Finishing this is the Legacy challenge ${fvEsc(legacyName(t.legacy))}"><i class="ph ph-sparkle"></i> ${fvEsc(legacyName(t.legacy))}</span>` : '';
        return `<details class="card path-phase track${full ? ' complete' : ''}" data-track="${fvEsc(t.id)}"${open ? ' open' : ''}>
          <summary class="phase-head"><span class="phase-num track-icon"><i class="ph ${fvEsc(sec.icon)}"></i></span>
            <div><h3>${fvEsc(t.title)}</h3><p>${fvEsc(sub)}</p></div>
            <span class="phase-count">${p.done} / ${p.total}${full ? ' <i class="ph ph-check"></i>' : ''}</span><i class="ph ph-caret-down phase-caret"></i></summary>
          <div class="track-body">
            <div class="meter"><i style="width:${p.total ? Math.round((p.done / p.total) * 100) : 0}%"></i></div>
            ${t.note ? `<p class="track-note">${fvRich(t.note)}</p>` : ''}
            <div class="track-tools">${fvConf(t.conf)}${lg}${goalBtn('group', t.id, t.title)}<button class="link-btn" data-track-all="${fvEsc(t.id)}" data-on="${full ? '0' : '1'}">${full ? 'Clear all' : 'Tick all'}</button></div>
            <ul class="checklist">${t.steps.map((st) => {
              const done = !!ch.have[st.id];
              const meta = [
                st.auto ? '<i class="ph ph-link-simple auto-mark" title="A Battle.net refresh can tick this"></i>' : '',
                st.bonus ? '<span class="tag">Bonus</span>' : '',
                st.legacy ? `<span class="tag spectral" title="Legacy challenge: ${fvEsc(legacyName(st.legacy))}">Legacy</span>` : '',
                done ? '' : goalBtn('step', st.id, `${t.title}: ${st.title}`, null, true),
              ].join('');
              return `<li class="check-row${done ? ' done' : ''}">
                <input type="checkbox" class="box" data-have="${fvEsc(st.id)}" ${done ? 'checked' : ''} aria-label="${fvEsc(String(st.title).replace(/\*\*/g, ''))}">
                <div><div class="row-title">${fvRich(st.title)}</div>${st.note ? `<div class="row-note">${fvRich(st.note)}</div>` : ''}</div>
                <div class="row-meta">${meta}</div></li>`;
            }).join('')}</ul>
          </div></details>`;
      }).join('') || '<p class="muted">Nothing in this group for this character.</p>';
      $('fv-tracks').querySelectorAll('details').forEach((el) => el.addEventListener('toggle', () => { ui.openTracks[el.dataset.track] = el.open; }));
    }

    /* ── legacy ── */
    function renderLegacy() {
      const L = D.legacy;
      const pts = fvLegacyPoints(state, L);
      const max = L.trackMax || L.cap;
      $('fv-legacy-points').textContent = pts;
      $('fv-legacy-track').innerHTML = `
        <div class="legacy-rail"><i style="width:${Math.min(100, (pts / max) * 100)}%"></i></div>
        <div class="legacy-labels">${L.milestones.map((m) => `
          <div class="legacy-node${pts >= m.pts ? ' reached' : ''}" style="left:${(m.pts / max) * 100}%">
            <div class="gem"></div><b>${m.pts}</b><span class="pts">${fvEsc(m.kind)}</span><span>${fvEsc(m.name)}</span>
          </div>`).join('')}</div>
        <div class="legacy-goals"><span class="muted">Set a reward as a goal:</span>${L.milestones.map((m) => goalBtn('legacypts', 'lp_' + m.pts, `${m.pts} Legacy points: ${m.name}`, m.pts)).join('')}</div>`;
      $('fv-legacy-notes').innerHTML = `<ul class="callout spectral notes">${L.notes.map((n) => `<li>${fvRich(n)}</li>`).join('')}</ul>`;
      const byId = new Map(L.categories.flatMap((cat) => cat.challenges.map((c) => [c.id, c])));
      $('fv-legacy-cats').innerHTML = L.categories.map((cat) => {
        const got = cat.challenges.filter((c) => state.legacy[c.id]).reduce((a, c) => a + (c.pts || 1), 0);
        const all = cat.challenges.reduce((a, c) => a + (c.pts || 1), 0);
        const head = `<h4><i class="ph ${fvEsc(cat.icon)}"></i>${fvEsc(cat.name)}<small>${got} / ${all}</small></h4>
          ${cat.note ? `<p class="muted" style="font-size:12px;margin:0 0 6px">${fvRich(cat.note)}</p>` : ''}`;
        if (cat.matrix) {
          return `<div class="card legacy-cat"><div class="table-wrap" style="border:0;background:transparent">${head}
            <table class="data legacy-matrix"><thead><tr><th></th>${cat.matrix.cols.map((c) => `<th>${fvEsc(c)}</th>`).join('')}</tr></thead>
            <tbody>${cat.matrix.rows.map((r) => `<tr><td class="nowrap"${r.color ? ` style="color:${fvEsc(r.color)}"` : ''}><b>${fvEsc(r.label)}</b></td>${r.ids.map((id) => {
              const done = !!state.legacy[id];
              const c = byId.get(id);
              return `<td><span class="cell-pair"><input type="checkbox" class="box spectral" data-legacy="${fvEsc(id)}" ${done ? 'checked' : ''} aria-label="${fvEsc(c ? c.title : id)}">${done ? '' : goalBtn('legacy', id, c ? c.title : id, null, true)}</span></td>`;
            }).join('')}</tr>`).join('')}</tbody></table></div></div>`;
        }
        return `<div class="card legacy-cat">${head}
          <ul class="checklist">${cat.challenges.map((c) => {
            const done = !!state.legacy[c.id];
            return `<li class="check-row${done ? ' done' : ''}">
              <input type="checkbox" class="box spectral" data-legacy="${fvEsc(c.id)}" ${done ? 'checked' : ''} aria-label="${fvEsc(c.title)}">
              <div><div class="row-title">${fvRich(c.title)}</div>${c.note ? `<div class="row-note">${fvRich(c.note)}</div>` : ''}</div>
              <div class="row-meta"><span class="tag">${c.pts || 1} pt${(c.pts || 1) > 1 ? 's' : ''}</span>${done ? '' : goalBtn('legacy', c.id, c.title)}</div></li>`;
          }).join('')}</ul></div>`;
      }).join('');
      $('fv-legacy-trees').innerHTML = L.trees.map((t) => `
        <article class="card tree-card"><div class="card-icon"><i class="ph ${fvEsc(t.icon)}"></i></div><h3>${fvEsc(t.name)}</h3>
        <ul>${t.perks.map((p) => `<li>${fvRich(p)}</li>`).join('')}</ul></article>`).join('');
      $('fv-legacy-build').innerHTML = fvRich(L.build);
    }

    /* ── reputation ── */
    function repColor(standing) {
      const i = fvStandingIndex(standing);
      if (i <= 0) return 'var(--rep-hated)';
      if (i === 1) return 'var(--rep-hostile)';
      if (i === 2) return 'var(--rep-unfriendly)';
      if (i === 3) return 'var(--rep-neutral)';
      return 'var(--rep-friendly)';
    }

    function renderReps() {
      const ch = fvChar(state);
      const tags = ['all', ...new Set(D.reps.flatMap((r) => r.tags))];
      $('fv-rep-chips').innerHTML = tags.map((t) => `<button class="chip" data-rep-tag="${fvEsc(t)}" aria-pressed="${ui.repTag === t}">${t === 'all' ? 'All factions' : fvEsc(t)}</button>`).join('');
      const reps = D.reps.filter((r) => ui.repTag === 'all' || r.tags.includes(ui.repTag));
      $('fv-reps').innerHTML = reps.map((r) => {
        const standing = ch.reps[r.id] || 'Neutral';
        const i = fvStandingIndex(standing);
        const width = Math.max(4, ((i - 2) / 5) * 100);
        return `<article class="card rep-card">
          <div class="rep-head"><div><h3>${fvEsc(r.name)}</h3><div class="rep-where">${fvEsc(r.where)}</div></div>${fvConf(r.conf)}</div>
          <div class="rep-bar" style="--rep-color:${repColor(standing)}"><i style="width:${Math.min(100, width)}%"></i><span>${fvEsc(standing)}</span></div>
          <div class="rep-steps" role="group" aria-label="Set your standing with ${fvEsc(r.name)}">${FV_STANDING_STEPS.map((s) => `<button data-rep="${fvEsc(r.id)}" data-standing="${s}" aria-pressed="${s === standing}">${s.slice(0, 3)}${s === 'Exalted' ? '.' : ''}</button>`).join('')}</div>
          <div class="rep-body">
            <p style="margin:0 0 6px"><b>Why:</b> ${fvRich(r.why)}</p>
            <details class="more"><summary>How to grind it and what it unlocks</summary>
              <p style="margin:6px 0"><b>Grind:</b> ${fvRich(r.grind)}</p>
              <ul class="tier-list">${r.rewards.map((w) => {
                const tier = String(w.at).replace(/\+$/, '');
                const ok = FV_STANDINGS.includes(tier);
                const got = ok && fvRepReached(ch, r.id, tier);
                return `<li class="${got ? 'reached' : ''}"><b>${fvEsc(w.at)}:</b> ${fvRich(w.text)}${ok && !got ? ' ' + goalBtn('rep', r.id, `${r.name}: ${tier}`, tier, true) : ''}${got ? ' <i class="ph ph-check" title="Reached"></i>' : ''}</li>`;
              }).join('')}</ul>
              ${r.cost ? `<p style="margin:0"><b>Investment:</b> ${fvRich(r.cost)}</p>` : ''}
            </details>
          </div>
          <div class="rep-milestones" role="group" aria-label="Goals for ${fvEsc(r.name)} by standing">${['Friendly', 'Honored', 'Revered', 'Exalted'].map((tier) => {
            const got = fvRepReached(ch, r.id, tier);
            const on = fvHasGoal(ch, 'rep', r.id, tier);
            return `<button class="tier-goal${got ? ' reached' : ''}${on ? ' on' : ''}" data-goal="rep" data-ref="${fvEsc(r.id)}" data-title="${fvEsc(r.name)}" data-target="${tier}" aria-pressed="${on}" ${got ? 'disabled' : ''} title="${got ? 'Reached' : on ? 'Remove goal' : 'Set as a goal'}: ${tier}"><i class="ph ${got ? 'ph-check-circle' : on ? 'ph-target' : 'ph-circle'}"></i>${tier.slice(0, 3)}.</button>`;
          }).join('')}</div>
          <div class="rep-foot"><span>${r.tags.map((t) => `<span class="tag">${fvEsc(t)}</span>`).join('')}</span>${goalBtn('rep', r.id, r.name, r.goal || 'Exalted')}</div>
        </article>`;
      }).join('');
    }

    /* ── gear ── */
    function renderGear() {
      const G = D.gear;
      $('fv-gear-path').innerHTML = G.path.map((s) => `
        <div class="step"><div class="step-num"></div><div>
          <h4>${fvEsc(s.title)} ${fvConf(s.conf)}</h4><p>${fvRich(s.text)}</p>${s.cost ? `<div class="cost">${fvRich(s.cost)}</div>` : ''}
        </div></div>`).join('');

      const ch = fvChar(state);
      if (!ui.bisClass) ui.bisClass = ch.cls;
      $('fv-bis-tabs').innerHTML = D.classes.map((c) => `<button class="frame-tab class-tab" role="tab" style="--class-color:${c.color}" data-bis-class="${c.id}" aria-selected="${ui.bisClass === c.id}">${fvEsc(c.name)}</button>`).join('');
      const bis = G.bis[ui.bisClass];
      $('fv-bis').innerHTML = !bis ? '<p class="muted">No list yet.</p>' : `
        <p class="muted" style="font-size:13px;margin-bottom:14px"><b style="color:${classOf(ui.bisClass).color}">${fvEsc(bis.spec)}</b> · ${fvRich(bis.note || '')}</p>
        <div class="paperdoll">${bis.slots.map((s) => {
          const id = fvBisId(ui.bisClass, s);
          const got = !!ch.have[id];
          return `<div class="tooltip slot${got ? ' have' : ''}">
            <input type="checkbox" class="box" data-have="${fvEsc(id)}" ${got ? 'checked' : ''} aria-label="I have ${fvEsc(s.item)}">
            <div><div class="slot-name">${fvEsc(s.slot)}</div><div class="slot-item ${fvQ(s.q)}">${fvEsc(s.item)}</div><div class="slot-src">${fvRich(s.src)}</div>
            <div style="margin-top:6px">${goalBtn('bis', id, s.item)}</div></div></div>`;
        }).join('')}</div>`;

      $('fv-t0').innerHTML = G.t0.sets.map((s) => `
        <div class="tooltip set-card"><div class="tt-name">${fvEsc(s.set)}</div><div class="tt-sub" style="color:${classOf(s.cls).color}">${fvEsc(classOf(s.cls).name)} · Dungeon Set 1</div>
        ${s.t05 ? `<div class="tt-sub">Upgrades to <span class="q-epic">${fvEsc(s.t05)}</span></div>` : ''}</div>`).join('');
      $('fv-t0-slots').innerHTML = G.t0.slots.map((r) => `<tr><td class="nowrap"><b>${fvEsc(r.slot)}</b></td><td>${fvRich(r.boss)}</td><td>${fvRich(r.where)}</td></tr>`).join('');
      $('fv-t05').innerHTML = G.t05.steps.map((s) => {
        const done = !!ch.have[s.id];
        return `<li class="check-row${done ? ' done' : ''}">
          <input type="checkbox" class="box" data-have="${fvEsc(s.id)}" ${done ? 'checked' : ''} aria-label="${fvEsc(s.title)}">
          <div><div class="row-title">${fvRich(s.title)}</div>${s.note ? `<div class="row-note">${fvRich(s.note)}</div>` : ''}</div>
          <div class="row-meta">${s.cost ? `<span class="gold-amt">${fvEsc(s.cost)}</span>` : ''}${goalBtn('t05', s.id, 'Tier 0.5: ' + s.title)}</div></li>`;
      }).join('');
      const t05 = fvGroupProgress(ch, 'g_t05');
      $('fv-t05-tools').innerHTML = `<span class="muted">${t05.done} of ${t05.total} done</span>${goalBtn('group', 'g_t05', 'Finish Tier 0.5')}`;
      $('fv-t05-notes').innerHTML = `
        <div class="table-wrap"><table class="data"><thead><tr><th>Class</th><th>Summon one</th><th>Summon two</th></tr></thead>
        <tbody>${G.t05.summons.map(([c, a, b]) => {
          const cl = D.classes.find((x) => x.name === c);
          return `<tr><td style="color:${cl ? cl.color : 'inherit'}"><b>${fvEsc(c)}</b></td><td>${fvEsc(a)}</td><td>${fvEsc(b)}</td></tr>`;
        }).join('')}</tbody></table></div>
        <ul class="callout notes">${G.t05.notes.map((n) => `<li>${fvRich(n)}</li>`).join('')}</ul>`;
      $('fv-raids').innerHTML = G.raids.map((r) => `<tr><td><b>${fvEsc(r.name)}</b> ${fvConf(r.conf)}<span class="sub">${fvEsc(r.where || '')}</span></td><td class="nowrap">${fvEsc(r.size)}</td><td>${fvRich(r.loot)}</td><td>${fvRich(r.attune)}</td></tr>`).join('');
      $('fv-legendaries').innerHTML = G.legendaries.map((l) => `
        <div class="tooltip"><div class="tt-name ${fvQ(l.q)}">${fvEsc(l.name)}</div><div class="tt-sub">${fvEsc(l.type)}</div>
        <div class="tt-line" style="margin-top:6px;font-size:12.5px">${fvRich(l.how)}</div>
        <div style="margin-top:8px;display:flex;gap:6px;align-items:center">${fvConf(l.conf)}${goalBtn('bis', 'leg_' + l.id, l.name)}</div></div>`).join('');
    }

    /* ── pvp ── */
    function renderPvp() {
      const P = D.pvp;
      $('fv-pvp-notes').innerHTML = `<ul class="callout notes">${P.notes.map((n) => `<li>${fvRich(n)}</li>`).join('')}</ul>`;
      $('fv-pvp-ranks').innerHTML = P.ranks.map((r) => `<tr><td class="nowrap"><b>${fvEsc(r.rank)}</b></td><td>${fvEsc(r.title)}</td><td>${fvRich(r.reward)}</td></tr>`).join('');
      $('fv-bgs').innerHTML = P.bgs.map((b) => `
        <article class="card"><div class="card-icon"><i class="ph ${fvEsc(b.icon)}"></i></div>
          <h3>${fvEsc(b.name)} ${fvConf(b.conf)}</h3>
          <p><b style="color:#e2d8b8">${fvEsc(b.reps)}</b></p><p>${fvRich(b.text)}</p>
          <p style="font-size:12px"><b style="color:#e2d8b8">Rewards worth it:</b> ${fvRich(b.rewards)}</p>
          ${b.id ? goalBtn('rep', b.id, b.name + ' reputation', 'Exalted') : ''}</article>`).join('');
      $('fv-world-pvp').innerHTML = P.world.map((w) => `<li class="check-row"><span></span><div><div class="row-title">${fvRich(w.title)}</div><div class="row-note">${fvRich(w.note)}</div></div><div class="row-meta">${fvConf(w.conf)}</div></li>`).join('');
    }

    /* ── professions ── */
    function renderProfessions() {
      const R = D.professions;
      $('fv-prof-pairs').innerHTML = R.pairs.map((p) => `
        <article class="card"><div class="card-icon"><i class="ph ${fvEsc(p.icon)}"></i></div><h3>${fvEsc(p.name)}</h3><p>${fvRich(p.text)}</p></article>`).join('');
      const profs = ['all', ...new Set(R.recipes.map((r) => r.prof))];
      $('fv-recipe-chips').innerHTML = profs.map((p) => `<button class="chip" data-prof="${fvEsc(p)}" aria-pressed="${ui.recipeProf === p}">${p === 'all' ? 'All' : fvEsc(p)}</button>`).join('');
      const q = ui.recipeQuery.toLowerCase();
      const ch = fvChar(state);
      const rows = R.recipes.filter((r) => (ui.recipeProf === 'all' || r.prof === ui.recipeProf)
        && (!q || [r.name, r.src, r.why, r.prof].join(' ').toLowerCase().includes(q)));
      $('fv-recipes').innerHTML = rows.length ? rows.map((r) => {
        const got = !!ch.have[r.id];
        return `<tr class="${got ? 'done' : ''}">
          <td><input type="checkbox" class="box" data-have="${fvEsc(r.id)}" ${got ? 'checked' : ''} aria-label="Learned ${fvEsc(r.name)}"></td>
          <td><b class="${fvQ(r.q)}">${fvEsc(r.name)}</b><span class="sub">${fvEsc(r.prof)}${r.skill ? ' · ' + fvEsc(r.skill) : ''}</span></td>
          <td>${fvRich(r.src)}</td><td>${fvRich(r.why)}</td>
          <td class="nowrap">${fvConf(r.conf)} ${goalBtn('recipe', r.id, r.name)}</td></tr>`;
      }).join('') : `<tr><td colspan="5" class="muted">Nothing matches that. Try a profession or a zone.</td></tr>`;
    }

    /* ── collections, fishing, side quests ── */
    function renderCollect() {
      const ch = fvChar(state);
      const kinds = ['all', ...new Set(D.collect.map((c) => c.kind))];
      $('fv-collect-chips').innerHTML = kinds.map((k) => `<button class="chip" data-kind="${fvEsc(k)}" aria-pressed="${ui.collectKind === k}">${k === 'all' ? 'Everything' : fvEsc(k)}</button>`).join('');
      const items = D.collect.filter((c) => ui.collectKind === 'all' || c.kind === ui.collectKind);
      const got = D.collect.filter((c) => ch.have[c.id]).length;
      $('fv-collect-count').textContent = `${got} of ${D.collect.length} collected`;
      $('fv-collect').innerHTML = items.map((c) => {
        const on = !!ch.have[c.id];
        return `<article class="tooltip collect-card${on ? ' got' : ''}">
          <div class="collect-icon"><i class="ph-fill ${fvEsc(c.icon)}"></i></div>
          <div><div class="tt-name ${fvQ(c.q)}">${fvEsc(c.name)}</div><div class="tt-sub">${fvEsc(c.kind)}</div>
          <div class="tt-line" style="font-size:12.5px;margin-top:4px">${fvRich(c.src)}</div>
          ${c.flavor ? `<div class="tt-flavor" style="font-size:12px;margin-top:4px">"${fvEsc(c.flavor)}"</div>` : ''}
          <div class="actions"><button class="collect-toggle${on ? ' on' : ''}" data-have="${fvEsc(c.id)}" aria-pressed="${on}"><i class="ph ${on ? 'ph-check' : 'ph-plus'}"></i>${on ? 'Collected' : 'Mark collected'}</button>${goalBtn('collect', c.id, c.name)}${fvConf(c.conf)}</div></div>
        </article>`;
      }).join('');

      $('fv-fishing').innerHTML = D.fishing.map((f) => `
        <article class="card"><div class="card-icon"><i class="ph ${fvEsc(f.icon)}"></i></div><h3>${fvEsc(f.name)} ${fvConf(f.conf)}</h3><p>${fvRich(f.text)}</p></article>`).join('');

      $('fv-quests').innerHTML = D.quests.map((qst) => {
        const done = !!ch.have[qst.id];
        return `<li class="check-row${done ? ' done' : ''}">
          <input type="checkbox" class="box" data-have="${fvEsc(qst.id)}" ${done ? 'checked' : ''} aria-label="${fvEsc(qst.name)}">
          <div><div class="row-title">${fvEsc(qst.name)} <span class="muted" style="font-size:12px">· ${fvEsc(qst.where)}</span></div>
          <div class="row-note">${fvRich(qst.text)}</div><div class="row-note"><b style="color:#e2d8b8">Reward:</b> <span class="${fvQ(qst.q)}">${fvRich(qst.reward)}</span></div></div>
          <div class="row-meta">${fvConf(qst.conf)}${goalBtn('quest', qst.id, qst.name)}</div></li>`;
      }).join('');
    }

    function renderSources() {
      $('fv-sources').innerHTML = 'Sources: ' + D.sources.map((x) => `<a href="${fvEsc(x.url)}" target="_blank" rel="noopener">${fvEsc(x.label)}</a>`).join(' · ');
    }

    function renderAll() {
      renderPanel(); renderGoals(); renderPath(); renderTracks(); renderLegacy(); renderReps();
      renderGear(); renderPvp(); renderProfessions(); renderCollect(); renderSources();
    }

    /* ── events: one delegated listener, so re-renders never lose handlers ── */
    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.path) { fvTogglePath(state, t.dataset.path); save(); renderPath(); }
      else if (t.dataset.legacy) { fvToggleLegacy(state, t.dataset.legacy); save(); renderLegacy(); renderGoals(); }
      else if (t.dataset.have) { fvToggleHave(state, t.dataset.have); linkLegacy(); save(); rerenderHave(); }
      else if (t.dataset.goalDone) { fvCompleteGoal(state, t.dataset.goalDone); linkLegacy(); save(); renderSections(); renderLegacy(); }
      else if (t.id === 'fv-char-select') { state.active = t.value; ui.bisClass = null; save(); renderAll(); }
    });

    function rerenderHave() { renderTracks(); renderGear(); renderProfessions(); renderCollect(); }
    function renderSections() { renderPath(); renderTracks(); renderLegacy(); renderReps(); renderGear(); renderProfessions(); renderCollect(); }

    document.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (d.goal) {
        // Legacy reward goals carry a points threshold; rep goals a standing.
        const target = d.target == null ? null : d.goal === 'legacypts' ? Number(d.target) : d.target;
        const added = fvToggleGoal(state, d.goal, d.ref, d.title, target);
        save(); renderSections();
        toast(added ? `Added to your goals: ${d.title}` : `Removed from your goals: ${d.title}`);
      } else if (b.classList.contains('collect-toggle') && d.have) {
        fvToggleHave(state, d.have); save(); renderCollect();
      } else if (d.rep) {
        fvSetRep(state, d.rep, d.standing); save(); renderReps();
      } else if (d.repTag) { ui.repTag = d.repTag; renderReps(); }
      else if (d.prof) { ui.recipeProf = d.prof; renderProfessions(); }
      else if (d.kind) { ui.collectKind = d.kind; renderCollect(); }
      else if (d.bisClass) { ui.bisClass = d.bisClass; renderGear(); }
      else if (d.trackSec) { ui.trackSection = d.trackSec; renderTracks(); }
      else if (d.trackAll) {
        fvSetGroup(state, d.trackAll, d.on === '1'); ui.openTracks[d.trackAll] = true;
        linkLegacy(); save(); renderTracks(); renderGear();
      }
      else if (d.goalMove) { fvMoveGoal(state, d.goalMove, Number(d.delta)); save(); }
      else if (d.goalRemove) { fvRemoveGoal(state, d.goalRemove); save(); renderSections(); }
    });

    $('fv-recipe-search').addEventListener('input', (e) => { ui.recipeQuery = e.target.value; renderProfessions(); });

    $('fv-goal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('fv-goal-input');
      if (fvAddCustomGoal(state, input.value)) { input.value = ''; save(); }
    });

    /* character dialog: add or edit */
    const dlg = $('fv-char-dialog');
    let editing = null;
    $('fv-char-class').innerHTML = D.classes.map((c) => `<option value="${c.id}">${fvEsc(c.name)}</option>`).join('');
    $('fv-char-ruleset').innerHTML = FV_RULESETS.map((r) => `<option>${r}</option>`).join('');
    function openChar(id) {
      editing = id;
      const c = id ? state.chars[id] : fvBlankChar('', fvChar(state).cls, 'Normal');
      $('fv-char-dialog-title').textContent = id ? 'Edit character' : 'Add a level 60';
      $('fv-char-input').value = id ? c.name : '';
      $('fv-char-class').value = c.cls;
      $('fv-char-ruleset').value = c.ruleset;
      $('fv-char-delete').hidden = !id || Object.keys(state.chars).length <= 1;
      dlg.showModal();
      $('fv-char-input').focus();
    }
    $('fv-char-add').addEventListener('click', () => openChar(null));
    $('fv-char-edit').addEventListener('click', () => openChar(state.active));
    $('fv-char-cancel').addEventListener('click', () => dlg.close());
    $('fv-char-delete').addEventListener('click', () => {
      const name = state.chars[editing].name;
      if (!confirm(`Remove ${name} and everything tracked for them? Legacy challenges are account-wide and stay.`)) return;
      fvRemoveChar(state, editing); dlg.close(); ui.bisClass = null; save(); renderAll();
    });
    $('fv-char-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('fv-char-input').value.trim() || 'Adventurer';
      const cls = $('fv-char-class').value, rs = $('fv-char-ruleset').value;
      if (editing) { Object.assign(state.chars[editing], { name: name.slice(0, 64), cls, ruleset: rs }); fvTouch(state, editing); }
      else fvAddChar(state, name, cls, rs);
      ui.bisClass = null; dlg.close(); save(); renderAll();
    });

    /* backup dialog */
    const bdlg = $('fv-backup-dialog');
    $('fv-backup-open').addEventListener('click', () => { $('fv-backup-text').value = fvExport(state); bdlg.showModal(); });
    $('fv-backup-close').addEventListener('click', () => bdlg.close());
    $('fv-backup-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('fv-backup-text').value); toast('Backup copied.'); }
      catch (_) { $('fv-backup-text').select(); toast('Select all and copy it by hand.'); }
    });
    $('fv-backup-restore').addEventListener('click', () => {
      try {
        const next = fvImport($('fv-backup-text').value);
        if (!confirm('Replace everything on this page with the backup?')) return;
        state = next; ui.bisClass = null; fvSave(localStorage, state); bdlg.close(); renderAll(); toast('Backup restored.');
      } catch (err) { toast(err.message); }
    });

    /* mobile nav and the section the reader is in */
    $('fv-nav-toggle').addEventListener('click', () => {
      const nav = $('fv-nav');
      const open = nav.classList.toggle('open');
      $('fv-nav-toggle').setAttribute('aria-expanded', String(open));
    });
    $('fv-nav').addEventListener('click', (e) => { if (e.target.closest('a')) $('fv-nav').classList.remove('open'); });
    if ('IntersectionObserver' in window) {
      const links = new Map([...document.querySelectorAll('#fv-nav a[href^="#"]')].map((a) => [a.getAttribute('href').slice(1), a]));
      const io = new IntersectionObserver((entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          links.forEach((a) => a.removeAttribute('aria-current'));
          const a = links.get(en.target.id);
          if (a) a.setAttribute('aria-current', 'true');
        }
      }, { rootMargin: '-40% 0px -55% 0px' });
      links.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
    }

    /* another tab, or the Agenda's sync pulling a newer copy, changed the plan */
    window.addEventListener('storage', (e) => {
      if (e.key === FV_KEY) { state = fvLoad(localStorage); renderAll(); }
    });

    // The sync module (js/forever-sync.js) works on the same state object.
    // It reads it through get(), replaces it through set() after a merge, and
    // calls apply() when a Battle.net refresh has changed it in place.
    window.FV_PAGE = {
      get: () => state,
      set: (next) => { state = fvNormalize(next); fvSave(localStorage, state); ui.bisClass = null; renderAll(); },
      apply: () => { fvSave(localStorage, state); renderAll(); },
      toast,
      classOf,
    };

    $('fv-updated').textContent = D.updated;
    renderAll();
  })();
}
