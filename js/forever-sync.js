/* ═══════════════════════════════════════════════════════════════════════════
   WOW: FOREVER · SIGN-IN, SYNC, BATTLE.NET AND THE OTHER SITES
   The Forever page on its own feet: its own Battle.net sign-in (the same
   account as the retail Agenda, but it does not need the retail page open),
   its own store on the server (/api/forever/state), and its own reads from
   Blizzard's Forever API.

   Sync is pull, merge, push. The server keeps a revision number; a save names
   the revision it started from, and if another device saved in between the
   server answers 409 with its copy, which is merged (fvMerge, per character,
   newest wins) and saved again. Nothing is ever overwritten wholesale.

   Battle.net reads only add: fvApplyArmory ticks what the game confirms and
   never unticks what the member set by hand.

   Cross-links: for the character on screen, its Campfire profile and journey
   if Campfire has one (asked through /api/forever/links, which caches), or
   an invitation to add it; and Tabard, for the guild side.
═══════════════════════════════════════════════════════════════════════════ */

(function foreverSync() {
  'use strict';
  if (typeof document === 'undefined' || !document.getElementById('fv-app')) return;

  const META_KEY = 'wow_mn_forever_sync';      // this device's sync bookkeeping
  const PUSH_DELAY_MS = 1500;                  // ticks come in bursts; save once
  const PULL_AFTER_MS = 60 * 1000;             // on returning to the tab
  const CAMPFIRE = 'https://campfire.7donuts.dev';
  const TABARD = 'https://tabard.7donuts.dev';

  const $ = (id) => document.getElementById(id);
  const page = () => window.FV_PAGE;
  let user = null;
  let meta = loadMeta();
  let timer = null;
  let pushing = false;
  let again = false;
  let lastPull = 0;
  const linkCache = new Map();

  function loadMeta() {
    try { return JSON.parse(localStorage.getItem(META_KEY) || 'null') || {}; } catch (_) { return {}; }
  }
  function saveMeta() { localStorage.setItem(META_KEY, JSON.stringify(meta)); }

  async function api(path, opts) {
    const init = { credentials: 'same-origin', headers: { Accept: 'application/json' }, ...(opts || {}) };
    if (init.body) init.headers['Content-Type'] = 'application/json';
    try {
      const r = await fetch(path, init);
      let body = null;
      try { body = await r.json(); } catch (_) { /* a text error */ }
      return { status: r.status, body };
    } catch (_) {
      return { status: 0, body: null };
    }
  }

  /* ── the account strip ── */
  function say(html, err) {
    const el = $('fv-account-state');
    el.innerHTML = html;
    el.classList.toggle('err', !!err);
  }

  function renderAccount(status) {
    const on = !!user;
    $('fv-signin').hidden = on;
    $('fv-signout').hidden = !on;
    $('fv-import').hidden = !on;
    $('fv-refresh').hidden = !on;
    if (!on) {
      say('Saved in this browser. Sign in with Battle.net to sync it to your other devices and fill it in from your Forever characters.');
      return;
    }
    const who = `<b>${fvEsc(user.battletag || 'your account')}</b>`;
    const when = meta.savedAt ? ` Last saved ${new Date(meta.savedAt).toLocaleString()}.` : '';
    if (status === 'saving') say(`Signed in as ${who}. Saving…`);
    else if (status === 'offline') say(`Signed in as ${who}. The server could not be reached; your changes are safe in this browser and will be saved next time.`, true);
    else if (status === 'off') say(`Signed in as ${who}. Sync is not set up on this server, so the plan stays in this browser.`, true);
    else say(`Signed in as ${who}. Your plan syncs to every device you sign in on.${when}`);
  }

  /* ── sync ── */
  async function pull() {
    lastPull = Date.now();
    const r = await api('/api/forever/state');
    if (r.status === 401) { user = null; renderAccount(); return; }
    if (r.status !== 200 || !r.body) { renderAccount('offline'); return; }
    if (r.body.unavailable) { renderAccount('off'); return; }
    const { rev, doc, seeded } = r.body;
    const local = page().get();
    if (!doc) {
      meta.rev = rev;
      saveMeta();
      schedule(0);
      return;
    }
    // A different account last used this browser: its plan is not this
    // member's to upload. Start from the server's copy and keep the local
    // one only as a backup the member can restore.
    const sameAccount = !meta.sub || meta.sub === user.sub;
    const merged = sameAccount ? fvMerge(local, doc) : fvNormalize(doc);
    if (!sameAccount) localStorage.setItem(FV_KEY + '_previous', JSON.stringify(local));
    meta.sub = user.sub;
    meta.rev = rev;
    meta.savedAt = r.body.savedAt || meta.savedAt || null;
    saveMeta();
    if (!fvSameData(merged, local)) page().set(merged);
    if (seeded || !fvSameData(merged, doc)) schedule(0);
    renderAccount();
  }

  function schedule(delay) {
    if (!user) return;
    clearTimeout(timer);
    timer = setTimeout(push, delay == null ? PUSH_DELAY_MS : delay);
  }

  async function push() {
    if (!user) return;
    if (pushing) { again = true; return; }
    pushing = true;
    renderAccount('saving');
    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        const doc = page().get();
        const r = await api('/api/forever/state', {
          method: 'PUT',
          body: JSON.stringify({ doc, baseRev: typeof meta.rev === 'number' ? meta.rev : 0, digest: fvDigest(doc) }),
        });
        if (r.status === 200) {
          meta.rev = r.body.rev; meta.savedAt = r.body.savedAt; meta.sub = user.sub; saveMeta();
          renderAccount();
          return;
        }
        if (r.status === 409 && r.body) {
          // Another device saved first. Fold its copy in and try again.
          const merged = r.body.doc ? fvMerge(page().get(), r.body.doc) : page().get();
          meta.rev = r.body.rev; saveMeta();
          if (!fvSameData(merged, page().get())) page().set(merged);
          continue;
        }
        if (r.status === 401) { user = null; renderAccount(); return; }
        if (r.status === 503) { renderAccount('off'); return; }
        renderAccount('offline');
        return;
      }
      renderAccount('offline');
    } finally {
      pushing = false;
      if (again) { again = false; schedule(); }
    }
  }

  document.addEventListener('fv:changed', () => schedule());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && user && Date.now() - lastPull > PULL_AFTER_MS) pull();
    // Leaving with a save still waiting: send it now, and let it finish
    // after the page has gone.
    if (document.visibilityState === 'hidden' && timer && user) {
      clearTimeout(timer); timer = null;
      const doc = page().get();
      fetch('/api/forever/state', {
        method: 'PUT', keepalive: true, credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doc, baseRev: typeof meta.rev === 'number' ? meta.rev : 0, digest: fvDigest(doc) }),
      }).catch(() => {});
    }
  });

  /* ── Battle.net: import characters ── */
  const idlg = $('fv-import-dialog');

  function linkedName(ch) { return String((ch.bnet && ch.bnet.name) || ch.name).trim().toLowerCase(); }

  $('fv-import').addEventListener('click', async () => {
    const btn = $('fv-import');
    btn.disabled = true;
    const r = await api('/api/forever/characters');
    btn.disabled = false;
    if (r.status === 401) { page().toast('Sign in again to read your characters.'); user = null; renderAccount(); return; }
    if (r.status !== 200 || !r.body) { page().toast((r.body && r.body.error) || 'Battle.net did not answer. Try again in a minute.'); return; }
    const have = new Set(Object.values(page().get().chars).map(linkedName));
    const list = r.body.characters || [];
    $('fv-import-list').innerHTML = list.length ? list.map((c, i) => {
      const already = have.has(c.name.toLowerCase());
      const cls = page().classOf(c.cls);
      return `<label class="import-row"><input type="checkbox" class="box" data-import="${i}" ${already ? 'disabled' : (c.level >= 60 ? 'checked' : '')}>
        <span><b style="color:${cls.color}">${fvEsc(c.name)}</b><small>Level ${fvEsc(c.level || '?')} ${fvEsc(c.race || '')} ${fvEsc(c.className || '')}${c.ruleset ? ' · ' + fvEsc(c.ruleset) : ''}</small></span>
        <span class="muted">${already ? 'Already here' : ''}</span></label>`;
    }).join('') : '<p class="muted">Battle.net lists no Forever characters on this account yet. A character shows up from level 10, after it has logged out once.</p>';
    idlg._list = list;
    idlg.showModal();
  });
  $('fv-import-cancel').addEventListener('click', () => idlg.close());

  $('fv-import-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const picks = [...idlg.querySelectorAll('[data-import]:checked')].map((b) => idlg._list[Number(b.dataset.import)]);
    idlg.close();
    if (!picks.length) return;
    const state = page().get();
    // A fresh page has one placeholder character with nothing on it; the
    // first import takes its place rather than sitting beside it.
    const blankIds = Object.keys(state.chars).filter((id) => fvIsBlankChar(state.chars[id]));
    let added = 0;
    let filled = 0;
    for (const c of picks) {
      const id = fvAddChar(state, c.name, c.cls || 'warrior', c.ruleset || 'Normal');
      state.chars[id].bnet = fvCleanBnet({ name: c.name, level: c.level, race: c.race, faction: c.faction, readAt: Date.now() });
      added++;
      page().toast(`Reading ${c.name} from Battle.net…`);
      const r = await api('/api/forever/armory?name=' + encodeURIComponent(c.name));
      if (r.status === 200 && r.body) { fvApplyArmory(state, id, r.body, FOREVER); filled++; }
    }
    for (const id of blankIds) if (Object.keys(state.chars).length > 1) fvRemoveChar(state, id);
    state.active = Object.keys(state.chars).find((id) => linkedName(state.chars[id]) === picks[0].name.toLowerCase()) || state.active;
    page().apply();
    document.dispatchEvent(new CustomEvent('fv:changed'));
    renderLinks();
    page().toast(`Added ${added} character${added === 1 ? '' : 's'}${filled < added ? `; ${added - filled} could not be read yet` : ', filled in from Battle.net'}.`);
  });

  /* ── Battle.net: refresh the character on screen ── */
  $('fv-refresh').addEventListener('click', async () => {
    const state = page().get();
    const id = state.active;
    const ch = state.chars[id];
    const name = (ch.bnet && ch.bnet.name) || ch.name;
    const btn = $('fv-refresh');
    btn.disabled = true;
    const r = await api('/api/forever/armory?name=' + encodeURIComponent(name));
    btn.disabled = false;
    if (r.status === 401) { user = null; renderAccount(); page().toast('Sign in again first.'); return; }
    if (r.status !== 200 || !r.body) {
      page().toast((r.body && r.body.error) || `Battle.net has nothing for "${name}". Forever names are first name and surname.`);
      return;
    }
    const changes = fvApplyArmory(state, id, r.body, FOREVER);
    page().apply();
    document.dispatchEvent(new CustomEvent('fv:changed'));
    renderLinks();
    const missing = Object.entries(r.body.parts || {}).filter(([, v]) => v !== 200 && v !== 404).map(([k]) => k);
    const head = changes.length ? `${changes.length} update${changes.length === 1 ? '' : 's'} from Battle.net: ${changes.slice(0, 4).join(', ')}${changes.length > 4 ? '…' : ''}` : 'Up to date with Battle.net.';
    page().toast(missing.length ? `${head} (Blizzard did not answer for: ${missing.join(', ')})` : head);
  });

  /* ── the other sites ── */
  async function renderLinks() {
    const box = $('fv-links');
    if (!box || !page()) return;
    const ch = page().get().chars[page().get().active];
    const name = ((ch.bnet && ch.bnet.name) || ch.name || '').trim();
    const guild = ch.bnet && ch.bnet.guild;
    const tabard = `<a class="xlink" href="${TABARD}/communities" target="_blank" rel="noopener" title="Tabard: guild communities, raid sign-ups and crafting orders"><i class="ph ph-shield-chevron"></i>${guild ? `Tabard for &lt;${fvEsc(guild)}&gt;` : 'Find a guild on Tabard'}</a>`;
    if (!user || !name || name === 'Adventurer') {
      box.innerHTML = `<a class="xlink" href="${CAMPFIRE}" target="_blank" rel="noopener"><i class="ph ph-campfire"></i>Campfire</a>${tabard}`;
      return;
    }
    const key = name.toLowerCase();
    let links = linkCache.get(key);
    if (!links) {
      const r = await api('/api/forever/links?name=' + encodeURIComponent(name));
      links = r.status === 200 && r.body ? r.body : { campfire: [], campfireStatus: 0 };
      if (r.status === 200) linkCache.set(key, links);
    }
    // The character may have changed while Campfire was asked.
    const now = page().get().chars[page().get().active];
    if (((now.bnet && now.bnet.name) || now.name || '').trim().toLowerCase() !== key) return;
    let camp;
    if (links.campfire && links.campfire.length) {
      camp = links.campfire.map((m) => `<a class="xlink" href="${fvEsc(m.url)}" target="_blank" rel="noopener" title="${fvEsc(m.name)} on Campfire"><i class="ph ph-campfire"></i>Campfire profile${links.campfire.length > 1 ? ` (${fvEsc(m.className || m.kind)})` : ''}</a>${m.journeyUrl ? `<a class="xlink" href="${fvEsc(m.journeyUrl)}" target="_blank" rel="noopener"><i class="ph ph-path"></i>Journey</a>` : ''}`).join('');
    } else if (links.campfireStatus === 200) {
      camp = `<a class="xlink suggest" href="${fvEsc(links.addUrl || CAMPFIRE + '/account')}" target="_blank" rel="noopener"><i class="ph ph-plus"></i>Add ${fvEsc(name)} to Campfire</a>
        <span class="xlink-note">Campfire keeps the story this page does not: time played, milestones and a shareable journey. ${fvEsc(name)} is not on it yet.</span>`;
    } else {
      camp = `<a class="xlink" href="${CAMPFIRE}" target="_blank" rel="noopener"><i class="ph ph-campfire"></i>Campfire</a>`;
    }
    box.innerHTML = camp + tabard;
  }

  document.addEventListener('change', (e) => { if (e.target && e.target.id === 'fv-char-select') renderLinks(); });
  document.addEventListener('fv:changed', () => renderLinks());

  /* ── start ── */
  (async function boot() {
    renderAccount();
    const r = await api('/api/user');
    user = r.status === 200 && r.body ? r.body.user : null;
    renderAccount();
    renderLinks();
    if (user) await pull();
    renderLinks();
  })();
})();
