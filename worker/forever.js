/* ═══════════════════════════════════════════════════════════════════════════
   THE FOREVER COMPANION'S SERVER SIDE
   Everything /forever needs to stand on its own, without the retail page:

     GET  /api/forever/state        the member's plan, with a revision
     PUT  /api/forever/state        save it, refused (409) if another device
                                    saved first, with what that device saved
     GET  /api/forever/characters   the account's Forever characters
     GET  /api/forever/armory       one character, read for auto-fill:
                                    render, reputations, raid and dungeon
                                    kills, professions, gear, PvP, collections
     GET  /api/forever/links        that character on Campfire, if it is there

   The plan is its own KV document (`forever:<sub>`), not a key in the retail
   blob. The retail blob is written whole by whichever tab pushes last, so a
   second page writing into it would be a second writer for one document.
   A plan saved before this existed lived in that blob as `wow_mn_forever`;
   the first read here seeds from it, once.

   Blizzard has not documented Forever's API. What is here follows Tabard's
   probes (tabard/src/blizzard/foreverSurface.ts): the account profile answers
   under profile-forever-<region>; a Forever character has a first name and a
   surname and no realm in its path, written lowercased and hyphenated
   ("erlyn-farthing"). Every part of the armory read fails on its own, so an
   endpoint Blizzard has not opened yet costs that part, not the import.

   Parsers are pure and exported for tests/foreverapi.test.js. Handlers take
   their session and tokens from _worker.js, which owns authentication.
═══════════════════════════════════════════════════════════════════════════ */

export const FOREVER_STATE_MAX_BYTES = 256 * 1024;
const ARMORY_CACHE_SECONDS = 10 * 60;
const LINKS_CACHE_SECONDS = 6 * 60 * 60;
const CAMPFIRE_ORIGIN = 'https://campfire.7donuts.dev';
const FETCH_TIMEOUT_MS = 10_000;

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' };
const json = (body, status = 200) => Response.json(body, { status, headers: NO_STORE });

/* ── small readers ─────────────────────────────────────────────────────────── */

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
function str(v, max = 120) {
  if (v && typeof v === 'object') v = v.en_US ?? v.name;
  return typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null;
}
const list = (v) => (Array.isArray(v) ? v : []);

/* A Forever character's name, "First Surname", as the account profile gives it. */
export function foreverName(ch) {
  const first = str(ch?.name, 40) || '';
  const last = str(ch?.surname, 40) || '';
  return [first, last].filter(Boolean).join(' ').slice(0, 64) || null;
}

/* Where a Forever character's endpoints live: its name, lowercased and
   hyphenated, with no realm. Anything but letters (any script), spaces,
   apostrophes and hyphens is refused rather than sent to Blizzard. */
export function armorySlug(name) {
  const s = String(name || '').trim();
  if (!s || s.length > 64 || !/^[\p{L}' -]+$/u.test(s)) return null;
  return s.toLowerCase().split(/\s+/).join('-');
}

/* A Forever realm's name ends in its ruleset ("CAMWOW US2 Realm 7 PvE"), the
   same rule Campfire keeps (campfire migration 2385d8a). RP-PvP is checked
   before PvP, which it ends in. */
export function rulesetOfRealm(realmName) {
  const n = String(realmName || '').trim();
  if (!n) return null;
  if (/hardcore$/i.test(n)) return 'Hardcore';
  if (/(rp|role ?play(ing)?)[- ]?pvp$/i.test(n)) return 'RP-PvP';
  if (/pvp$/i.test(n)) return 'PvP';
  if (/pve$/i.test(n)) return 'PvE';
  if (/(rp|role ?play(ing)?)$/i.test(n)) return 'Roleplaying';
  if (/normal$/i.test(n)) return 'Normal';
  return null;
}

/* Forever profiles name the ruleset outright ({ ruleset: { name: "Roleplay PvP" } })
   instead of a realm. Read that first and fall back to the realm-name rule. */
function rulesetOf(ch) {
  return rulesetOfRealm(str(ch?.ruleset?.name ?? ch?.ruleset, 40)) || rulesetOfRealm(str(ch?.realm?.name, 80));
}

const CLASS_IDS = { warrior: 'warrior', paladin: 'paladin', hunter: 'hunter', rogue: 'rogue', priest: 'priest', shaman: 'shaman', mage: 'mage', warlock: 'warlock', druid: 'druid' };
export function classIdOf(name) {
  return CLASS_IDS[String(name || '').trim().toLowerCase()] || null;
}

/* ── parsers ───────────────────────────────────────────────────────────────── */

export function parseAccount(raw) {
  const out = [];
  for (const account of list(raw?.wow_accounts)) {
    for (const ch of list(account?.characters)) {
      const name = foreverName(ch);
      if (!name || !armorySlug(name)) continue;
      const realmName = str(ch?.realm?.name, 80);
      out.push({
        id: num(ch?.id),
        name,
        level: num(ch?.level),
        cls: classIdOf(str(ch?.playable_class?.name)),
        className: str(ch?.playable_class?.name, 30),
        race: str(ch?.playable_race?.name, 30),
        faction: str(ch?.faction?.name ?? ch?.faction?.type, 20),
        realm: realmName,
        ruleset: rulesetOf(ch),
      });
    }
  }
  return out.sort((a, b) => (b.level || 0) - (a.level || 0) || a.name.localeCompare(b.name)).slice(0, 200);
}

export function parseSummary(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    name: foreverName(raw),
    level: num(raw.level),
    cls: classIdOf(str(raw.character_class?.name)),
    className: str(raw.character_class?.name, 30),
    race: str(raw.race?.name, 30),
    gender: str(raw.gender?.name ?? raw.gender?.type, 20),
    faction: str(raw.faction?.name ?? raw.faction?.type, 20),
    guild: str(raw.guild?.name, 60),
    realm: str(raw.realm?.name, 80),
    ruleset: rulesetOf(raw),
    title: str(raw.active_title?.display_string ?? raw.active_title?.name, 80),
    itemLevel: num(raw.equipped_item_level) ?? num(raw.average_item_level),
    lastLogin: num(raw.last_login_timestamp),
  };
}

export function isRenderUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && u.hostname === 'render.worldofwarcraft.com' && value.length < 400;
  } catch (_) { return false; }
}

/* Only Blizzard's render host is kept: the page puts these in an <img>. */
export function parseMedia(raw) {
  const out = {};
  const keyOf = { avatar: 'avatar', inset: 'inset', main: 'main', 'main-raw': 'mainRaw' };
  for (const a of list(raw?.assets)) {
    const k = keyOf[String(a?.key)];
    if (k && typeof a?.value === 'string' && isRenderUrl(a.value)) out[k] = a.value;
  }
  for (const [field, k] of [['avatar_url', 'avatar'], ['inset_url', 'inset'], ['render_url', 'main']]) {
    if (!out[k] && typeof raw?.[field] === 'string' && isRenderUrl(raw[field])) out[k] = raw[field];
  }
  return out;
}

export function parseReputations(raw) {
  return list(raw?.reputations).map((r) => ({
    name: str(r?.faction?.name, 80),
    standing: str(r?.standing?.name, 20),
    value: num(r?.standing?.value),
    max: num(r?.standing?.max),
  })).filter((r) => r.name && r.standing).slice(0, 300);
}

/* encounters/raids and encounters/dungeons share a shape. Each boss keeps its
   own kill, so the page can tick bosses rather than "cleared". */
export function parseEncounters(raw) {
  const out = [];
  for (const exp of list(raw?.expansions)) {
    for (const inst of list(exp?.instances)) {
      const instance = str(inst?.instance?.name, 80);
      if (!instance) continue;
      for (const mode of list(inst?.modes)) {
        out.push({
          instance,
          difficulty: str(mode?.difficulty?.type ?? mode?.difficulty?.name, 20),
          completed: num(mode?.progress?.completed_count) ?? 0,
          total: num(mode?.progress?.total_count) ?? 0,
          bosses: list(mode?.progress?.encounters).map((e) => ({
            name: str(e?.encounter?.name, 80),
            kills: num(e?.completed_count) ?? 0,
            lastKill: num(e?.last_kill_timestamp),
          })).filter((b) => b.name).slice(0, 40),
        });
      }
    }
  }
  return out.slice(0, 100);
}

/* Forever, like classic, gives skill directly; retail nests it in tiers. */
export function parseProfessions(raw) {
  const out = [];
  const read = (items, primary) => {
    for (const p of list(items)) {
      const name = str(p?.profession?.name, 40);
      if (!name) continue;
      const tiers = list(p?.tiers);
      const top = tiers.length ? tiers[tiers.length - 1] : p;
      out.push({ name, skill: num(top?.skill_points), max: num(top?.max_skill_points), primary });
    }
  };
  read(raw?.primaries, true);
  read(raw?.secondaries, false);
  return out;
}

export function parseEquipment(raw) {
  return list(raw?.equipped_items).map((i) => ({
    slot: str(i?.slot?.type, 32),
    name: str(i?.name, 100),
    itemId: num(i?.item?.id),
    quality: str(i?.quality?.type, 20),
  })).filter((i) => i.slot && i.name).slice(0, 30);
}

export function parsePvp(raw) {
  if (!raw) return null;
  const rank = raw.pvp_rank;
  return {
    rank: num(rank) ?? num(rank?.rank) ?? num(rank?.id),
    honorableKills: num(raw.honorable_kills),
  };
}

export function parseNames(raw, key, inner) {
  return list(raw?.[key]).map((x) => str(x?.[inner]?.name ?? x?.[inner], 100) || str(x?.species?.name, 100)).filter(Boolean).slice(0, 2000);
}

/* ── plan document ─────────────────────────────────────────────────────────── */

/* What a stored plan must look like before it is kept: an object with
   characters, under the size cap. The page normalizes on read, so this only
   refuses what could not be a plan at all. */
export function validPlan(doc) {
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return false;
  if (!doc.chars || typeof doc.chars !== 'object' || Array.isArray(doc.chars)) return false;
  return JSON.stringify(doc).length <= FOREVER_STATE_MAX_BYTES;
}

async function readPlan(env, sub) {
  const stored = await env.USER_DATA.get('forever:' + sub, { type: 'json' });
  if (stored && typeof stored.rev === 'number') return { ...stored, seeded: false };
  // Seed once from the retail blob, where the page kept its plan before it
  // had a store of its own. Read-only: the blob is not changed.
  const blob = await env.USER_DATA.get('user:' + sub, { type: 'json' }).catch(() => null);
  const old = blob && blob.wow_mn_forever;
  if (validPlan(old)) return { rev: 0, doc: old, savedAt: null, seeded: true };
  return { rev: 0, doc: null, savedAt: null, seeded: false };
}

export async function handleGetPlan(env, sub) {
  if (!env.USER_DATA) return json({ unavailable: true });
  const plan = await readPlan(env, sub);
  return json(plan);
}

/* The digest: what the plan adds up to, worked out by the page (it has the
   catalogue; this worker does not) and stored beside the plan so Tabard can
   read it through /api/share/forever without parsing the plan. Kept to known
   fields and bounded sizes, because it leaves this site. */
export function cleanDigest(d) {
  if (!d || typeof d !== 'object') return null;
  const n = (v, max = 1e6) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(Math.floor(v), max) : 0);
  const s = (v, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);
  const chars = list(d.chars).slice(0, 20).map((c) => ({
    name: s(c?.name, 64),
    cls: classIdOf(c?.cls),
    level: c?.level == null ? null : n(c.level, 100),
    ruleset: s(c?.ruleset, 20),
    guild: s(c?.guild, 60),
    raids: list(c?.raids).slice(0, 10).map((r) => ({ id: s(r?.id, 40), title: s(r?.title, 60), done: n(r?.done, 100), total: n(r?.total, 100) })).filter((r) => r.id && r.title),
    goalsOpen: n(c?.goalsOpen, 1000),
    goals: list(c?.goals).map((g) => s(g, 140)).filter(Boolean).slice(0, 8),
  })).filter((c) => c.name);
  return { legacy: n(d.legacy, 1000), chars };
}

/* Compare-and-set on the revision. KV is not transactional, so two saves in
   the same instant can both pass; the page's merge makes that harmless (it
   merges per character, newest first, and saves again), and this keeps the
   ordinary case (two devices, minutes apart) from losing anything. */
export async function handlePutPlan(request, env, sub) {
  if (!env.USER_DATA) return json({ error: 'Sync is not configured' }, 503);
  let body;
  try { body = await request.json(); } catch (_) { return json({ error: 'Malformed JSON' }, 400); }
  if (!body || !validPlan(body.doc) || typeof body.baseRev !== 'number') return json({ error: 'Not a plan' }, 400);
  const current = await readPlan(env, sub);
  if (current.rev !== body.baseRev) return json({ conflict: true, ...current }, 409);
  const next = { rev: current.rev + 1, doc: body.doc, savedAt: Date.now(), digest: cleanDigest(body.digest) };
  await env.USER_DATA.put('forever:' + sub, JSON.stringify(next));
  return json({ rev: next.rev, savedAt: next.savedAt });
}

/* For the share API: the digest alone, never the plan behind it. */
export async function readForeverDigest(env, sub) {
  const stored = await env.USER_DATA.get('forever:' + sub, { type: 'json' }).catch(() => null);
  if (!stored || !stored.digest) return null;
  return { ...stored.digest, savedAt: stored.savedAt || null };
}

/* ── Blizzard reads ────────────────────────────────────────────────────────── */

function apiUrl(region, path) {
  return `https://${region}.api.blizzard.com${path}${path.includes('?') ? '&' : '?'}namespace=profile-forever-${region}&locale=en_US`;
}

async function bnet(region, path, token, fetchImpl) {
  const res = await fetchImpl(apiUrl(region, path), {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (res.status === 404) return { status: 404, body: null };
  if (!res.ok) return { status: res.status, body: null };
  return { status: 200, body: await res.json().catch(() => null) };
}

export async function handleCharacters(env, auth, fetchImpl = fetch) {
  const token = await auth.userToken();
  if (!token) return json({ error: 'Sign in again to read your characters' }, 401);
  let r;
  try { r = await bnet(auth.region, '/profile/user/wow', token, fetchImpl); }
  catch (_) { return json({ error: 'Battle.net unreachable' }, 502); }
  if (r.status === 401) { await auth.dropUserToken(); return json({ error: 'Sign in again to read your characters' }, 401); }
  if (r.status === 404) return json({ characters: [] });
  if (r.status !== 200) return json({ error: 'Battle.net answered ' + r.status }, 502);
  return json({ characters: parseAccount(r.body) });
}

/* One character, every part on its own. The member's own token is tried first
   (it can read what a private profile hides); the app token covers a member
   whose session token has lapsed. Cached ten minutes per character, so
   pressing Import twice does not cost twenty requests. */
const PARTS = [
  ['media', 'character-media', parseMedia],
  ['reputations', 'reputations', parseReputations],
  ['raids', 'encounters/raids', parseEncounters],
  ['dungeons', 'encounters/dungeons', parseEncounters],
  ['professions', 'professions', parseProfessions],
  ['equipment', 'equipment', parseEquipment],
  ['pvp', 'pvp-summary', parsePvp],
  ['mounts', 'collections/mounts', (r) => parseNames(r, 'mounts', 'mount')],
  ['pets', 'collections/pets', (r) => parseNames(r, 'pets', 'species')],
  ['toys', 'collections/toys', (r) => parseNames(r, 'toys', 'toy')],
];

export async function handleArmory(request, env, auth, fetchImpl = fetch) {
  const name = new URL(request.url).searchParams.get('name');
  const slug = armorySlug(name);
  if (!slug) return json({ error: 'A Forever character name, first name and surname' }, 400);
  // What a member's own token reads can include what a private profile hides,
  // so it is cached for that member only. What the app token reads is public
  // and is shared.
  const mineKey = `fvarmory:${auth.region}:${slug}:${auth.sub}`;
  const appKey = `fvarmory:${auth.region}:${slug}:app`;
  if (env.USER_DATA) {
    for (const key of [mineKey, appKey]) {
      const cached = await env.USER_DATA.get(key, { type: 'json' }).catch(() => null);
      if (cached) return json({ ...cached, cached: true });
    }
  }
  const userToken = await auth.userToken();
  let token = userToken || await auth.clientToken();
  if (!token) return json({ error: 'Battle.net is not configured' }, 503);

  const path = `/profile/wow/character/${encodeURIComponent(slug)}`;
  let summary;
  try { summary = await bnet(auth.region, path, token, fetchImpl); }
  catch (_) { return json({ error: 'Battle.net unreachable' }, 502); }
  if (summary.status === 401) {
    // The member's token lapsed: try once more as the app.
    const app = await auth.clientToken();
    if (app && app !== token) { token = app; summary = await bnet(auth.region, path, token, fetchImpl).catch(() => ({ status: 502 })); }
  }
  if (summary.status === 404) return json({ error: 'Blizzard has no public profile for that character yet. Log it out once, then try again.' }, 404);
  if (summary.status !== 200) return json({ error: 'Battle.net answered ' + summary.status }, 502);

  const out = { summary: parseSummary(summary.body), parts: {}, readAt: Date.now() };
  await Promise.all(PARTS.map(async ([key, suffix, parse]) => {
    try {
      const r = await bnet(auth.region, `${path}/${suffix}`, token, fetchImpl);
      out[key] = r.status === 200 ? parse(r.body) : null;
      out.parts[key] = r.status;
    } catch (_) {
      out[key] = null;
      out.parts[key] = 0;
    }
  }));
  const cacheKey = userToken && token === userToken ? mineKey : appKey;
  if (env.USER_DATA) await env.USER_DATA.put(cacheKey, JSON.stringify(out), { expirationTtl: ARMORY_CACHE_SECONDS }).catch(() => {});
  return json(out);
}

/* ── Campfire ──────────────────────────────────────────────────────────────── */

/* The character on Campfire, by Campfire's public search (its README, "Public
   character search and cards"). Asked from here rather than the browser
   because Campfire sends no CORS headers, and cached six hours per name so
   every visitor's page does not spend Campfire's per-address rate limit,
   which all of this worker's requests share. Exact name matches only: a
   near miss is someone else's character. */
export function campfireMatches(body, name) {
  const want = String(name || '').trim().toLowerCase();
  return list(body?.matches)
    .filter((m) => typeof m?.name === 'string' && m.name.trim().toLowerCase() === want)
    .filter((m) => (m.kind === 'c' || m.kind === 't') && /^[23456789abcdefghijkmnpqrstuvwxyz]{16}$/.test(m.slug))
    .map((m) => ({
      kind: m.kind,
      slug: m.slug,
      name: m.name,
      className: str(m.className, 30),
      level: num(m.level),
      url: `${CAMPFIRE_ORIGIN}/${m.kind}/${m.slug}`,
      journeyUrl: m.kind === 'c' ? `${CAMPFIRE_ORIGIN}/j/${m.slug}` : null,
    }))
    .slice(0, 5);
}

export async function handleLinks(request, env, fetchImpl = fetch) {
  const name = new URL(request.url).searchParams.get('name');
  if (!armorySlug(name) || String(name).trim().length < 2) return json({ error: 'A character name' }, 400);
  const key = 'fvlinks:' + String(name).trim().toLowerCase();
  if (env.USER_DATA) {
    const cached = await env.USER_DATA.get(key, { type: 'json' }).catch(() => null);
    if (cached) return json(cached);
  }
  let campfire = [];
  let campfireStatus = 0;
  try {
    const res = await fetchImpl(`${CAMPFIRE_ORIGIN}/api/public/characters?q=${encodeURIComponent(String(name).trim())}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    campfireStatus = res.status;
    if (res.ok) campfire = campfireMatches(await res.json().catch(() => null), name);
  } catch (_) { campfireStatus = 0; }
  const out = { campfire, campfireStatus, addUrl: `${CAMPFIRE_ORIGIN}/account`, checkedAt: Date.now() };
  // Only a real answer is cached; a rate limit or outage is asked again next time.
  if (env.USER_DATA && campfireStatus === 200) {
    await env.USER_DATA.put(key, JSON.stringify(out), { expirationTtl: LINKS_CACHE_SECONDS }).catch(() => {});
  }
  return json(out);
}
