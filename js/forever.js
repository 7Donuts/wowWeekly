/* ═══════════════════════════════════════════════════════════════════════════
   WOW: FOREVER · THE LEVEL 60 COMPANION
   Rendering and state for forever.html. The catalogue (what there is to do)
   is js/data-forever.js; this file is what the member has done about it.

   State is one localStorage key, `wow_mn_forever`. The prefix is the point:
   js/sync.js carries every `wow_mn_` key it does not explicitly exclude, so a
   member signed in on the Agenda gets this plan on their other devices the
   next time they open it, with no new endpoint and nothing for the worker to
   know about. This page does not load sync.js itself, because sync.js
   decides which weekly keys the D1 store owns through state.js, and pushing
   from a page that has not asked the server that question would hand the
   blob a second opinion on values the worker now owns.

   Legacy challenges are account-wide, like the game's Legacy Points. Every
   other tick belongs to one character, because a level 60 Warrior and a
   level 60 Mage have different reputations, recipes and gear.

   The top half of the file is pure functions over a state object, so
   tests/forever.test.js can run them without a DOM. The bottom half renders,
   and only runs when the page is actually there.
═══════════════════════════════════════════════════════════════════════════ */

const FV_KEY = 'wow_mn_forever';
const FV_VERSION = 1;
const FV_STANDINGS = ['Hated', 'Hostile', 'Unfriendly', 'Neutral', 'Friendly', 'Honored', 'Revered', 'Exalted'];
// The five a level 60 actually moves between; the bar still understands all eight.
const FV_STANDING_STEPS = ['Neutral', 'Friendly', 'Honored', 'Revered', 'Exalted'];
const FV_RULESETS = ['Normal', 'PvP', 'PvE', 'Roleplaying', 'RP-PvP', 'Hardcore'];

/* ── STATE: pure ──────────────────────────────────────────────────────────── */

function fvNewId(prefix) {
  return (prefix || 'c') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function fvBlankChar(name, cls, ruleset) {
  return {
    name: String(name || 'Adventurer').slice(0, 24),
    cls: cls || 'warrior',
    ruleset: FV_RULESETS.includes(ruleset) ? ruleset : 'Normal',
    done: {},    // path step id -> true
    reps: {},    // faction id -> standing name
    have: {},    // bis / recipe / collectible / quest id -> true
    goals: [],   // { id, title, kind, ref, target, done }
  };
}

function fvBlankState() {
  const id = fvNewId('c');
  return { v: FV_VERSION, active: id, chars: { [id]: fvBlankChar() }, legacy: {} };
}

/* Anything that is not the shape this file writes is repaired rather than
   thrown away: a member's plan is worth more than strictness, and the blob
   can arrive from another device running an older copy of this page. */
function fvNormalize(raw) {
  if (!raw || typeof raw !== 'object' || !raw.chars || typeof raw.chars !== 'object') return fvBlankState();
  const out = { v: FV_VERSION, active: raw.active, chars: {}, legacy: {} };
  for (const [id, c] of Object.entries(raw.chars)) {
    if (!c || typeof c !== 'object') continue;
    const ch = fvBlankChar(c.name, c.cls, c.ruleset);
    for (const k of ['done', 'have', 'reps']) {
      if (c[k] && typeof c[k] === 'object' && !Array.isArray(c[k])) ch[k] = { ...c[k] };
    }
    for (const [rep, standing] of Object.entries(ch.reps)) {
      if (!FV_STANDINGS.includes(standing)) delete ch.reps[rep];
    }
    if (Array.isArray(c.goals)) {
      ch.goals = c.goals
        .filter((g) => g && typeof g.title === 'string' && g.title.trim())
        .map((g) => ({
          id: String(g.id || fvNewId('g')),
          title: g.title.slice(0, 140),
          kind: String(g.kind || 'custom'),
          ref: g.ref ? String(g.ref) : null,
          target: FV_STANDINGS.includes(g.target) ? g.target : null,
          done: !!g.done,
        }));
    }
    out.chars[id] = ch;
  }
  if (!Object.keys(out.chars).length) return fvBlankState();
  if (!out.chars[out.active]) out.active = Object.keys(out.chars)[0];
  if (raw.legacy && typeof raw.legacy === 'object' && !Array.isArray(raw.legacy)) {
    for (const [k, v] of Object.entries(raw.legacy)) if (v) out.legacy[k] = true;
  }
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
  return !!ch.done[stepId];
}

function fvToggleHave(state, itemId) {
  const ch = fvChar(state);
  if (ch.have[itemId]) delete ch.have[itemId]; else ch.have[itemId] = true;
  return !!ch.have[itemId];
}

function fvSetRep(state, repId, standing) {
  if (!FV_STANDINGS.includes(standing)) return;
  const ch = fvChar(state);
  if (standing === 'Neutral') delete ch.reps[repId]; else ch.reps[repId] = standing;
}

function fvToggleLegacy(state, challengeId) {
  if (state.legacy[challengeId]) delete state.legacy[challengeId]; else state.legacy[challengeId] = true;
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

/* Goals. A goal that points at something on the page has no done flag of its
   own: it reads the thing it points at, so ticking the recipe in the table
   and ticking the goal are the same act and cannot disagree. */
function fvGoalDone(ch, goal) {
  if (!goal.ref) return !!goal.done;
  if (goal.kind === 'rep') return fvRepReached(ch, goal.ref, goal.target);
  if (goal.kind === 'path') return !!ch.done[goal.ref];
  return !!ch.have[goal.ref];
}

function fvHasGoal(ch, kind, ref) {
  return ch.goals.some((g) => g.ref === ref && g.kind === kind);
}

function fvToggleGoal(state, kind, ref, title, target) {
  const ch = fvChar(state);
  const at = ch.goals.findIndex((g) => g.ref === ref && g.kind === kind);
  if (at >= 0) { ch.goals.splice(at, 1); return false; }
  ch.goals.push({ id: fvNewId('g'), title: String(title).slice(0, 140), kind, ref, target: target || null, done: false });
  return true;
}

function fvAddCustomGoal(state, title) {
  const t = String(title || '').trim().slice(0, 140);
  if (!t) return null;
  const g = { id: fvNewId('g'), title: t, kind: 'custom', ref: null, target: null, done: false };
  fvChar(state).goals.push(g);
  return g;
}

/* Ticking a goal ticks what it points at. For a reputation that means
   setting the standing to the target, which is what "done" means for it. */
function fvCompleteGoal(state, goalId) {
  const ch = fvChar(state);
  const g = ch.goals.find((x) => x.id === goalId);
  if (!g) return;
  const was = fvGoalDone(ch, g);
  if (!g.ref) { g.done = !g.done; return; }
  if (g.kind === 'rep') {
    if (was) fvSetRep(state, g.ref, FV_STANDINGS[fvStandingIndex(g.target || 'Exalted') - 1]);
    else fvSetRep(state, g.ref, g.target || 'Exalted');
  } else if (g.kind === 'path') {
    fvTogglePath(state, g.ref);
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
}

function fvRemoveGoal(state, goalId) {
  const ch = fvChar(state);
  ch.goals = ch.goals.filter((g) => g.id !== goalId);
}

function fvAddChar(state, name, cls, ruleset) {
  const id = fvNewId('c');
  state.chars[id] = fvBlankChar(name, cls, ruleset);
  state.active = id;
  return id;
}

function fvRemoveChar(state, id) {
  if (Object.keys(state.chars).length <= 1) return false;
  delete state.chars[id];
  if (state.active === id) state.active = Object.keys(state.chars)[0];
  return true;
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

/* Progress the hero panel shows. Counted against the catalogue so stale ids
   in an old blob do not count. */
function fvSummary(state, data) {
  const ch = fvChar(state);
  const steps = data.path.flatMap((p) => p.steps);
  const pathDone = steps.filter((s) => ch.done[s.id]).length;
  const repsExalted = data.reps.filter((r) => ch.reps[r.id] === 'Exalted').length;
  const repsTracked = data.reps.filter((r) => ch.reps[r.id] && ch.reps[r.id] !== 'Neutral').length;
  const goalsOpen = ch.goals.filter((g) => !fvGoalDone(ch, g)).length;
  return {
    pathDone, pathTotal: steps.length,
    legacy: fvLegacyPoints(state, data.legacy), legacyCap: data.legacy.cap,
    repsExalted, repsTracked, repsTotal: data.reps.length,
    goalsOpen, goalsTotal: ch.goals.length,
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
    const ui = { repTag: 'all', recipeProf: 'all', recipeQuery: '', collectKind: 'all', bisClass: null, openPhases: {} };

    const $ = (id) => document.getElementById(id);
    const save = () => { fvSave(localStorage, state); renderPanel(); renderGoals(); };

    function toast(msg) {
      const t = $('fv-toast');
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(toast._t);
      toast._t = setTimeout(() => t.classList.remove('show'), 2200);
    }

    function classOf(id) { return D.classes.find((c) => c.id === id) || D.classes[0]; }

    function goalBtn(kind, ref, title, target) {
      const on = fvHasGoal(fvChar(state), kind, ref);
      return `<button class="goal-btn${on ? ' on' : ''}" data-goal="${fvEsc(kind)}" data-ref="${fvEsc(ref)}" data-title="${fvEsc(title)}"${target ? ` data-target="${fvEsc(target)}"` : ''} aria-pressed="${on}" title="${on ? 'Remove from' : 'Add to'} your goals"><i class="ph ${on ? 'ph-check' : 'ph-target'}"></i>${on ? 'Goal set' : 'Goal'}</button>`;
    }

    /* ── hero panel ── */
    function renderPanel() {
      const ch = fvChar(state);
      const cls = classOf(ch.cls);
      const s = fvSummary(state, D);
      $('fv-char-name').textContent = ch.name;
      $('fv-char-name').style.color = cls.color;
      $('fv-char-sub').textContent = `Level 60 ${cls.name} · ${ch.ruleset} ruleset`;
      $('fv-char-select').innerHTML = Object.entries(state.chars)
        .map(([id, c]) => `<option value="${fvEsc(id)}"${id === state.active ? ' selected' : ''}>${fvEsc(c.name)} (${fvEsc(classOf(c.cls).name)})</option>`).join('');
      const art = $('fv-char-art');
      if (art) { art.src = `img/forever/renders/${cls.render || 'human-warrior'}.webp`; art.alt = `${cls.name} render`; }
      const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
      const item = (icon, value, of, label, done, total, extra) => `
        <div class="census-item${extra || ''}"><img class="census-icon" src="img/forever/icons/${icon}.jpg" alt="" width="40" height="40">
          <div class="census-text"><span class="census-number">${value}<small>${of}</small></span><span class="census-label">${label}</span>
          <div class="meter"><i style="width:${pct(done, total)}%"></i></div></div></div>`;
      $('fv-stats').innerHTML =
        item('inv_misc_map_01', s.pathDone, ` / ${s.pathTotal}`, 'Path steps', s.pathDone, s.pathTotal) +
        item('spell_holy_holybolt', s.legacy, ` / ${s.legacyCap}`, 'Legacy points', s.legacy, s.legacyCap, ' legacy') +
        item('inv_misc_book_09', s.repsExalted, ' exalted', `${s.repsTracked} reps underway`, s.repsExalted, s.repsTotal) +
        item('inv_scroll_03', s.goalsOpen, ' open', `${s.goalsTotal} goals set`, s.goalsTotal - s.goalsOpen, s.goalsTotal);
    }

    /* ── goals board ── */
    function goalKindLabel(kind) {
      return { path: 'The path', rep: 'Reputation', bis: 'Gear', recipe: 'Recipe', collect: 'Collection', quest: 'Side quest', custom: 'Your own' }[kind] || kind;
    }

    function renderGoals() {
      const ch = fvChar(state);
      const list = $('fv-goals');
      if (!ch.goals.length) {
        list.innerHTML = `<li class="goal-empty">No goals yet. Press <b>Goal</b> on anything below (a reputation, a recipe, a pet, a BiS piece) or write your own.</li>`;
        return;
      }
      list.innerHTML = ch.goals.map((g, i) => {
        const done = fvGoalDone(ch, g);
        const extra = g.kind === 'rep' ? ` (${fvEsc(g.target || 'Exalted')})` : '';
        return `<li class="goal-item${done ? ' done' : ''}">
          <input type="checkbox" class="box" data-goal-done="${fvEsc(g.id)}" ${done ? 'checked' : ''} aria-label="Done: ${fvEsc(g.title)}">
          <div><div class="g-kind">${fvEsc(goalKindLabel(g.kind))}</div><div class="g-title">${fvEsc(g.title)}${extra}</div></div>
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
          </div>`).join('')}</div>`;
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
              return `<td><input type="checkbox" class="box spectral" data-legacy="${fvEsc(id)}" ${done ? 'checked' : ''} aria-label="${fvEsc(c ? c.title : id)}"></td>`;
            }).join('')}</tr>`).join('')}</tbody></table></div></div>`;
        }
        return `<div class="card legacy-cat">${head}
          <ul class="checklist">${cat.challenges.map((c) => {
            const done = !!state.legacy[c.id];
            return `<li class="check-row${done ? ' done' : ''}">
              <input type="checkbox" class="box spectral" data-legacy="${fvEsc(c.id)}" ${done ? 'checked' : ''} aria-label="${fvEsc(c.title)}">
              <div><div class="row-title">${fvRich(c.title)}</div>${c.note ? `<div class="row-note">${fvRich(c.note)}</div>` : ''}</div>
              <div class="row-meta"><span class="tag">${c.pts || 1} pt${(c.pts || 1) > 1 ? 's' : ''}</span></div></li>`;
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
              <ul>${r.rewards.map((w) => `<li><b>${fvEsc(w.at)}:</b> ${fvRich(w.text)}</li>`).join('')}</ul>
              ${r.cost ? `<p style="margin:0"><b>Investment:</b> ${fvRich(r.cost)}</p>` : ''}
            </details>
          </div>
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
          const id = `bis_${ui.bisClass}_${s.slot}_${s.item}`.toLowerCase().replace(/[^a-z0-9]+/g, '_');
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
          <div class="row-meta">${s.cost ? `<span class="gold-amt">${fvEsc(s.cost)}</span>` : ''}</div></li>`;
      }).join('');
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
      renderPanel(); renderGoals(); renderPath(); renderLegacy(); renderReps();
      renderGear(); renderPvp(); renderProfessions(); renderCollect(); renderSources();
    }

    /* ── events: one delegated listener, so re-renders never lose handlers ── */
    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.path) { fvTogglePath(state, t.dataset.path); save(); renderPath(); }
      else if (t.dataset.legacy) { fvToggleLegacy(state, t.dataset.legacy); save(); renderLegacy(); }
      else if (t.dataset.have) { fvToggleHave(state, t.dataset.have); save(); rerenderHave(); }
      else if (t.dataset.goalDone) { fvCompleteGoal(state, t.dataset.goalDone); save(); renderSections(); }
      else if (t.id === 'fv-char-select') { state.active = t.value; ui.bisClass = null; save(); renderAll(); }
    });

    function rerenderHave() { renderGear(); renderProfessions(); renderCollect(); }
    function renderSections() { renderPath(); renderReps(); renderGear(); renderProfessions(); renderCollect(); }

    document.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (d.goal) {
        const added = fvToggleGoal(state, d.goal, d.ref, d.title, d.target);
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
      if (editing) Object.assign(state.chars[editing], { name: name.slice(0, 24), cls, ruleset: rs });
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

    $('fv-updated').textContent = D.updated;
    renderAll();
  })();
}
