/* -------------------------------------------
   CHANGELOG DATA
   Semantic versioning: MAJOR.MINOR.PATCH
     MAJOR: architectural shift or breaking change
     MINOR: new features, backward compatible
     PATCH: bug fixes, small improvements, refactors
   Add new versions at the top of the VERSIONS array.
   Types: new | fix | improve | content | remove
------------------------------------------- */
const VERSIONS = [
  {
    version: 'v3.4.0',
    date: 'December 19, 2026',
    summary: 'The Forever companion stands on its own: Battle.net sign-in, its own sync, characters filled in from Blizzard, boss-by-boss milestones, Legacy goals, and links to Campfire and Tabard',
    entries: [
      { type: 'new', text: 'Sign in on the Forever page itself', detail: 'Battle.net sign-in is on /forever, and it comes back to /forever. The plan has its own store on the server and syncs to every device you sign in on, without opening the retail Agenda. Two devices that change different characters both keep their work; a removed character stays removed. The first sign-in picks up a plan the retail Agenda had been carrying.' },
      { type: 'new', text: 'Add your Forever characters from Battle.net', detail: 'One button lists the Forever characters on your account. Each one you pick arrives with its name, class, race, ruleset, guild and render, and with what Blizzard knows ticked: reputations, raid and dungeon kills, profession skill, PvP rank, mounts, pets, toys and the BiS pieces you are wearing. Refresh from Battle.net does it again later. It only ever adds: nothing you ticked by hand is unticked.' },
      { type: 'new', text: 'Milestones: every goal, boss by boss', detail: 'A new section breaks the endgame into steps: all 13 Hyjal Summit bosses, the 8 Barrow Deeps bosses and the hidden Umbrinoth, Onyxia, every level 60 dungeon boss (Blackmaw Hold and Shaper\'s Terrace included), both Onyxia attunements, the Brooch of the Wardens, the Seal of Ascension, Tier 0 piece by piece, Quel\'Serrar and Taldramir, every profession tier, the PvP ladder, the Field of Honor season and Nat Pagle. Tick a step, or make the whole thing a goal and watch it fill in.' },
      { type: 'new', text: 'Legacy Points can be goals', detail: 'Set a single challenge as a goal, or a point on the reward track (15 for the toy, 25 for the pet, 40 for the tabard, 55 for the mount) and watch the total climb. Finishing a milestone that is a Legacy challenge earns it: the last Barrow Deeps boss, Artisan in a craft, Rank 7.' },
      { type: 'new', text: 'Reputation goals by tier', detail: 'Each faction card has a goal for Friendly, Honored, Revered and Exalted, and each reward line in it can be a goal for the standing that buys it.' },
      { type: 'new', text: 'Your other 7donuts sites, per character', detail: 'The character bar links the character\'s Campfire profile and journey when Campfire has them, or invites you to add it, and points to Tabard for the guild side. Campfire and Tabard link back here.' },
      { type: 'new', text: 'Share a Forever summary with Tabard', detail: 'A new switch under Share with Discord lets Tabard read a summary of your Forever plan: characters, raid bosses down, Legacy points and the top of your goal list. Off until you turn it on, and the plan itself never leaves.' },
      { type: 'improve', text: 'Path phases and Tier 0.5 are goals too', detail: 'Pin a whole phase of the path, or the whole Tier 0.5 chain, and the goal shows how far through it you are.' },
      { type: 'fix', text: 'Barrow Deeps boss layout corrected', detail: 'Chillhowl is the fifth boss you can reach without the Brooch; Ravus and Darlissa are behind the prison door, per Blizzard\'s own hotfix notes.' },
    ]
  },
  {
    version: 'v3.3.0',
    date: 'December 19, 2026',
    summary: 'A WoW: Forever level 60 companion: goals, reputations, Legacy Points, gearing, PvP, recipes and collections, in Campfire\'s vanilla look',
    entries: [
      { type: 'new', text: 'The Forever companion, at /forever', detail: 'A separate page for WoW: Forever characters at level 60. It covers the path from 60 to raid-ready, every reputation worth grinding, the Tier 0 and Tier 0.5 route, pre-raid lists for all nine classes, the raids that are actually live (Onyxia, Hyjal Summit, Barrow Deeps), the season-based PvP ladder, world-drop and reputation recipes, the fishing contest, pets, toys, mounts and the side quests and secrets worth doing.' },
      { type: 'new', text: 'Goals you choose, per character', detail: 'Press Goal on anything on the page (a reputation, a recipe, a pet, a BiS piece) to pin it to that character\'s list, or write your own. A goal that points at something reads its state, so ticking the recipe and ticking the goal are the same act.' },
      { type: 'new', text: 'Legacy Points tracked account-wide', detail: 'All 65 launch challenges, the reward track (toy, pet, tabard, mount) and the three perk trees. Legacy ticks are shared by every Forever character on the page, the way the game counts them.' },
      { type: 'improve', text: 'Every fact carries a confidence mark', detail: 'Forever (confirmed for Forever), Classic (1.12 behaviour assumed to carry over) or Verify (sources disagree). Forever is still adding content, and a wrong guess about a recipe source costs real gold.' },
      { type: 'improve', text: 'It syncs the way the rest of the Agenda does', detail: 'The plan is one wow_mn_ key, so a member signed in on the Agenda gets it on their other devices the next time they open the Agenda. There is also a backup string for moving it by hand.' },
    ]
  },
  {
    version: 'v3.2.0',
    date: 'September 3, 2026',
    summary: 'Seven Season 2 tasks added after a pass over the live Icy Veins guides: bonus rolls, Vault tokens, tier set, Sparks, the extra Catalyst charge, the world boss rotation and the Trading Post',
    entries: [
      { type: 'new', text: 'Great Vault bonus rolls tracked for Season 2', detail: "Filling three Vault slots makes a Nebulous Voidcore available as a reward option the following week. That is one bonus roll per week, a raid boss now costs one roll instead of two, and rolling on a Heroic kill returns the item on the Myth 1/6 track. The site previously only carried bonus rolls under the retired Season 1 Voidforge section, which is hidden by default." },
      { type: 'new', text: 'Thalassian Token of Merit added as the Vault fallback', detail: 'A Vault with no upgrade in it can be traded for currency at Vaultkeeper Elysa instead: 2, 4 or 6 tokens depending on slots filled. Six buys a Miasmic Jewelbinder to socket a helm, bracers or belt, or a Spark of Tides to push a crafted piece past the seasonal cap.' },
      { type: 'new', text: 'Season 2 tier set added as a tracked four-piece goal', detail: "Token bosses are listed by slot: Vashnik the Malignant for Chest, Entombed Sentinels for Gloves, The Lost Explorers for Shoulders, Sszorak for Legs and The Twin Fangs for Helm, alongside the Slumbering Coil Curio, Great Vault picks and Catalyst conversions." },
      { type: 'new', text: 'Weekly Spark of Tides quest added to Professions', detail: 'One Spark a week, two per crafted piece and four for a two-hander, which is the real pace limit on crafted gear. Adding 80 Hero Mistcrests reaches 318 and 80 Myth reaches 331.' },
      { type: 'new', text: 'Midnight Season 2: Serpent Scion added as a long term goal', detail: 'The only way to earn a Catalyst charge ahead of the two-week timer, once per season, via 1,600 rated PvP, 2,000 Mythic+ rating, or a Heroic or Mythic Ula\'tek kill.' },
      { type: 'new', text: 'Rotating Midnight world boss added to World Events', detail: "Lairs did not replace the launch world bosses. Lu'ashal, Cragpine, Thorm'belan and Predaxas stay on a fixed rotation, one per week, each dropping item level 246 Warbound-until-equipped gear. Look for the world quest marked with a skull." },
      { type: 'new', text: "Trading Post Traveler's Log added as a monthly reminder", detail: 'Unclaimed Trader\'s Tender does not roll over and the month\'s stock rotates out.' },
      { type: 'improve', text: 'Lair tasks now name Nymrissa Wavecaller and where to find her', detail: 'The Tidebound Grotto sits at 60.0, 66.0 on the Coiled Isle, underwater, with a summoning stone outside. The lockout is per difficulty, so a World clear does not block a Normal kill. World difficulty fills around you up to 40 players; every other difficulty needs a premade before you can zone in.' },
      { type: 'improve', text: 'Beginner presets updated to include the new tasks at the right stage', detail: 'The world boss appears from Fresh, Sparks from Early gearing, the tier set and bonus rolls from Progressing, and the Serpent Scion charge at Endgame.' },
    ]
  },
  {
    version: 'v3.1.0',
    date: 'September 3, 2026',
    summary: 'Season 2 Best in Slot lists populated: all 40 specs, both Raid BiS and Mythic+ & crafted, 80 lists in total',
    entries: [
      { type: 'content', text: 'Every Season 2 BiS list filled in, 40 specs across both modes', detail: "Transcribed from the Icy Veins 12.1 gear pages, one page per spec. Raid BiS mixes The Venomous Abyss, crafted pieces and Mythic+ drops; Mythic+ & crafted is the strongest setup reachable without entering the raid. The picker no longer falls back to a deep link on any spec, though the Source link is still there on every list." },
      { type: 'content', text: 'Item ID map rebuilt for Season 2, covering all 223 items named across the lists', detail: 'Every BiS item now resolves its icon by ID instead of a name search, so icons load faster and cannot land on a same-named item from an older expansion. Catalyst pieces carry the ID of the converted item, not the piece it was made from.' },
      { type: 'improve', text: 'Source note on each item now names the drop and the place it comes from', detail: "Importing an item writes a description like \"Ula'tek · The Venomous Abyss\" or \"Crafted by Tailoring · Crafting\", so a list you import tells you where to farm without opening the source page." },
      { type: 'fix', text: 'Specs that wield a two-hander or a ranged weapon no longer show a filled Off Hand slot', detail: 'Blood and Unholy Death Knight, Feral and Guardian Druid, all three Hunter specs, Brewmaster and Windwalker Monk, Retribution Paladin and Arms Warrior leave the Off Hand socket empty on the gear board rather than padding it.' },
    ]
  },
  {
    version: 'v3.0.0',
    date: 'September 3, 2026',
    summary: "Season 2 content overhaul: Coiled Isle, Venomous Abyss, Lairs, Mistcrests, cadence views, and a rebuilt BiS picker with two lists per spec",
    entries: [
      { type: 'content', text: "Every task rebuilt for Midnight Season 2, Patch 12.1 Curse of Ula'tek", detail: "132 tasks across 21 sections. New sections: The Coiled Isle, Mistcrests & Upgrades, The Venomous Abyss, Lairs, and Long Term Goals. Carried-over systems (Delves, Ritual Sites, Prey, Great Vault, Mythic+, Professions, PvP, Housing, World Events) were rewritten with Season 2 content rather than duplicated per season." },
      { type: 'new', text: 'Season 1 toggle in the utility bar hides or shows all retired Season 1 content, hidden by default', detail: "Voidforge, Omnium Folio, Void Assaults, the Val and Naigtal invasion zones, the Season 1 raids and the Season 1 Bazaar weeklies are all still in the data and still trackable, but they stay out of the way now that Season 2 is live. Hiding them affects panels, rail counts, the progress bar, Your List and the weekly summary at once." },
      { type: 'new', text: 'Daily, Weekly and Long term views added to the rail', detail: 'Every task now carries a cadence, so you can look at just what resets tomorrow, just what resets Tuesday, or just the season-long projects, cutting across category boundaries.' },
      { type: 'new', text: 'BiS picker now carries two lists per spec: Raid BiS and Mythic+ & crafted', detail: 'Raid BiS mixes The Venomous Abyss, crafted pieces and Mythic+ drops. Mythic+ & crafted is the strongest setup reachable without setting foot in the raid. The mode switch sits at the top of the gear list and your choice is remembered.' },
      { type: 'remove', text: 'All Season 1 BiS item data erased', detail: 'Every item level, source instance and tier set changed in Season 2, so nothing from the old lists was salvageable. The Season 1 item ID map was cleared for the same reason.' },
      { type: 'new', text: 'Each spec now deep links to its own Icy Veins gear page when a list has no data yet', detail: 'The picker builds the exact URL for that spec and role rather than guessing, and the gear board still lets you add any slot by hand.' },
      { type: 'content', text: 'Mythic+ Great Vault preview updated to Season 2 item levels', detail: 'Base item levels rose 46 above Season 1. The table now runs Hero 1/6 at 305 for +2 through Myth 1/6 at 318 for +10 and above.' },
      { type: 'content', text: "Patch notes page rebuilt around Patch 12.1 and 12.1 Season 2, with the 12.0.x Season 1 notes kept below", detail: '' },
      { type: 'content', text: 'Beginner presets rebuilt for Season 2 progression', detail: 'The four stages now walk you from unlocking the Coiled Isle through Bountiful Delves and Lairs into the raid and Myth-track farming.' },
      { type: 'improve', text: 'Rail reorganised around how Season 2 actually plays', detail: 'Vault & crests, Coiled Isle, Raids & lairs, Mythic+, Delves and Prey lead; retired Season 1 rows only appear while Season 1 is showing.' },
    ]
  },
  {
    version: 'v2.5.0',
    date: 'June 1, 2026',
    summary: 'Best in Slot gear tracker: character sheet layout, armory render, and per-card editing',
    entries: [
      { type: 'new',     text: 'Best in Slot Gear section in Your List, always visible, with all 16 gear slots as a character sheet layout', detail: 'Head through Main Hand/Off Hand are arranged in two columns mirroring the WoW character pane. Empty slots show a clickable placeholder so you can fill them in at any time.' },
      { type: 'new',     text: 'Character full-body render shown in the center of the BiS gear layout, pulled from the Battle.net character media API', detail: 'The render floats between the gear columns with feet anchored to the weapon row and the head visible above the helm slot. An oval cutout in the card layout curves around the character silhouette. Requires one armory re-sync to fetch the render URL.' },
      { type: 'new',     text: 'Cards fade to transparency toward the character model instead of hard-stopping at the oval edge', detail: 'Each gear card dissolves on its inner edge so the character render feels embedded in the layout rather than boxed in.' },
      { type: 'new',     text: 'Edit button on each BiS card lets you rename the item or update the source note', detail: 'Clicking the pencil on any filled card opens an edit modal. Empty slot placeholders are also clickable to create a new item for that slot. Item names are matched against the Blizzard icon API on save so icons appear automatically when the name is exact.' },
      { type: 'new',     text: 'BiS Gear jump button in the Your List banner scrolls directly to the BiS section', detail: 'Useful when other task sections push BiS Gear below the fold.' },
      { type: 'improve', text: 'BiS import skips the class selection screen when your character has a known class saved', detail: 'Opens directly to the spec list for your class. The Classes breadcrumb is still available to switch.' },
      { type: 'improve', text: 'Right-column gear cards (Hands, Waist, Legs, Feet, Rings, Trinket 2, Off Hand) are mirrored, icon in the middle, checkbox on the right, matching the WoW character sheet orientation', detail: '' },
      { type: 'improve', text: 'Source and location note shown in italic below each item name on BiS grid cards', detail: 'Displays where the item drops: raid boss name, dungeon, crafting, world boss, etc.' },
      { type: 'fix',     text: 'BiS grid card slots no longer shift position when some slots are empty or unchecked', detail: 'All 16 slot positions are always rendered in fixed positions regardless of which items are present.' },
      { type: 'fix',     text: 'Re-importing a BiS item that was previously removed from Your List now correctly re-adds it', detail: 'The import was finding the existing custom task but not re-adding it to the list if it had been removed.' },
      { type: 'fix',     text: 'Edit pencil on BiS grid cards was doing nothing, fixed a double custom_ prefix bug in the onclick handler', detail: '' },
    ]
  },
  {
    version: 'v2.4.0',
    date: 'May 31, 2026',
    summary: 'Your List as default view, sync improvements, session reliability',
    entries: [
      { type: 'new',     text: 'Your List is now the default view on every page load and character switch', detail: 'The site opens directly to your personal task list instead of the full All tab. Clicking a character also returns you to Your List.' },
      { type: 'new',     text: 'Your List header banner shows your active character name at the top of the task area', detail: 'A gold-accented bar confirms which character and view you are looking at, making it clear you are working from your personal list rather than the master list.' },
      { type: 'new',     text: 'Sync status indicator next to your battletag shows live cloud save state', detail: 'Shows an upward arrow and "Saving..." while a change is being pushed to the cloud, then "Synced" in green for four seconds on confirmation. Gives instant feedback that your progress is saved across devices.' },
      { type: 'improve', text: 'Cross-device sync now picks up changes after 2 minutes of tab inactivity, down from 10', detail: 'When you switch back to a tab that has been in the background, changes made on another device appear within 2 minutes instead of up to 10.' },
      { type: 'improve', text: 'Sync errors are now surfaced with a toast instead of failing silently', detail: 'If a cloud push fails (network error, server issue), a one-time warning appears so you know your data may not be saving across devices.' },
      { type: 'fix',     text: 'Session expiry auto re-login now preserves your Battle.net region', detail: 'EU, KR, and TW players who were automatically redirected to re-login were previously sent to the US OAuth endpoint, breaking armory sync for their characters. The redirect now uses the region from your original login.' },
    ]
  },
  {
    version: 'v2.3.0',
    date: 'May 24, 2026',
    summary: 'New task sections: Professions, Timewalking, rated PvP, Showdown Zones (coming June 16)',
    entries: [
      { type: 'content', text: 'Professions section added: Weekly Profession Quest, Crafting Orders, Darkmoon Faire quests, and Inscription Contracts', detail: 'Tracks all repeatable profession content available each week in Silvermoon. Professions are now included in the Gearing, Progressing, and Endgame beginner presets.' },
      { type: 'content', text: "Halduron Brightwing's weekly Renown Dungeon Quest added to the Bazaar section", detail: 'Grants 1,500 Renown rep with your chosen faction. The assigned dungeon rotates each reset.' },
      { type: 'content', text: 'Timewalking tasks added to World Events: weekly 5-dungeon quest and Turbulent Timeways bonus event', detail: 'These tasks are visible each week but only active when Timewalking is the featured bonus event in the Adventure Guide.' },
      { type: 'content', text: 'Rated PvP formats added to the PvP section: Rated Arena 2v2, Rated Arena 3v3, Solo Shuffle, and Rated Battlegrounds', detail: 'Solo Shuffle and 2v2 are included in the Progressing and Endgame beginner presets as accessible weekly Conquest sources.' },
      { type: 'content', text: 'Showdown Zones section added (coming June 16 · Patch 12.0.7): zone portal check, activities, and weekly World Boss', detail: 'Open-world PvPvE content with a rotating zone each week. Tasks are marked Coming June 16 until the patch releases.' },
    ]
  },
  {
    version: 'v2.2.0',
    date: 'May 23, 2026',
    summary: 'Cross-device cloud sync, character management overhaul, realm-aware identifiers',
    entries: [
      { type: 'new',     text: 'Cross-device cloud sync: your characters, progress, and settings stay identical on every device you log into', detail: 'Cloud is the single source of truth. Logging in on a new device pulls your full profile. Any change you make is pushed to the cloud within a few seconds and picked up on your other devices the next time they load the page.' },
      { type: 'new',     text: 'Realm-aware character identifiers: you can now track two characters with the same name on different realms as separate entries', detail: 'Characters imported from Battle.net are stored as Name@realm-slug. The realm badge appears on character cards only when a name conflict exists.' },
      { type: 'new',     text: 'Character portrait shown in the character bar for each synced character, pulled from the Battle.net character media API', detail: '' },
      { type: 'new',     text: 'Edit menu replaces the old inline edit and remove buttons on each character card: keeps the character bar clean', detail: 'Menu options: Edit character (blocked for Battle.net-synced characters), Remove character, and Rearrange list.' },
      { type: 'new',     text: 'Remove Character shows a list of all characters with individual remove buttons instead of only targeting the active character', detail: '' },
      { type: 'new',     text: 'Weekly reset countdown powered by the Blizzard Mythic Keystone API: shows the exact time remaining until the current M+ period ends', detail: 'Falls back to a calculated time if the API is unavailable.' },
      { type: 'improve', text: 'Welcome guide Battle.net path now imports characters immediately: logged-in users go straight from the connection confirmation to Your List setup, skipping the manual character entry step', detail: '' },
      { type: 'improve', text: 'Character creation step in the welcome guide is no longer skippable for offline users: a character name is required to continue', detail: '' },
      { type: 'improve', text: 'After syncing characters to a new device, armory data (portrait, item level, Mythic+ rating) is fetched automatically using the embedded realm slug; no re-import needed', detail: '' },
      { type: 'fix',     text: 'Battle.net import dialog no longer re-offers characters that are already in your list, including characters added before the realm-aware system', detail: '' },
      { type: 'fix',     text: 'Sync was silently skipping cloud pulls due to a stale sessionStorage flag that persisted through hard refreshes; replaced with a 10-minute timestamp that correctly re-pulls on fresh sessions and tab focus', detail: '' },
    ]
  },
  {
    version: 'v2.1.0',
    date: 'May 22, 2026',
    summary: 'Full armory sync via Blizzard API: gear, icons, raid kills, and M+ all auto-tracked',
    entries: [
      { type: 'new',     text: 'Raid boss kills auto-checked after each reset. The tracker reads your kill history from Battle.net and marks every boss you\'ve already cleared this week', detail: 'Compares each kill timestamp against the Tuesday 15:00 UTC reset. Works for LFR, Normal, Heroic, and Mythic across all three current raids.' },
      { type: 'new',     text: 'Equipped gear icons fetched from the Blizzard media API and stored with armory data for all 16 equipment slots', detail: '' },
      { type: 'new',     text: 'Sync button in the character bar force-refreshes all characters regardless of cache age: runs BiS checks, M+ counters, and raid auto-checks immediately', detail: 'Shows Syncing… while running and reports how many characters were updated.' },
      { type: 'new',     text: 'Mythic+ rating and color displayed in the character bar badge and class resource bar, sourced directly from Blizzard', detail: '' },
      { type: 'improve', text: 'Armory sync now uses the Blizzard Battle.net API directly instead of Raider.IO: item level, spec, class, Mythic+ rating, equipped gear, and weekly M+ runs all come from Blizzard', detail: 'Raider.IO profile link is kept in the class resource bar as a useful community reference.' },
      { type: 'improve', text: 'BiS gear tasks in Your List are auto-checked when your synced gear matches the item: works on both manual sync and auto-sync at login', detail: '' },
      { type: 'improve', text: 'Auto-sync on login now re-fetches characters whose cached data is missing gear or raid kill fields, not just data older than one hour', detail: '' },
    ]
  },
  {
    version: 'v2.0.0',
    date: 'May 22, 2026',
    summary: 'Battle.net account login, cloud save, and character import',
    entries: [
      { type: 'new',     text: 'Log in with Battle.net: connect your account for automatic syncing and cross-device cloud saves', detail: 'Uses Blizzard\'s official OAuth 2.0 flow. The site only requests read access to your WoW profile; no write permissions.' },
      { type: 'new',     text: 'Cloud save: your characters, task lists, and progress are backed up to the cloud when logged in and synced to any device you sign into', detail: 'Local saves are always the source of truth; the cloud backup is pulled on first load and pushed whenever you make changes.' },
      { type: 'new',     text: 'Import: pull all your level 80+ characters directly from Battle.net with one click. Realm and class are set automatically', detail: 'Character class icons are shown in the import picker. After import, armory sync runs automatically for any character with a realm set.' },
      { type: 'improve', text: 'Sync and Import buttons in the character bar now use a styled purple button matching the app aesthetic instead of the dashed add-character style', detail: '' },
    ]
  },
  {
    version: 'v1.9.1',
    date: 'May 21, 2026',
    summary: 'Mythic+ weekly run tracker with vault preview and auto-filled counters',
    entries: [
      { type: 'new',     text: 'Mythic+ counters are automatically filled from your synced runs each week. The vault counter caps at 8 and the 10+ key counter has no limit', detail: '' },
      { type: 'new',     text: 'Vault Preview shown on the Mythic+ task card. Displays expected reward track, upgrade level, and item level for each of your three vault slots based on keys completed this week', detail: 'Slot 1 is based on your best key, slot 2 on your 4th best, and slot 3 on your 8th best. Locked slots show how many more runs are needed.' },
      { type: 'new',     text: 'This week\'s run list shown in the Mythic+ section with dungeon name, key level, and timer result for every run', detail: '' },
      { type: 'improve', text: '10+ key counter on the farm task has no cap and tracks every high key run without a ceiling', detail: '' },
    ]
  },
  {
    version: 'v1.9.0',
    date: 'May 21, 2026',
    summary: 'Armory sync via Raider.IO: pull character stats and auto-check acquired BiS gear',
    entries: [
      { type: 'new',     text: 'Armory Sync button on each character. Pulls your spec, guild, item level, and Mythic+ rating from Raider.IO with no setup required', detail: 'Just add your realm name to a character and hit the sync button. No API keys or accounts needed.' },
      { type: 'new',     text: 'Character bar shows your synced spec, class, and guild on the left with item level and Mythic+ rating badges on the right', detail: '' },
      { type: 'new',     text: 'Raider.IO profile link in the class resource bar for quick access to your character page', detail: 'Only appears when a realm is set for the character.' },
      { type: 'new',     text: 'BiS items in Your List are automatically checked off when a sync finds them already equipped on your character', detail: '' },
      { type: 'improve', text: 'Your first character is now selected and active by default when the tracker loads', detail: '' },
    ]
  },
  {
    version: 'v1.8.6',
    date: 'May 20, 2026',
    summary: 'Best in Slot gear system for all 40 specs',
    entries: [
      { type: 'new',     text: 'BiS Gear button in the toolbar opens a picker to browse and import Best in Slot items by class and spec', detail: 'Pick your class and spec, browse the full gear list, check what you want, and import. Items land in Your List under their own BiS section.' },
      { type: 'new',     text: 'Full Best in Slot lists for all 40 playable specs covering the current patch', detail: '' },
      { type: 'new',     text: 'Gear slot icons shown on every BiS item in the picker and in Your List', detail: '' },
      { type: 'new',     text: 'Role icons shown next to each spec so you can quickly tell DPS, Healer, and Tank apart', detail: '' },
      { type: 'new',     text: 'BiS items live in their own section in Your List and do not count toward your weekly progress bar', detail: '' },
      { type: 'new',     text: 'Edit button on BiS task cards lets you swap in a different item if your situation differs from the default list', detail: '' },
    ]
  },
  {
    version: 'v1.8.4',
    date: 'May 18, 2026',
    summary: 'Section headers link to Icy Veins guides',
    entries: [
      { type: 'new',     text: 'Every section header is now a clickable link to its matching Icy Veins guide, opening in a new tab', detail: '' },
    ]
  },
  {
    version: 'v1.8.3',
    date: 'May 19, 2026',
    summary: 'Welcome back popup shows new patch notes on every update',
    entries: [
      { type: 'new',     text: 'A welcome back popup appears automatically whenever the tracker is updated, showing what changed since your last visit', detail: 'Check the box to hide it until the next update, or leave it unchecked to see it every visit.' },
    ]
  },
  {
    version: 'v1.8.2',
    date: 'May 19, 2026',
    summary: 'Welcome walkthrough improvements',
    entries: [
      { type: 'improve', text: 'The welcome walkthrough now lets you add your first character inline without leaving the guide', detail: '' },
      { type: 'improve', text: 'The walkthrough now lets you pick a Starter Guide preset inline so you can start tracking right away', detail: '' },
    ]
  },
  {
    version: 'v1.8.1',
    date: 'May 18, 2026',
    summary: 'Renamed to The Azeroth Agenda, light mode appearance fixes',
    entries: [
      { type: 'improve', text: 'Tracker renamed to The Azeroth Agenda', detail: '' },
      { type: 'fix',     text: 'Light mode appearance fixes for the class picker, spec picker, class links bar, and character chips', detail: '' },
    ]
  },
  {
    version: 'v1.8.0',
    date: 'May 18, 2026',
    summary: 'Completion heatmap, clickable tag filters, Discord copy, light mode refresh',
    entries: [
      { type: 'new',     text: 'Heatmap tab in Summary shows all your characters across the last 10 weeks color-coded by completion', detail: '' },
      { type: 'improve', text: 'Tags like Vault and Currency are now clickable to filter the task list to only tasks with that tag', detail: '' },
      { type: 'new',     text: 'Copy for Discord button in Summary generates a formatted weekly progress summary ready to paste', detail: '' },
      { type: 'improve', text: 'Currency and Upgrades section renamed to Upgrades', detail: '' },
      { type: 'improve', text: 'Light mode updated with a warm Silvermoon and Sunwell color palette', detail: '' },
    ]
  },
  {
    version: 'v1.7.0',
    date: 'May 18, 2026',
    summary: 'Character roles, shareable plans, event alerts, welcome guide',
    entries: [
      { type: 'new',     text: 'Character roles let you tag each character as Main, Alt, or Farm for better organization', detail: '' },
      { type: 'new',     text: 'Share Plan copies a link to your current Your List so others can import your setup', detail: '' },
      { type: 'new',     text: 'Event proximity alerts show banners when an event is ending soon or starting tomorrow', detail: '' },
      { type: 'new',     text: 'Welcome walkthrough added for first-time visitors covering all the major features', detail: '' },
    ]
  },
  {
    version: 'v1.6.0',
    date: 'May 18, 2026',
    summary: 'Template Profiles, Last Chance Mode, Efficiency Scores',
    entries: [
      { type: 'new',     text: 'Template Profiles let you save a named task list configuration and apply it to any character', detail: '' },
      { type: 'new',     text: 'Last Chance Mode hides completed tasks so you can focus on what is left before the reset', detail: 'Auto-activates when fewer than 6 hours remain until the weekly reset.' },
      { type: 'new',     text: 'Efficiency Score tab in Summary shows your average completion rate per section over time', detail: '' },
    ]
  },
  {
    version: 'v1.5.0',
    date: 'May 15, 2026',
    summary: 'New tasks, Your List overhaul, Event Calendar, grouped view, Starter Guide',
    entries: [
      { type: 'content', text: 'World Quests and Rare Elite kills added to World Events', detail: '' },
      { type: 'content', text: 'Prey System expanded with separate tracking for Normal, Hard, and Nightmare hunts', detail: '' },
      { type: 'content', text: 'Delves reworked with Trovehunter\'s Bounty and a goal tracker for Bountiful Delves', detail: '' },
      { type: 'content', text: 'Crafting and Dawncrest empowerment tasks added to Upgrades', detail: '' },
      { type: 'new',     text: 'Event Calendar page with live and upcoming world events', detail: '' },
      { type: 'new',     text: 'Live event strip in the reset bar shows the current event and the next upcoming one', detail: '' },
      { type: 'new',     text: 'Grouped and Flat List view toggle for switching between section cards and a single scrollable list', detail: '' },
      { type: 'new',     text: 'Your List grouped view shows tasks organized by section with headers and counts', detail: '' },
      { type: 'new',     text: 'Starter Guide presets for four progression stages to quickly populate Your List', detail: '' },
      { type: 'new',     text: 'Copy List to Character option in the edit bar for pushing your list to other characters', detail: '' },
      { type: 'improve', text: 'Edit List button always visible in the toolbar regardless of the active tab', detail: '' },
      { type: 'improve', text: 'Goal trackers visible across all views, not just Your List', detail: '' },
      { type: 'remove',  text: 'Apply to All toolbar button replaced by the Copy to Character dropdown in the edit bar', detail: '' },
    ]
  },
  {
    version: 'v1.4.0',
    date: 'May 14, 2026',
    summary: 'Raid boss tracking, task search, mobile fixes',
    entries: [
      { type: 'new',     text: 'Raid boss bubble tracker for all three Season 1 raids across all four difficulties', detail: '' },
      { type: 'new',     text: 'Difficulty badges for LFR, Normal, Heroic, and Mythic using in-game color coding', detail: '' },
      { type: 'new',     text: 'Task search bar with live filtering across all tabs including Your List', detail: '' },
      { type: 'improve', text: 'Raid section rebuilt with per-raid, per-difficulty rows covering all bosses', detail: '' },
      { type: 'fix',     text: 'Toolbar and reset bar layout fixes for mobile and narrow screens', detail: '' },
    ]
  },
  {
    version: 'v1.3.0',
    date: 'May 14, 2026',
    summary: 'Inline history strip, alt overview, dashboard redesign',
    entries: [
      { type: 'new',     text: 'Inline weekly history strip embedded in the reset bar with sparkline bars for up to 12 weeks', detail: '' },
      { type: 'new',     text: 'History stat boxes showing Weeks Tracked, Streak, Best Week, and Average Completion', detail: '' },
      { type: 'new',     text: 'Automatic weekly snapshots saved for all characters whenever a new reset week is detected', detail: '' },
      { type: 'new',     text: 'All Alts tab in Summary modal shows every character\'s weekly completion at a glance', detail: '' },
      { type: 'improve', text: 'Reset bar redesigned into two rows for a cleaner layout', detail: '' },
      { type: 'remove',  text: 'Standalone Alts and History buttons removed, replaced by Summary modal tabs', detail: '' },
    ]
  },
  {
    version: 'v1.2.1',
    date: 'May 14, 2026',
    summary: 'Class system and resource links',
    entries: [
      { type: 'new',     text: 'Class selection when adding or editing a character, with all 13 WoW classes and their official colors', detail: '' },
      { type: 'new',     text: 'Class resource links bar below the character bar with links to Icy Veins, Murlok.io, Wowhead, and Blizzard', detail: '' },
      { type: 'fix',     text: 'Multiple link corrections and small layout fixes', detail: '' },
    ]
  },
  {
    version: 'v1.2.0',
    date: 'May 14, 2026',
    summary: 'Task notes, dark and light mode, compact view, confetti, summary, data export',
    entries: [
      { type: 'new',     text: 'Task Notes let you jot personal per-character reminders on any task', detail: '' },
      { type: 'new',     text: 'Dark and Light mode toggle with preference saved between sessions', detail: '' },
      { type: 'new',     text: 'Compact mode hides descriptions and tags to show more tasks on screen at once', detail: '' },
      { type: 'new',     text: 'What\'s Next button highlights a random uncompleted task from Your List', detail: '' },
      { type: 'new',     text: 'Confetti burst on task completion, with a full celebration when the last task is done', detail: '' },
      { type: 'new',     text: 'Weekly Summary modal with per-section progress bars', detail: '' },
      { type: 'new',     text: 'Export and import character data as a JSON file', detail: '' },
      { type: 'new',     text: 'Copy Your List to all characters at once', detail: '' },
    ]
  },
  {
    version: 'v1.1.0',
    date: 'May 13, 2026',
    summary: 'Launch day: full content pass, multi-character, Your List, custom tasks',
    entries: [
      { type: 'content', text: 'All task content rebuilt from current Patch 12.0.5 data', detail: '' },
      { type: 'content', text: 'Voidforge, Void Assaults, Ritual Sites, Prey System, and other 12.0.5 content added', detail: '' },
      { type: 'new',     text: 'Multi-character support with independent weekly progress per character', detail: '' },
      { type: 'new',     text: 'Your List for building a personal curated task list from the master list', detail: '' },
      { type: 'new',     text: 'Custom Tasks tab for adding your own personal to-dos per character', detail: '' },
      { type: 'new',     text: 'Hide individual tasks or entire sections from your view', detail: '' },
      { type: 'new',     text: 'Character rename with automatic data migration', detail: '' },
      { type: 'new',     text: 'Priority dividers in the All view to surface the most important tasks first', detail: '' },
    ]
  },
  {
    version: 'v1.0.0',
    date: 'May 13, 2026',
    summary: 'Initial release',
    entries: [
      { type: 'new',     text: 'Initial release with dark fantasy Midnight aesthetic', detail: '' },
      { type: 'new',     text: 'Weekly task tracking with per-character progress saved between sessions', detail: '' },
      { type: 'new',     text: 'Collapsible sections with done and total counts per section', detail: '' },
      { type: 'new',     text: 'Progress bar showing completion for the current view and character', detail: '' },
    ]
  },
];
