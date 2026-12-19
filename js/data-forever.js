/* ═══════════════════════════════════════════════════════════════════════════
   WOW: FOREVER · THE CATALOGUE
   What there is to do at level 60, for forever.html. State lives in
   js/forever.js; this file is facts, and facts about a game that is still
   adding content. So each one carries a confidence mark:

     conf: 'forever'  confirmed for Forever by Blizzard or several Forever guides
     conf: 'classic'  1.12 / Classic Era behaviour, assumed to carry over
     conf: 'check'    sources disagree, single-sourced, or not live yet

   Ids are what the member's ticks are stored under. Renaming a title is
   free; renaming an id silently unticks it for everyone, so don't.

   Strings may use **bold** and [label](https://…) and nothing else; the
   renderer escapes the rest (see fvRich).

   Checked against the sources at the bottom on 19 December 2026, live patch
   1.60.1. When a content release lands, the raid table, the Legacy list and
   the "not in the game yet" notes are the parts that go stale first.
═══════════════════════════════════════════════════════════════════════════ */

const FOREVER = {
  updated: '19 December 2026 (patch 1.60.1)',

  /* render: a Blizzard Fan Site Kit class render in img/forever/renders/, one
     per class (the page does not ask for race). */
  classes: [
    { id: 'warrior', name: 'Warrior', color: '#C79C6E', render: 'human-warrior' },
    { id: 'paladin', name: 'Paladin', color: '#F58CBA', render: 'human-paladin' },
    { id: 'hunter', name: 'Hunter', color: '#ABD473', render: 'nightelf-hunter' },
    { id: 'rogue', name: 'Rogue', color: '#FFF569', render: 'human-rogue' },
    { id: 'priest', name: 'Priest', color: '#FFFFFF', render: 'nightelf-priest' },
    { id: 'shaman', name: 'Shaman', color: '#3F97FF', render: 'orc-shaman' },
    { id: 'mage', name: 'Mage', color: '#69CCF0', render: 'human-mage' },
    { id: 'warlock', name: 'Warlock', color: '#9482C9', render: 'gnome-warlock' },
    { id: 'druid', name: 'Druid', color: '#FF7D0A', render: 'tauren-druid' },
  ],

  /* ── THE PATH ───────────────────────────────────────────────────────────── */
  path: [
    {
      id: 'p1', title: 'Your first week at 60', sub: 'Keys, attunements and the cheap upgrades that open everything else',
      steps: [
        { id: 'p1_ding', title: 'Hit 60, and bank the **Master** class Legacy Point', note: 'Every class pays a point at 25, 45 and 60 (Novice, Experienced, Master). Then respec your Legacy perks from a levelling build to a level 60 one at your class trainer.', conf: 'forever' },
        { id: 'p1_riding', title: 'Train **Journeyman Riding** and dual spec when you can afford them', note: 'Riding is about 1,000g and the mount comes with the training, 10% off at Honored with your home city. Warlock and Paladin class mount quests grant the skill for free. Dual spec is 50g at your class trainer.', conf: 'forever' },
        { id: 'p1_hyjal', title: 'Finish the **Mount Hyjal** quest hubs', note: 'The 55-60 zone, south from Everlook through Darkwhisper Gorge. Its quests are the fastest start on **Guardians of Hyjal**, the reputation behind crafted Tier 1.', conf: 'forever' },
        { id: 'p1_satchel', title: 'Do Sebelia\'s bag chain at the Summit of Eternity', note: 'Rewards the 18-slot **Hyjal Postal Satchel** and the Hyjal Postal Clasp (5% run and swim speed).', conf: 'forever' },
        { id: 'p1_seal', title: 'Get the **Seal of Ascension** (UBRS key)', note: 'Only one person in the group needs it in Forever, but it is cheap to get while you are already in Blackrock Spire.', conf: 'forever' },
        { id: 'p1_ony', title: 'Start the **Onyxia attunement** (Drakefire Amulet)', note: 'Alliance: "Dragonkin Menace" from Helendis Riverhorn in Burning Steppes. Horde: "Blood and Thunder" from Warlord Goretooth at Kargath, through Rexxar and the Test of Skulls. Both end with Drakkisath in UBRS. The steps were revised for Forever, so do not follow a Classic guide.', conf: 'forever' },
        { id: 'p1_pix', title: 'Pick up the weekly **In Demand** quest from Pix Xizzix', note: 'Booty Bay. Rotates between Dire Maul and Blackrock and pays an Undermine Satchel (10-100g). His vendor takes the **Tarnished Undermine Reals** that every level 55+ dungeon boss drops once a day.', conf: 'forever' },
        { id: 'p1_ad', title: 'Equip the **Argent Dawn Commission** and keep it on', note: 'Every undead you kill in the Plaguelands, Scholomance and Stratholme starts paying Scourgestones. You need Honored for Tier 0.5.', conf: 'forever' },
        { id: 'p1_dmf', title: 'Save Darkmoon Faire tickets for the 1,200-ticket **Amulet** or **Orb of the Darkmoon**', note: 'A pre-raid neck or offhand for almost every class. The Faire runs one week a month.', conf: 'forever' },
      ],
    },
    {
      id: 'p2', title: 'Gearing up', sub: 'Dungeons, crafted pieces and reputations, before you raid',
      steps: [
        { id: 'p2_t0', title: 'Farm **Tier 0** in Strat, Scholo and Blackrock Spire', note: 'Helm from Darkmaster Gandling, chest from General Drakkisath, legs from Baron Rivendare. Wrists, belt and gloves are BoE, so buy them if the price is right.', conf: 'forever' },
        { id: 'p2_newdungeons', title: 'Clear **Blackmaw Hold** and **Shaper\'s Terrace**', note: 'The two new level 60 dungeons (Azshara and Un\'Goro). Most of Forever\'s new pre-raid weapons, rings and trinkets drop here.', conf: 'forever' },
        { id: 'p2_watchers', title: 'Get **The Watchers** to Friendly for your first signet', note: 'Nelanna Keeneye at Lake Kel\'Theril, Winterspring. The quest "A Ring of Gems" gives the Initiate\'s signet.', conf: 'forever' },
        { id: 'p2_spelunker', title: 'Earn **Master Spelunker**: the last boss of every level 46-60 dungeon', note: 'Sunken Temple to Shaper\'s Terrace, all three Dire Maul wings and both halves of Stratholme. A Legacy Point, and you will be farming most of them anyway.', conf: 'forever' },
        { id: 'p2_bg', title: 'Pick up the **Premier** PvP blues with Honor and Marks', note: 'No rank needed, usable from level 55, and the same items for both factions. They upgrade to epics later with rank-gated Emboldened Seals.', conf: 'forever' },
        { id: 'p2_buy', title: 'Buy, or have crafted, the BoE pieces on your list', note: 'Lionheart Helm, Devilsaur set, Robe of the Archmage, Truefaith Vestments, Arcanite Reaper, Sageblade, Legionite Glaive. See the gear section for your class.', conf: 'forever' },
        { id: 'p2_arcanum', title: 'Get a head and leg **Arcanum** from Shen\'dralar', note: 'With Zul\'Gurub not in the game, the Dire Maul librams are the best head and leg enchants you can get.', conf: 'classic' },
        { id: 'p2_mantle', title: 'Argent Dawn Revered: a **Mantle of the Dawn** on your shoulders', note: '10 Valor Tokens. +5 to a resistance, and cheap.', conf: 'forever' },
      ],
    },
    {
      id: 'p3', title: 'Raid ready', sub: 'Onyxia, Hyjal Summit and Barrow Deeps',
      steps: [
        { id: 'p3_consumes', title: 'Stock flasks, protection potions and buff food', note: 'Greater Fire Protection for Onyxia; Grilled Squid or Nightfin Soup; and the new **Natural** flasks, which only work in Hyjal and Barrow Deeps.', conf: 'forever' },
        { id: 'p3_ony', title: 'Kill **Onyxia** (40-player)', note: 'A Legacy Point the first time. Her head starts the classic turn-in quest.', conf: 'forever' },
        { id: 'p3_hyjal', title: 'Clear **Hyjal Summit** (20-player, 13 bosses)', note: 'Each boss is 275 Guardians of Hyjal reputation. All 13 is a Legacy Point.', conf: 'forever' },
        { id: 'p3_barrow', title: 'Clear **Barrow Deeps** (10-player, 8 bosses)', note: 'The last three bosses sit behind the Vord\'anaar Prison door, opened with the **Brooch of the Wardens** (The Watchers). All 8 is a Legacy Point.', conf: 'forever' },
        { id: 'p3_seedpod', title: 'Guardians of Hyjal Revered: buy the **Rousing Seed Pod**', note: '10g. Lets you wear a second crafted Tier 1 piece; without it you are limited to one.', conf: 'forever' },
        { id: 'p3_t05', title: 'Finish the **Tier 0.5** questline', note: '29 quests, roughly 600-700g with materials. Ends with Lord Valthalak in UBRS and a Legacy Point.', conf: 'forever' },
      ],
    },
    {
      id: 'p4', title: 'The long game', sub: 'What keeps a 60 busy between raid nights',
      steps: [
        { id: 'p4_prof', title: 'Take a crafting profession to 300', note: 'Legacy Points at 150, 225 and 300 in each of the six crafting professions. Rotating them across alts is 18 points account-wide.', conf: 'forever' },
        { id: 'p4_explore', title: 'Explore every zone on the map', note: 'Full exploration is one of the two Adventure Legacy Points.', conf: 'forever' },
        { id: 'p4_rank', title: 'Climb the PvP ladder to Rank 7, then 10', note: 'Ranks 3, 7, 10, 13 and 14 each give a Legacy Point. The ladder resets each 10-week season.', conf: 'forever' },
        { id: 'p4_fishing', title: 'Win a Sunday **Fishing Extravaganza**', note: 'Booty Bay, Sunday from 2 pm server time. Turn in 40 Speckled Tastyfish for the Arcanite Fishing Pole, a week as **Master Angler**, and a coin for a prize. See the fishing section.', conf: 'forever' },
        { id: 'p4_winterveil', title: 'Do the **Feast of Winter Veil** quests before 2 January', note: 'Live now in Ironforge and Orgrimmar. Gifts open on 25 December with a chance at four holiday pets.', conf: 'forever' },
      ],
    },
  ],

  /* ── LEGACY ─────────────────────────────────────────────────────────────── */
  legacy: {
    cap: 65,
    spendCap: 16,
    trackMax: 65,
    milestones: [
      { pts: 15, kind: 'Toy', name: 'Holstered Replica Ironforge Air Rifle' },
      { pts: 25, kind: 'Pet', name: 'Spectral Bear Cub' },
      { pts: 40, kind: 'Tabard', name: 'Spectral Bear Tabard' },
      { pts: 55, kind: 'Mount', name: 'Reins of the Spectral Bear' },
    ],
    notes: [
      'Points are account-wide. Each character can spend **16** of them across three perk trees, so two characters can be built differently from the same pool.',
      'Every reliable source puts the toy at **15** points (one site\'s 10 looks like a typo). The in-game Progress Track is the authority.',
      'Most characters can earn about 29 points on their own; the rest come from levelling other classes and professions. Respec perks at your class trainer for an escalating fee.',
      'Hardcore (live 4 February 2027) has its own 12 challenges. Hardcore points carry out to the account; normal points do not carry in.',
      'Rewards are claimed from **Innkeeper Wiley in Ratchet**. The track counts points earned, not points spent.',
      'Blizzard has said more points, perks and cosmetics arrive with each content release, so 65 is the launch total, not the ceiling.',
    ],
    categories: [], // filled in below
    trees: [],      // filled in below
  },

  /* ── REPUTATION ─────────────────────────────────────────────────────────── */
  reps: [
    {
      id: 'guardians_hyjal', api: ['Guardians of Hyjal'], name: 'Guardians of Hyjal', where: 'Summit of Eternity, Mount Hyjal · Rhylin Stonethorn, Aisarra Nightmeadow', tags: ['Raid prep', 'Crafting', 'New in Forever'], conf: 'forever', goal: 'Revered',
      why: 'Crafted **Tier 1** patterns and the **Rousing Seed Pod** that lets you wear two crafted tier pieces.',
      grind: 'The Mount Hyjal chain (150-200 per quest: Return to Jereman, Paying Back the Pact, The Wild King Must Die and the rest). Hyjal Summit trash counts only to Friendly; each of the 13 bosses is 275.',
      rewards: [
        { at: 'Friendly', text: 'Crafted Tier 1 leg patterns from Aisarra Nightmeadow. Each crafted piece also needs **Malleable Essence of Nature**, disenchanted from Hyjal or Barrow Deeps loot.' },
        { at: 'Honored+', text: 'The remaining crafted Tier 1 patterns: shoulders, gloves and boots (item level 61, BoE).' },
        { at: 'Revered', text: '**Rousing Seed Pod**, 10g. A second crafted tier piece.' },
        { at: 'Exalted', text: 'Guardians of Hyjal Tabard (25g).' },
      ],
      cost: 'Raid-paced. Roughly 3,500 a week from a full Hyjal clear.',
    },
    {
      id: 'watchers', api: ['The Watchers'], name: 'The Watchers', where: 'Nelanna Keeneye, Lake Kel\'Theril, Winterspring', tags: ['Raid prep', 'Mount', 'New in Forever'], conf: 'forever',
      why: 'Four lines of signet rings, the **Brooch of the Wardens** that opens the end of Barrow Deeps, and a mount.',
      grind: 'Barrow Deeps: trash to Friendly; the first five bosses give 770 each; an **Unsullied Owl Statuette** from trash is 1,500.',
      rewards: [
        { at: 'Friendly', text: 'Initiate\'s Signet (Ferocity, Vigilance, Brilliance or Resolve) from "A Ring of Gems".' },
        { at: 'Honored', text: 'Tracker\'s Signet; **Intricate Filigree** (about 200g) to assemble the Brooch of the Wardens from fragments the first five bosses drop. Datamining says Honored; Blizzard has only said "enough reputation".' },
        { at: 'Revered', text: 'Watcher\'s Signet.' },
        { at: 'Exalted', text: 'Warden\'s Signet (epic) and the **Gray Warden Saber** mount.' },
      ],
      cost: 'Raid-paced, 10-player. A good alt reputation.',
    },
    {
      id: 'argent_dawn', name: 'Argent Dawn', where: 'Miranda Breechlock, Light\'s Hope Chapel, Eastern Plaguelands', tags: ['Raid prep', 'Tier 0.5'], conf: 'forever', goal: 'Revered',
      why: '**Honored** is required for Tier 0.5, and Revered buys the shoulder enchants.',
      grind: 'Equip the **Argent Dawn Commission**. Turn in 20 Minion\'s, 10 Invader\'s or 1 Corruptor\'s Scourgestone for 25 rep and a Valor Token. Open-world undead stop at Friendly, Strat and Scholo trash at Honored; bosses count all the way. Save one-time quests until after Honored.',
      rewards: [
        { at: 'Honored', text: '**Hallowed Brazier** (starts Tier 0.5, 120g); Enchant Bracer - Healing.' },
        { at: 'Revered', text: '**Mantles of the Dawn** shoulder enchants, +5 resistance, 10 Valor Tokens each.' },
        { at: 'Exalted', text: 'Chromatic Mantle of the Dawn (25 tokens; gold cost reported as 40-45g).' },
      ],
      cost: 'Comes naturally from Strat and Scholo farming.',
    },
    {
      id: 'shendralar', name: 'Shen\'dralar', where: 'The Athenaeum, Dire Maul North', tags: ['Raid prep', 'Enchants'], conf: 'classic',
      why: 'The **head and leg Arcanums**. With Zul\'Gurub absent, they are the best head and leg enchants in the game.',
      grind: 'Libram turn-ins (one Forever guide says about 200 each) and the class book quests. Classic required "Elven Legends" first.',
      rewards: [
        { at: 'Friendly', text: 'Arcanum of Focus, Rapidity or Protection (head or leg, one per libram).' },
        { at: 'Honored+', text: 'Class trinkets and the Dire Maul tome rewards.' },
      ],
      cost: 'Librams drop in Dire Maul and sell on the auction house.',
    },
    {
      id: 'theramore_darkspear', api: ['Theramore Expeditionary Force', 'Darkspear Raiders'], name: 'Theramore Expeditionary Force / Darkspear Raiders', where: 'Darkspear Islands battleground · Bryanna Embreeze / Creeg Bothunk', tags: ['PvP', 'New in Forever', 'Legacy'], conf: 'forever',
      why: 'Epic item level 65 **shoulders and gloves** at Exalted, and a Legacy Point.',
      grind: 'Play Darkspear Islands, the new 15v15 battleground (four bases and a central flag, first to 2,000).',
      rewards: [
        { at: 'Friendly', text: 'Trinkets.' },
        { at: 'Honored', text: 'Rings and a neck (level 58).' },
        { at: 'Exalted', text: 'Theramore or Darkspear Pauldrons and Gauntlets (epic), the Battle Tabard, and **1 Legacy Point**.' },
      ],
    },
    {
      id: 'stormpike_frostwolf', api: ['Stormpike Guard', 'Frostwolf Clan'], name: 'Stormpike Guard / Frostwolf Clan', where: 'Alterac Mountains · Jekyll Flandring / Grunnda Wolfheart', tags: ['PvP', 'Mount', 'Legacy'], conf: 'forever',
      why: '**The Unstoppable Force**, **The Immovable Object**, **Lei of the Lifegiver**, the AV mount, and a Legacy Point.',
      grind: 'Alterac Valley (levels 51-60, the original 1.12 version). Since 25 November towers, graveyards, the mine and lieutenants pay more and the general less, so play the objectives.',
      rewards: [
        { at: 'Honored', text: 'Belts, cloaks and pendants.' },
        { at: 'Revered', text: 'Frostbite, Glacial Blade, Whiteout Staff, the Battle Standard.' },
        { at: 'Exalted', text: 'The Unstoppable Force, The Immovable Object, Lei of the Lifegiver, Don Julio\'s Band, the caster tomes, and the **Stormpike Battle Charger / Horn of the Frostwolf Howler** (now 200g). **1 Legacy Point.**' },
      ],
    },
    {
      id: 'league_defilers', api: ['The League of Arathor', 'The Defilers'], name: 'League of Arathor / The Defilers', where: 'Refuge Pointe / Hammerfall, Arathi Highlands', tags: ['PvP', 'Legacy'], conf: 'forever',
      why: 'The **Ironbark Staff** for casters, Highlander\'s and Defiler\'s sets, and a Legacy Point.',
      grind: 'Arathi Basin, 15v15.',
      rewards: [
        { at: 'Honored+', text: 'Highlander\'s / Defiler\'s belts, boots and shoulders (many retuned for Forever).' },
        { at: 'Exalted', text: 'Ironbark Staff, Talisman of Arathor, Sageclaw / Mindfang. **1 Legacy Point.**' },
      ],
    },
    {
      id: 'silverwing_warsong', api: ['Silverwing Sentinels', 'Warsong Outriders'], name: 'Silverwing Sentinels / Warsong Outriders', where: 'Silverwing Grove, Ashenvale / Mor\'shan Base Camp', tags: ['PvP', 'Legacy'], conf: 'forever',
      why: 'Leggings in every armor type, class bracers, and a Legacy Point.',
      grind: 'Warsong Gulch, 10v10.',
      rewards: [
        { at: 'Honored', text: 'Rings, neck and cape.' },
        { at: 'Revered', text: 'Lorekeeper\'s / Advisor\'s Staff, Outrunner\'s / Outrider\'s Bow.' },
        { at: 'Exalted', text: 'Sentinel\'s / Outrider\'s leggings (retuned), Berserker, Forest Stalker\'s, Dryad\'s and Windtalker\'s bracers, Battle Tabard. **1 Legacy Point.**' },
      ],
    },
    {
      id: 'timbermaw', api: ['Timbermaw Hold'], name: 'Timbermaw Hold', where: 'Gorn One Eye and Meilosh, Timbermaw Hold, Felwood', tags: ['Crafting', 'Enchants'], conf: 'forever',
      why: 'Safe passage to Winterspring, **Enchant Weapon - Agility**, and new Blacksmithing plans.',
      grind: 'Deadwood (Felwood) and Winterfall (Winterspring) furbolgs, 25 each; feather and bead turn-ins. New Blackmaw quests in northern Azshara, and Severed Legashi Horns to Ekkal.',
      rewards: [
        { at: 'Honored', text: 'Formula: Enchant Weapon - Agility (1H and 2H).' },
        { at: 'Revered', text: 'Enchant Shield - Law of Nature; **Plans: Bagh Nakh** and **Plans: Stormcarver** (Blacksmithing 300, new).' },
        { at: 'Exalted', text: 'Defender of the Timbermaw trinket; Mantle of the Timbermaw (changed for Forever).' },
      ],
    },
    {
      id: 'barkskin', api: ['Barkskin Burrow'], name: 'Barkskin Burrow', where: 'Dala Fairmaw, Mount Hyjal', tags: ['Crafting', 'New in Forever'], conf: 'forever',
      why: 'An 18-slot bag, a new glove enchant, and the **Alchemist\'s Stone** recipe.',
      grind: 'Starts Hostile. Deadwood furbolgs, and the repeatable "Beads for Brerufa": 8 Deadwood Tribal Beads for 150.',
      rewards: [
        { at: 'Honored', text: '**Barkskin Satchel**, 18 slots (15 beads).' },
        { at: 'Revered', text: 'Formula: Enchant Gloves - Lotus Claw.' },
        { at: 'Exalted', text: 'Recipe: Alchemist\'s Stone; Defender of the Barkskin.' },
      ],
    },
    {
      id: 'cenarion_circle', name: 'Cenarion Circle', where: 'Cenarion Hold, Silithus', tags: ['Crafting'], conf: 'forever',
      why: 'New level 60 crafted gloves, belts and boots, and resistance cloak enchants.',
      grind: 'Silithus quests (about 14,600 in total), Encrypted Twilight Texts (250), Abyssal Scepter turn-ins (500), Silithus mobs (25). The Ahn\'Qiraj routes are not live.',
      rewards: [
        { at: 'Friendly+', text: 'New patterns: Bileblister, Broodwatcher\'s, Hivethrasher\'s, Swarmtender\'s, Clutchlord\'s and more.' },
        { at: 'Honored+', text: 'Greater Fire and Nature Resistance cloak enchants; Sylvan and Gaea\'s Embrace patterns.' },
      ],
    },
    {
      id: 'supply', api: ['Azeroth Commerce Authority', 'Durotar Supply and Logistics'], name: 'Azeroth Commerce Authority / Durotar Supply and Logistics', where: 'Three Corners, Redridge / west of the Crossroads, Barrens', tags: ['Crafting', 'Mount', 'New in Forever'], conf: 'forever',
      why: 'Profession recipes you cannot get anywhere else, a toy, a pet, and the **Pack Kodo**.',
      grind: 'Fill Waylaid Crates and Craftsman\'s Writs for **Merchant\'s Favor**. Your first crate gives a Shipping Label quest worth 50.',
      rewards: [
        { at: 'Any', text: 'Recipes for 30-45 Merchant\'s Favor; Friendly 60; Honored 90+.' },
        { at: 'Honored', text: 'Greater Spellpower and Superior Intellect bracers, glove enchants, Enriched Thorium plate, the Goblin Glider; Advertising License toy (1,200 MF).' },
        { at: 'Revered', text: 'Packmule Treat (Minimule pet, 1,500 MF).' },
        { at: 'Exalted', text: 'Tabard (200 MF) and **Reins of the Pack Kodo** (6,000 MF). Profession Certification titles are 1,000 MF each at 300 skill.' },
      ],
      cost: 'Long. Merchant\'s Favor is the real gate, not the reputation.',
    },
    {
      id: 'wintersaber', name: 'Wintersaber Trainers', where: 'Rivern Frostwind, Frostsaber Rock, Winterspring', tags: ['Mount'], conf: 'forever',
      why: 'The **Winterspring Frostsaber**. Alliance only.',
      grind: 'Frostsaber Provisions and Winterfall Intrusion repeatables. A famously long grind; bring a friend and a podcast.',
      rewards: [{ at: 'Exalted', text: 'Reins of the Winterspring Frostsaber, now **200g** (it was 100g in Classic).' }],
    },
    {
      id: 'bloodsail', name: 'Bloodsail Buccaneers', where: 'Stranglethorn Vale', tags: ['Cosmetic'], conf: 'classic',
      why: 'The **Bloodsail Admiral\'s Hat**, which summons a Blood Parrot. Pure style.',
      grind: 'Starts Hated. Kill Booty Bay Bruisers (25 Bloodsail, -125 with each goblin town), then "Avast Ye, Admiral!" at Friendly with Bloodsail while Hated with Booty Bay. Repair goblin standing afterwards.',
      rewards: [{ at: 'Friendly', text: 'Bloodsail Admiral\'s Hat via "Avast Ye, Admiral!" (level 55).' }],
    },
    {
      id: 'steamwheedle', name: 'Steamwheedle towns and Powderfuse', where: 'Everlook, Booty Bay, Gadgetzan, Ratchet, Powderfuse Port', tags: ['Cosmetic', 'New in Forever'], conf: 'check',
      why: 'New vanity items: Fizzbolt\'s Fashionable Fedora, Impractical Headwarmer, Tough Guy\'s Eyepatch, Haughty Fellow\'s Monocle, a Delivery Bot.',
      grind: 'Town quests and turn-ins. Costs were not yet verified at the time of writing.',
      rewards: [{ at: 'Revered', text: 'Tough Guy\'s Eyepatch (Booty Bay), Haughty Fellow\'s Monocle (Powderfuse).' }],
    },
    {
      id: 'home_cities', name: 'Other races\' home cities', where: 'Every capital', tags: ['Mount'], conf: 'forever',
      why: 'Exalted lets you buy and ride that race\'s mounts. Honored with your own gives 10% off riding.',
      grind: 'City quests, then Runecloth donations.',
      rewards: [{ at: 'Exalted', text: 'That race\'s mounts (200g for epic).' }],
    },
    {
      id: 'thorium', api: ['Thorium Brotherhood'], name: 'Thorium Brotherhood', where: 'Lokhtos Darkbargainer, Blackrock Depths', tags: ['Crafting', 'Not live yet'], conf: 'check',
      why: 'Dark Iron and Corehound patterns, and fire resistance. Mostly waiting on Molten Core.',
      grind: 'Searing Gorge flux quests (25 each), A Binding Contract (1,000), Dark Iron Ore (10 ore for 50). The Fiery Core, Lava Core and Core Leather turn-ins need Molten Core, which is not in the game.',
      rewards: [{ at: 'Friendly+', text: 'Resist cloak enchants are usable today; most Dark Iron plans need Molten Core materials.' }],
    },
  ],

  /* ── GEAR ───────────────────────────────────────────────────────────────── */
  gear: {
    path: [
      { title: 'Blackrock Depths and Dire Maul tribute', conf: 'forever', text: 'Hand of Justice, Ironfoe and Emperor\'s Seal from Emperor Thaurissan; Dark Coffer rings and the Wand of Eternal Light. Tribute runs in Dire Maul North are the best gold-per-hour dungeon at 58-60.', cost: 'Free · your time' },
      { title: 'Level 60 dungeons and Tier 0', conf: 'forever', text: 'Stratholme, Scholomance, Lower and Upper Blackrock Spire, plus the new **Blackmaw Hold** and **Shaper\'s Terrace**. Forever caps you at **5 instance resets per hour**, so plan farms around it.', cost: 'Free · your time' },
      { title: 'Pix Xizzix and Undermine Reals', conf: 'forever', text: 'Each level 55+ dungeon boss drops Tarnished Undermine Reals once a day (the cap is 165, or 250 by some accounts). Scholomance pays about 13 a clear, Shaper\'s Terrace and LBRS about 10. Relics cost 50, cloaks and rings 75, belts 100, trinkets 125: Arcanoweave Cloak, Weakness Analyzer, Serenity Field, Cutthroat\'s Signet.', cost: 'Free · daily and weekly' },
      { title: 'BoE and crafted pieces', conf: 'forever', text: 'Buy Tier 0 wrists, belt and gloves rather than farming them. Then the crafted staples for your class. The Lionheart Helm plans are a rare world drop, so expect a premium.', cost: '50-750g depending on the piece' },
      { title: 'Reputation rewards', conf: 'forever', text: 'Watchers signets, Argent Dawn shoulder enchants, Shen\'dralar Arcanums, and the battleground Exalted items (Unstoppable Force, Ironbark Staff, Lei of the Lifegiver).', cost: 'Time, a little gold' },
      { title: 'PvP Premier set', conf: 'forever', text: 'The blue Premier class set needs no rank and works from level 55. Upgrade piece by piece with Emboldened Seals as you rank: wrists and belt at Rank 8 through helm and chest at Rank 13.', cost: 'Honor and battleground Marks' },
      { title: 'Tier 0.5', conf: 'forever', text: 'Worth it for hybrids and casters whose lists include Dungeon Set 2 pieces. Fixed fees of about **220g**; most estimates land at 600-700g with materials, over 12-20 hours.', cost: '600-700g all in' },
      { title: 'Raid: Onyxia, Hyjal Summit, Barrow Deeps', conf: 'forever', text: 'Tier 1 is 18 new sets with Season of Discovery style bonuses, from Harbinger, Sentinel and Warden tokens. Turn tokens in to **Loren Ravenlock** on Mount Hyjal, who also asks for a dungeon quest per slot (the helm wants "The Eyes of the Spire" in UBRS). Fill gaps with the crafted BoE versions of shoulders, gloves, legs and boots, a few item levels below the raid drops.', cost: 'Lockouts: Tuesday 07:00 PST (NA), Wednesday 05:00 CET (EU)' },
    ],

    bis: {
      warrior: { spec: 'Fury and Arms DPS', note: 'Hit and crit now cover all damage types, and weapon skill was replaced by **Expertise**, so 1.12 stat math does not carry over.', slots: [
        { slot: 'Head', item: 'Lionheart Helm', q: 'epic', src: 'Blacksmithing 300 (world-drop plans)' },
        { slot: 'Shoulder', item: 'Truestrike Shoulders', q: 'rare', src: 'Pyroguard Emberseer, UBRS' },
        { slot: 'Hands / Legs', item: 'Devilsaur Gauntlets and Leggings', q: 'rare', src: 'Leatherworking; the 2-piece gives hit' },
        { slot: 'Back', item: 'Cape of the Black Baron', q: 'rare', src: 'Baron Rivendare, Stratholme' },
        { slot: 'Trinket', item: 'Hand of Justice', q: 'rare', src: 'Emperor Thaurissan, BRD' },
        { slot: 'Ring', item: 'Engraved Band', q: 'rare', src: 'Quest "Blackmaw Reclamation", Blackmaw Hold' },
        { slot: 'Ranged', item: 'Deep Jungle Rifle', q: 'rare', src: 'Thunderhoof, Shaper\'s Terrace' },
        { slot: 'Two-hand', item: 'Arcanite Reaper', q: 'epic', src: 'Blacksmithing (plans from Bannok Grimaxe, LBRS)' },
      ] },
      paladin: { spec: 'Holy healing', note: 'Retribution wants Arcanite Reaper and the Soulforge pieces; Protection wants Sageblade and the Arcanoweave Cloak.', slots: [
        { slot: 'Main hand', item: 'Hammer of the Grand Crusader', q: 'rare', src: 'Balnazzar, Stratholme' },
        { slot: 'Ring', item: 'Band of Mending', q: 'rare', src: 'Balnazzar, Stratholme' },
        { slot: 'Neck', item: 'Animated Chain Necklace', q: 'rare', src: 'Ramstein the Gorger, Stratholme' },
        { slot: 'Chest', item: 'Breastplate of Salvation', q: 'epic', src: 'Blacksmithing 295' },
        { slot: 'Relic', item: 'Libram of Infusion', q: 'rare', src: 'Enchanting' },
        { slot: 'Shoulder', item: 'Soulforge Spaulders', q: 'epic', src: 'Tier 0.5 upgrade' },
      ] },
      hunter: { spec: 'Marksmanship', note: 'The Legionite Glaive is new to Forever and replaces most older stat-stick polearms.', slots: [
        { slot: 'Two-hand', item: 'Legionite Glaive', q: 'epic', src: 'Blacksmithing 295 (new in Forever)' },
        { slot: 'Ranged', item: 'Flawless Arcanite Rifle', q: 'epic', src: 'Engineering' },
        { slot: 'Shoulder', item: 'Bone Golem Shoulders', q: 'rare', src: 'Rattlegore, Scholomance' },
        { slot: 'Back', item: 'Cape of the Black Baron', q: 'rare', src: 'Baron Rivendare, Stratholme' },
        { slot: 'Feet', item: 'Windreaver Greaves', q: 'rare', src: 'Kirtonos the Herald, Scholomance' },
        { slot: 'Ring', item: 'Tarnished Elven Ring', q: 'rare', src: 'Dire Maul North tribute' },
      ] },
      rogue: { spec: 'Combat', note: 'Hit from Truestrike Shoulders and the Devilsaur set comes first; then the Tier 0.5 Darkmantle pieces.', slots: [
        { slot: 'Shoulder', item: 'Truestrike Shoulders', q: 'rare', src: 'Pyroguard Emberseer, UBRS' },
        { slot: 'Main hand', item: 'Teebu\'s Blazing Longsword', q: 'epic', src: 'World drop' },
        { slot: 'Head', item: 'Darkmantle Cap', q: 'epic', src: 'Tier 0.5 upgrade' },
        { slot: 'Wrist', item: 'Bracers of the Eclipse', q: 'rare', src: 'Prince Tortheldrin, Dire Maul West' },
        { slot: 'Ring', item: 'Blackstone Ring', q: 'rare', src: 'Princess Theradras, Maraudon' },
        { slot: 'Hands / Legs', item: 'Devilsaur Gauntlets and Leggings', q: 'rare', src: 'Leatherworking' },
      ] },
      priest: { spec: 'Holy (Shadow: Ironbark Staff, Book of the Dead, Skul\'s Ghastly Touch)', note: 'Healing gear now also gives spell power, which makes healer pieces better for damage than they were in 1.12.', slots: [
        { slot: 'Main hand', item: 'Gift of the Elven Magi', q: 'rare', src: 'Balnazzar, Stratholme' },
        { slot: 'Wand', item: 'Wand of Eternal Light', q: 'rare', src: 'Dark Coffer, BRD' },
        { slot: 'Chest', item: 'Truefaith Vestments', q: 'epic', src: 'Tailoring 285' },
        { slot: 'Neck', item: 'Jeweled Amulet of Cainwyn', q: 'rare', src: 'World drop' },
        { slot: 'Waist', item: 'Penitent\'s Cinch', q: 'rare', src: 'Pix Xizzix (Undermine Reals)' },
        { slot: 'Two-hand', item: 'Ironbark Staff', q: 'epic', src: 'Arathi Basin Exalted (Shadow)' },
      ] },
      shaman: { spec: 'Restoration (Elemental and Enhancement noted)', note: 'Enhancement: The Unstoppable Force and Manual Crowd Pummeler. Elemental: Ironbark Staff and the Five Thunders.', slots: [
        { slot: 'Neck', item: 'Lei of the Lifegiver', q: 'epic', src: 'Frostwolf / Stormpike Exalted' },
        { slot: 'Chest', item: 'Robes of the Exalted', q: 'rare', src: 'Baron Rivendare, Stratholme' },
        { slot: 'Hands', item: 'Hands of the Exalted Herald', q: 'rare', src: 'Princess Moira, BRD' },
        { slot: 'Trinket', item: 'Second Wind', q: 'rare', src: 'Golem Lord Argelmach, BRD' },
        { slot: 'Two-hand', item: 'The Unstoppable Force', q: 'epic', src: 'AV Exalted (Enhancement)' },
        { slot: 'Ring', item: 'Rune Band of Wizardry', q: 'rare', src: 'Lord Valthalak summon (Elemental)' },
      ] },
      mage: { spec: 'Fire and Frost', note: 'Sorcerer\'s Regalia (Tier 0.5) pieces slot in as you finish the questline.', slots: [
        { slot: 'Chest', item: 'Robe of the Archmage', q: 'epic', src: 'Tailoring 285' },
        { slot: 'Main hand', item: 'Sageblade', q: 'epic', src: 'Blacksmithing 295' },
        { slot: 'Off hand', item: 'Tome of the Ice Lord', q: 'rare', src: 'Alterac Valley Exalted' },
        { slot: 'Wand', item: 'Brilliant Wand', q: 'rare', src: 'Enchanting (new)' },
        { slot: 'Two-hand', item: 'Zum\'rah\'s Vexing Cane', q: 'rare', src: 'Witch Doctor Zum\'rah, Zul\'Farrak' },
      ] },
      warlock: { spec: 'Destruction', note: 'The Weakness Analyzer trinket is new to Forever and cheap through Pix Xizzix.', slots: [
        { slot: 'Chest', item: 'Robe of the Void', q: 'epic', src: 'Tailoring' },
        { slot: 'Off hand', item: 'Orb of the Darkmoon', q: 'epic', src: 'Darkmoon Faire, 1,200 tickets' },
        { slot: 'Ring', item: 'Emperor\'s Seal', q: 'rare', src: 'Emperor Thaurissan, BRD' },
        { slot: 'Ring', item: 'Don Mauricio\'s Band of Domination', q: 'rare', src: 'Darkmaster Gandling, Scholomance' },
        { slot: 'Wrist', item: 'Dryad\'s Wrist Bindings', q: 'epic', src: 'Warsong Gulch Exalted' },
        { slot: 'Trinket', item: 'Weakness Analyzer', q: 'rare', src: 'Pix Xizzix (Undermine Reals)' },
      ] },
      druid: { spec: 'Feral (Balance and Restoration noted)', note: 'Druids have four specs in Forever, Guardian included. Restoration: Gift of the Elven Magi and Living Crown. Balance: Spellweaver\'s Turban.', slots: [
        { slot: 'Two-hand', item: 'Legionite Glaive', q: 'epic', src: 'Blacksmithing 295' },
        { slot: 'Relic', item: 'Idol of the Dream', q: 'rare', src: 'Enchanting 295' },
        { slot: 'Head', item: 'Feralheart Cap', q: 'epic', src: 'Tier 0.5 upgrade' },
        { slot: 'Shoulder', item: 'Theramore Pauldrons', q: 'epic', src: 'Theramore Expeditionary Force Exalted' },
        { slot: 'Chest', item: 'Timbermaw Tunic', q: 'rare', src: 'Leatherworking' },
        { slot: 'Trinket', item: 'Behemoth Bones', q: 'rare', src: 'Blackmaw Behemoth, Blackmaw Hold' },
      ] },
    },

    t0: {
      sets: [
        { cls: 'warrior', set: 'Battlegear of Valor', t05: 'Battlegear of Heroism' },
        { cls: 'paladin', set: 'Lightforge Armor', t05: 'Soulforge Armor' },
        { cls: 'hunter', set: 'Beaststalker Armor', t05: 'Beastmaster Armor' },
        { cls: 'rogue', set: 'Shadowcraft Armor', t05: 'Darkmantle Armor' },
        { cls: 'priest', set: 'Vestments of the Devout', t05: 'Vestments of the Virtuous' },
        { cls: 'shaman', set: 'The Elements', t05: 'The Five Thunders' },
        { cls: 'mage', set: 'Magister\'s Regalia', t05: 'Sorcerer\'s Regalia' },
        { cls: 'warlock', set: 'Dreadmist Raiment', t05: 'Deathmist Raiment' },
        { cls: 'druid', set: 'Wildheart Raiment', t05: 'Feralheart Raiment' },
      ],
      slots: [
        { slot: 'Head', boss: 'Darkmaster Gandling', where: 'Scholomance' },
        { slot: 'Chest', boss: 'General Drakkisath', where: 'Upper Blackrock Spire' },
        { slot: 'Legs', boss: 'Baron Rivendare', where: 'Stratholme (Undead side)' },
        { slot: 'Shoulders', boss: 'Class-specific: Warchief Rend, The Beast, Gyth, Solakar Flamewreath (UBRS); Overlord Wyrmthalak, Gizrul (LBRS); Cannon Master Willey (Strat); Ras Frostwhisper, Jandice Barov (Scholo)', where: 'Varies by class' },
        { slot: 'Gloves', boss: 'Class-specific: Ramstein, Timmy the Cruel, Archivist Galford (Strat); War Master Voone, Vosh\'gajin (LBRS); Emberseer (UBRS); Krastinov (Scholo)', where: 'Varies · **BoE**' },
        { slot: 'Boots', boss: 'Class-specific: Kirtonos, Rattlegore (Scholo); Balnazzar, Nerub\'enkan, Maleki, Anastari (Strat); Omokk, Mother Smolderweb (LBRS)', where: 'Varies by class' },
        { slot: 'Wrist, Belt', boss: 'Trash across all five dungeons', where: 'World of the 60 dungeons · **BoE**' },
      ],
    },

    t05: {
      steps: [
        { id: 't05_req', title: 'Meet the requirements', note: 'Level 58, Argent Dawn Honored before Part 3, and a **full Tier 0 set**. The pieces are consumed: bank a second copy if you want to keep the look.' },
        { id: 't05_part1', title: 'Part 1: wrists', note: 'Deliana (Ironforge) or Mokvar (Orgrimmar). 15 Winterspring Blood samples (Alliance) or Silithus Venom samples (Horde).', cost: '20g' },
        { id: 't05_part2', title: 'Part 2: belt and gloves', note: 'Mux Manascrambler (Tanaris) builds the Ectoplasmic Distiller. Ectoplasm from Silithus, Winterspring and the Plaguelands; Magma Lord Bokk\'s core (Burning Steppes); the Fel Elemental Rod from Vi\'el (Winterspring).', cost: '80g' },
        { id: 't05_baron', title: 'Part 3: the 45-minute Baron run', note: 'The Ghost Revealer at Stratholme\'s gate reveals **Anthion Harmon**. Kill Baron Rivendare inside 45 minutes to save Ysida.' },
        { id: 't05_part3', title: 'Part 3: boots, legs and shoulders', note: '3 Dark Iron Bar, 20 Enchanted Leather, 3 Mooncloth, 4 Cured Rugged Hide; 25 Ogre Warbeads for Falrin (Dire Maul, Crescent Key); 4 Dark Rune and 8 Large Brilliant Shard. The Banner of Provocation in BRD\'s Ring of Law summons Theldren.' },
        { id: 't05_summons', title: 'Part 4: your two class summons', note: 'Brazier of Beckoning bosses: Isalien (DM East), Jarien and Sothos (Strat), Mor Grayhoof (LBRS) and Kormok (Scholo). Each class needs two of them; see the note beside this list.' },
        { id: 't05_kings', title: 'Part 4: the Three Kings of Flame', note: 'Lord Incendius, Pyroguard Emberseer, and **Executor Asharell**, new to Forever and summoned in Burning Steppes (bring five).', cost: '120g brazier' },
        { id: 't05_valthalak', title: 'Lord Valthalak, UBRS', note: '20 Bloodkelp (Alcaz Island naga), a Flask of Supreme Power and 40 Blackrock Bracers. Summoned in The Beast\'s room, 10 players max. Head and chest upgrade, and **a Legacy Point**.' },
      ],
      summons: [
        ['Druid', 'Isalien', 'Mor Grayhoof'], ['Warlock', 'Isalien', 'Kormok'], ['Hunter', 'Jarien & Sothos', 'Kormok'],
        ['Rogue', 'Jarien & Sothos', 'Isalien'], ['Mage', 'Mor Grayhoof', 'Jarien & Sothos'], ['Warrior', 'Mor Grayhoof', 'Isalien'],
        ['Paladin', 'Kormok', 'Mor Grayhoof'], ['Shaman', 'Kormok', 'Mor Grayhoof'], ['Priest', 'Kormok', 'Jarien & Sothos'],
      ],
      notes: [
        'At the end you keep a **Brazier of Invocation**, so you can summon the set bosses again for their loot.',
        'Set bonuses were reworked for Forever. Reports describe resistances at 2 pieces, regeneration at 3, a class proc at 5 and a stat bonus at 6, but treat the exact breakpoints as unconfirmed.',
        'Cost estimates vary: about 220g in fixed fees, and 600-700g all in once materials are counted.',
      ],
    },

    raids: [
      { name: 'Barrow Deeps', where: 'Entrances via Mount Hyjal, Winterspring or Blackmaw Hold', size: '10', conf: 'forever', loot: 'Eight bosses: five open in any order (Chillhowl, Khalith the Dreadspinner, Amethrax, Elder Tangleclaw, Well of Sorrow), then Ravus and Darlissa, Del\'lynar Songwood and Sonya Darkhallow behind the prison door. Umbrinoth is hidden behind Sonya. Item level 75 chase pieces. World first found a hidden bonus boss, **Umbrinoth**.', attune: 'None to enter. The last three bosses need the **Brooch of the Wardens** (The Watchers).' },
      { name: 'Hyjal Summit', where: 'Mount Hyjal', size: '20', conf: 'forever', loot: '13 bosses on branching routes, ending with the Council of Thorns. Tier 1 tokens (Shoulders: Kathris the Haunted, Chest: The Wild King, Boots: Tracker Stillwind). The Wild King also drops the **Gray Druid Moose**.', attune: 'None' },
      { name: 'Onyxia\'s Lair', where: 'Dustwallow Marsh', size: '40', conf: 'forever', loot: 'Onyxia. The Tier 1 helm token is reported but contested. Breathes on Quel\'Serrar.', attune: '**Drakefire Amulet** in your bags (revised chain; see the path above)' },
      { name: 'Molten Core, BWL, ZG, AQ, Naxxramas', where: 'Not in the game', size: '-', conf: 'check', loot: 'Blizzard says Molten Core and BWL will return "familiar but changed". A "revamped iconic raid" is on the Summer 2027 roadmap but has not been named.', attune: 'Not live' },
    ],

    legendaries: [
      { id: 'taldramir', name: 'Taldramir, the Whispering Wood', q: 'legendary', type: 'Healer staff · Forever-exclusive', conf: 'check', how: 'Forever\'s first exclusive legendary, revealed 4 November and tied to the Hyjal tier. The questline is not published; datamining points at Nythus the Dreambound or Sylvestris Dusksong and a Bough of the World Tree, plus Moonglade quests. Nobody had it at the time of writing.' },
      { id: 'quelserrar', name: 'Quel\'Serrar', q: 'epic', type: 'One-hand sword · Warrior and Paladin', conf: 'forever', how: 'Foror\'s Compendium of Dragon Slaying drops in Dire Maul (BoE). Take it to Lorekeeper Lydros, then have Onyxia breathe on the blade. Reportedly item level 65 with a reworked effect.' },
      { id: 'deathcharger', name: 'Deathcharger\'s Reins', q: 'epic', type: 'Mount', conf: 'check', how: 'Baron Rivendare, Stratholme. Classic was about 0.1-0.4%; early Forever samples look lower. Every Baron run is a lottery ticket.' },
      { id: 'ironfoe', name: 'Ironfoe', q: 'epic', type: 'One-hand mace', conf: 'forever', how: 'Emperor Thaurissan, Blackrock Depths. Extra attacks on hit; tank and DPS warriors both want it.' },
      { id: 'mc_legendaries', name: 'Thunderfury, Sulfuras, Rhok\'delar, Benediction', q: 'legendary', type: 'Not obtainable yet', conf: 'check', how: 'All need Molten Core, which is not in Forever. They may return with the Summer 2027 raid. Atiesh needs Naxxramas, which is not on the roadmap.' },
    ],
  },

  /* ── PVP ────────────────────────────────────────────────────────────────── */
  pvp: {
    notes: [
      '**Two currencies.** Rank Points set your rank and are capped each week (Rank 14 is not reachable before week 10). Honor is spendable and buys gear, capped at 25,000. A win is 100-150 Rank Points, a loss 25-35.',
      'The ladder **resets each 10-week Field of Honor season**. There is no weekly decay, and there are no arenas.',
      '**Field of Honor**: weekly PvP tasks picked up from Wizzik Dustfizz in Gadgetzan (300 Honor and 500 Rank Points a week). Weeks 4, 7 and 10 each give a Legacy Point.',
      'On PvP and RP-PvP rulesets you are always flagged; Normal and RP are flag-by-choice; Hardcore has no battlegrounds. **Call to Arms** features one battleground a week for bonus Honor and Rank Points.',
    ],
    ranks: [
      { rank: '1', title: 'Private / Scout', reward: 'Tabard' },
      { rank: '2', title: 'Corporal / Grunt', reward: 'Greater Insignia trinket' },
      { rank: '3', title: 'Sergeant', reward: 'Premier Sergeant\'s cape. **Legacy Point.**' },
      { rank: '4', title: 'Master / Senior Sergeant', reward: 'Premier Sergeant\'s Insignia neck' },
      { rank: '5', title: 'Sergeant Major / First Sergeant', reward: 'Combat healing and mana potions' },
      { rank: '6', title: 'Knight / Stone Guard', reward: 'Knight\'s Colors / Stone Guard\'s Herald tabard' },
      { rank: '7', title: 'Knight-Lieutenant / Blood Guard', reward: 'Battle Standard. **Legacy Point.**' },
      { rank: '8', title: 'Knight-Captain / Legionnaire', reward: 'Emboldened Wrist and Belt Seals (epic upgrades)' },
      { rank: '9', title: 'Knight-Champion / Centurion', reward: 'Feet Seal' },
      { rank: '10', title: 'Lieutenant Commander / Champion', reward: 'Hands Seal. **Legacy Point.**' },
      { rank: '11', title: 'Commander / Lieutenant General', reward: '**Black War mounts**, 100g' },
      { rank: '12', title: 'Marshal / General', reward: 'Legs and Shoulder Seals' },
      { rank: '13', title: 'Field Marshal / Warlord', reward: 'Head and Chest Seals. **Legacy Point.**' },
      { rank: '14', title: 'Grand Marshal / High Warlord', reward: 'Premier Grand Marshal\'s / High Warlord\'s weapons, shields and tomes. **Legacy Point.**' },
    ],
    bgs: [
      { id: 'silverwing_warsong', name: 'Warsong Gulch', icon: 'ph-flag-checkered', conf: 'forever', reps: 'Silverwing Sentinels / Warsong Outriders · 10v10', text: 'Capture the flag. Quick queues and the bracers every class wants.', rewards: 'Dryad\'s Wrist Bindings, Berserker Bracers, Sentinel\'s / Outrider\'s leggings.' },
      { id: 'league_defilers', name: 'Arathi Basin', icon: 'ph-map-trifold', conf: 'forever', reps: 'League of Arathor / The Defilers · 15v15', text: 'Five bases, resources to 2,000. The best Honor per hour for an organised group.', rewards: 'Ironbark Staff, Highlander\'s and Defiler\'s sets.' },
      { id: 'theramore_darkspear', name: 'Darkspear Islands', icon: 'ph-compass', conf: 'forever', reps: 'Theramore Expeditionary Force / Darkspear Raiders · 15v15', text: 'New in Forever: four bases and a central flag, first to 2,000. Levels 30-60.', rewards: 'Epic item level 65 shoulders and gloves at Exalted.' },
      { id: 'stormpike_frostwolf', name: 'Alterac Valley', icon: 'ph-mountains', conf: 'forever', reps: 'Stormpike Guard / Frostwolf Clan · 40v40', text: 'The original 1.12 version: kill the general. Objectives now pay more than the general does.', rewards: 'The Unstoppable Force, The Immovable Object, Lei of the Lifegiver, the AV mount.' },
    ],
    world: [
      { title: '**Gurubashi Arena**, Stranglethorn Vale', note: 'The confirmed open-world PvP objective: Rank Points and the arena chest. Ordinary world kills give Honor but no Rank Points.', conf: 'forever' },
      { title: 'Silithus Silithyst and Eastern Plaguelands towers', note: 'No Forever source confirms either. Developers have called those designs less successful than event-style world PvP.', conf: 'check' },
      { title: 'Legacy perks for PvPers', note: '**High Alert** improves stealth detection outside battlegrounds; **For Great Honor** increases Honor gains.', conf: 'forever' },
    ],
  },

  /* ── PROFESSIONS ────────────────────────────────────────────────────────── */
  professions: {
    pairs: [
      { name: 'Alchemy + Herbalism', icon: 'ph-flame', text: 'The raider\'s pick: flasks, protection potions and Transmute: Arcanite. Flask herb costs were cut on 11 December (Titans now takes 20 Gromsblood and 6 Stonescale Oil).' },
      { name: 'Engineering + Mining', icon: 'ph-hammer', text: 'Sappers, Jumper Cables XL, gadgets and the Flawless Arcanite Rifle. Forever charges 2g every two weeks to keep your Gnomish or Goblin membership.' },
      { name: 'Enchanting + a crafter', icon: 'ph-magic-wand', text: 'Steady gold from Crusader and Agility, plus Idol of the Dream and the Brilliant Wand. Pair it with Tailoring for Mooncloth robes.' },
      { name: 'Legacy hunters', icon: 'ph-sparkle', text: 'Each crafting profession pays a Legacy Point at 150, 225 and 300. Gathering and secondary skills pay none. Two crafts per character, rotated across alts, is 18 points.' },
      { name: 'The Black Market', icon: 'ph-storefront', text: 'Mister Graphed and Madam Swyndle at Powderfuse Port sell Black Lotus and Arcane Crystal at fixed prices. That caps what those materials sell for on the auction house.' },
      { name: 'Legacy profession perks', icon: 'ph-scroll', text: '**Working Overtime** (up to +20% skill-up chance), **Dedicated Study** (a daily +1 to your lowest craft), and **Luremaster** for anglers.' },
    ],
    recipes: [
      { id: 'r_lionheart', name: 'Plans: Lionheart Helm', prof: 'Blacksmithing', skill: '300 Armorsmith', q: 'epic', conf: 'check', src: 'Rare world drop from high-level mobs. One guide says the craft needs a Master Forge.', why: 'Best-in-slot plate helm for warriors and paladins. The plans traded near 1,000g at launch.' },
      { id: 'r_arcanite_reaper', name: 'Plans: Arcanite Reaper', prof: 'Blacksmithing', skill: '300', q: 'epic', conf: 'forever', src: 'Bannok Grimaxe, Lower Blackrock Spire.', why: 'Pre-raid two-hand axe. 20 Arcanite Bars.' },
      { id: 'r_bagh_nakh', name: 'Plans: Bagh Nakh and Stormcarver', prof: 'Blacksmithing', skill: '300', q: 'rare', conf: 'forever', src: 'Timbermaw Hold, Revered.', why: 'New Forever weapons.' },
      { id: 'r_dark_iron', name: 'Dark Iron plans', prof: 'Blacksmithing', skill: '295-300', q: 'epic', conf: 'check', src: 'Lokhtos Darkbargainer, Thorium Brotherhood (BRD).', why: 'Fire resistance tanking. Most need Fiery or Lava Cores, which only Molten Core drops.' },
      { id: 'r_crusader', name: 'Formula: Enchant Weapon - Crusader', prof: 'Enchanting', skill: '300', q: 'rare', conf: 'forever', src: 'Scarlet Spellbinder, Western Plaguelands (roughly 1 in 400).', why: 'The melee weapon enchant. Every warrior, paladin and rogue will pay for it.' },
      { id: 'r_agility', name: 'Formula: Enchant Weapon - Agility', prof: 'Enchanting', skill: '290', q: 'rare', conf: 'forever', src: 'Meilosh, Timbermaw Hold (Honored). One- and two-hand versions.', why: 'Rogue, hunter and feral staple.' },
      { id: 'r_fiery', name: 'Formula: Enchant Weapon - Fiery Weapon', prof: 'Enchanting', skill: '265', q: 'uncommon', conf: 'forever', src: 'Pyromancer Loregrain, Blackrock Depths.', why: 'A cheap fire proc for levelling alts and tanks.' },
      { id: 'r_supply_ench', name: 'Greater Spellpower bracer and glove enchants', prof: 'Enchanting', skill: '300', q: 'rare', conf: 'forever', src: 'Azeroth Commerce Authority / Durotar Supply, Honored (Merchant\'s Favor).', why: 'New caster enchants you cannot get anywhere else.' },
      { id: 'r_titans', name: 'Recipe: Flask of the Titans', prof: 'Alchemy', skill: '300', q: 'rare', conf: 'check', src: 'Databases list General Drakkisath (UBRS, about 4.5%); one guide lists Pix Xizzix for 50 Undermine Reals. Distilled Wisdom and Supreme Power share the uncertainty.', why: 'Raid flasks, and very good gold.' },
      { id: 'r_natural_flasks', name: 'Natural flasks (Accuracy, Aggression, Precision, Swiftness)', prof: 'Alchemy', skill: '300', q: 'rare', conf: 'forever', src: 'Quest "Friendly Advice".', why: 'New Forever raid flasks. They only work in Mount Hyjal, Hyjal Summit and Barrow Deeps.' },
      { id: 'r_arcanite', name: 'Recipe: Transmute Arcanite', prof: 'Alchemy', skill: '275', q: 'uncommon', conf: 'forever', src: 'Alchemist Pestlezugg, Gadgetzan (needs a Philosopher\'s Stone).', why: 'Arcanite for Reapers, Lionheart Helms and rifles. Daily cooldown gold.' },
      { id: 'r_mongoose', name: 'Recipe: Elixir of the Mongoose', prof: 'Alchemy', skill: '280', q: 'uncommon', conf: 'forever', src: 'Jadefire Rogues (Felwood), Legashi Rogues (Azshara).', why: '+25 Agility and +2% crit. Physical DPS staple.' },
      { id: 'r_gfpp', name: 'Recipe: Greater Fire Protection Potion', prof: 'Alchemy', skill: '290', q: 'uncommon', conf: 'forever', src: 'Blackrock Spire trash.', why: 'Onyxia prep, and every fire fight after.' },
      { id: 'r_major_mana', name: 'Recipe: Major Mana Potion', prof: 'Alchemy', skill: '295', q: 'uncommon', conf: 'check', src: 'Darkmaster Gandling, Scholomance (single source).', why: 'Healer staple. Now uses a Crystal Vial.' },
      { id: 'r_supply_alch', name: 'Major Frenzy Potion and Elixir of the Grizzly', prof: 'Alchemy', skill: '300', q: 'rare', conf: 'forever', src: 'Supply factions, 240 Merchant\'s Favor each.', why: 'New Forever consumables.' },
      { id: 'r_mooncloth', name: 'Pattern: Mooncloth', prof: 'Tailoring', skill: '230-250', q: 'uncommon', conf: 'check', src: 'Qia, Everlook, Winterspring. Sources disagree on the skill level.', why: 'Mooncloth for Tier 0.5 and the robes. A 4-day cooldown at a moonwell.' },
      { id: 'r_devilsaur', name: 'Pattern: Devilsaur Gauntlets and Leggings', prof: 'Leatherworking', skill: '265 / 290', q: 'rare', conf: 'check', src: 'Rare drop; one guide says limited supply from Nergal in Un\'Goro. Leather from Un\'Goro devilsaurs.', why: 'Physical DPS pre-raid hit set.' },
      { id: 'r_timbermaw_lw', name: 'Timbermaw patterns (Warbear, Might of the Timbermaw)', prof: 'Leatherworking', skill: '275-300', q: 'rare', conf: 'forever', src: 'Timbermaw Hold vendor, Friendly to Revered.', why: 'Feral and hunter pre-raid pieces.' },
      { id: 'r_cenarion_lw', name: 'Cenarion Circle patterns and cloak enchants', prof: 'Leatherworking', skill: '300', q: 'rare', conf: 'forever', src: 'Aendel Windspear, Cenarion Hold, Silithus.', why: 'New level 60 crafted gloves, belts and boots; Greater Fire and Nature Resistance cloaks.' },
      { id: 'r_crafted_t1', name: 'Crafted Tier 1 patterns', prof: 'Tailoring / LW / BS', skill: '300', q: 'epic', conf: 'forever', src: 'Aisarra Nightmeadow, Guardians of Hyjal (Friendly and up). Needs Malleable Essence of Nature: 5 for legs, 3 for other slots.', why: 'Item level 61 BoE shoulders, gloves, legs and boots for every class.' },
      { id: 'r_steam_tonk', name: 'Schematic: Steam Tonk Controller', prof: 'Engineering', skill: '275', q: 'uncommon', conf: 'forever', src: 'Darkmoon Faire, 40 tickets.', why: 'A toy, and a shared one now that collections are account-wide.' },
      { id: 'r_glider', name: 'Ultralight Goblin Glider, Loot-A-Rang, Gnomish Army Knife', prof: 'Engineering', skill: '300', q: 'rare', conf: 'forever', src: 'Supply factions, 270-360 Merchant\'s Favor.', why: 'New Forever gadgets.' },
      { id: 'r_whimsyfin', name: 'Recipe: Savory Whimsyfin Delight', prof: 'Cooking', skill: '85', q: 'common', conf: 'forever', src: 'Forever\'s take on Savory Deviate Delight, cooked from Whimsyfin fish.', why: 'Turns you into an orc ninja or pirate. Essential.' },
    ],
  },

  /* ── FISHING ────────────────────────────────────────────────────────────── */
  fishing: [
    { name: 'Stranglethorn Fishing Extravaganza', icon: 'ph-trophy', conf: 'forever', text: 'Every **Sunday from 2 pm** server time, Riggle Bassbait in Booty Bay. Since 13 November many anglers can win each week (one guide says the first 250): bring 40 Speckled Tastyfish for the **Arcanite Fishing Pole**, the **Master Angler** title for a week, and an Extravagant Extravaganza Coin. Tastyfish expire after 4 hours, and Stranglethorn fish escape below about 225 skill.' },
    { name: 'What the coin and the spare fish buy', icon: 'ph-fish', conf: 'check', text: 'The coin picks one of the **Hook of the Master Angler** (frenzy-fish form, water breathing, +25% swim), **Surfer Shoes** (walk on water for 5 minutes), the Master Angler\'s Fishing Hat, an Empty Fish Bucket or the **Bitter Baitling** pet. Jang also pays a prize per 5 Tastyfish. Guides describe the split between the two slightly differently.' },
    { name: 'Fishbot 5000 and the rare catches', icon: 'ph-star', conf: 'forever', text: 'Keefer\'s Angelfish for the **Lucky Fishing Hat**; Brownell\'s Blue Striped Racer for **Nat Pagle\'s Extreme Anglin\' Boots**; Dezian Queenfish for **High Test Eternium Fishing Line**. Or trade each for 3 Tastyfish.' },
    { name: 'Nat Pagle, Angler Extreme', icon: 'ph-compass', conf: 'forever', text: 'Tidefury Cove, Dustwallow Marsh. Catch the Misty Reed Mahi Mahi, Sar\'theris Striker, Feralas Ahi and Savage Coast Blue Sailfin to learn Artisan Fishing.' },
    { name: 'Camp gear: Rack and Hut', icon: 'ph-house-line', conf: 'check', text: 'New in Forever: Find Fish shows pools on the minimap. The **Fishing Rack** (140) gives everyone an hour of uncommon fish and lures; the **Fishing Hut** (300) an hour of rare-fish access. Blueprint sources were not yet documented.' },
    { name: 'Fish that pay', icon: 'ph-coins', conf: 'classic', text: '**Stonescale Eel** becomes Stonescale Oil for Flask of the Titans and the Tier 0.5 chain. **Darkwater Clams** can hold Black Pearls. Trophy fish now sell by weight: the 103 lb Mightfish fetches over a gold. Buff food at 60: **Grilled Squid** and **Nightfin Soup**.' },
  ],

  /* ── COLLECTIONS ────────────────────────────────────────────────────────── */
  collect: [
    { id: 'c_spectral_bear', kind: 'Mount', name: 'Reins of the Spectral Bear', q: 'epic', icon: 'ph-sparkle', conf: 'forever', src: 'Legacy reward track, 55 points.', flavor: 'It remembers every adventurer who came before.' },
    { id: 'c_gray_moose', kind: 'Mount', name: 'Gray Druid Moose', q: 'epic', icon: 'ph-leaf', conf: 'forever', src: 'The Wild King, Hyjal Summit.' },
    { id: 'c_warden_saber', kind: 'Mount', name: 'Gray Warden Saber', q: 'epic', icon: 'ph-moon-stars', conf: 'forever', src: 'The Watchers, Exalted.' },
    { id: 'c_deathcharger', kind: 'Mount', name: 'Deathcharger\'s Reins', q: 'epic', icon: 'ph-skull', conf: 'check', src: 'Baron Rivendare, Stratholme. Very rare; early Forever samples look rarer than Classic\'s 0.1-0.4%.' },
    { id: 'c_frostsaber', kind: 'Mount', name: 'Winterspring Frostsaber', q: 'epic', icon: 'ph-snowflake', conf: 'forever', src: 'Wintersaber Trainers, Exalted, 200g. Alliance.' },
    { id: 'c_av_mount', kind: 'Mount', name: 'Stormpike Battle Charger / Frostwolf Howler', q: 'epic', icon: 'ph-mountains', conf: 'forever', src: 'Alterac Valley reputation, Exalted, 200g.' },
    { id: 'c_black_war', kind: 'Mount', name: 'Black War mount', q: 'epic', icon: 'ph-shield-check', conf: 'forever', src: 'PvP Rank 11, 100g.' },
    { id: 'c_pack_kodo', kind: 'Mount', name: 'Reins of the Pack Kodo', q: 'epic', icon: 'ph-package', conf: 'forever', src: 'Supply factions, Exalted plus 6,000 Merchant\'s Favor.' },
    { id: 'c_galestrider', kind: 'Mount', name: 'Galestrider', q: 'rare', icon: 'ph-wind', conf: 'forever', src: 'Genn Fairweather, Zephras Isle. 20g, or 200g for the swift version.' },
    { id: 'c_spectral_cub', kind: 'Pet', name: 'Spectral Bear Cub', q: 'rare', icon: 'ph-paw-print', conf: 'forever', src: 'Legacy reward track, 25 points. Claimed from Innkeeper Wiley in Ratchet.' },
    { id: 'c_crimson_whelp', kind: 'Pet', name: 'Tiny Crimson Whelpling', q: 'rare', icon: 'ph-flame', conf: 'forever', src: 'Wetlands whelps, very rare. Whelplings are no longer soulbound, so the auction house is an option.' },
    { id: 'c_dark_whelp', kind: 'Pet', name: 'Dark Whelpling', q: 'rare', icon: 'ph-flame', conf: 'forever', src: 'Scalding Whelps (Badlands) or Searing Whelps (Dustwallow).' },
    { id: 'c_emerald_whelp', kind: 'Pet', name: 'Tiny Emerald Whelpling', q: 'rare', icon: 'ph-leaf', conf: 'forever', src: 'Dreaming Whelps, Swamp of Sorrows.' },
    { id: 'c_azure_whelp', kind: 'Pet', name: 'Tiny Azure Whelpling', q: 'rare', icon: 'ph-snowflake', conf: 'forever', src: 'Cobalt whelps, Winterspring.' },
    { id: 'c_hyacinth', kind: 'Pet', name: 'Hyacinth Macaw', q: 'rare', icon: 'ph-bird', conf: 'forever', src: 'Bloodsail Warlocks and Swashbucklers, Stranglethorn Vale. One of the rarest drops in the game.' },
    { id: 'c_worg_smolderweb', kind: 'Pet', name: 'Worg Carrier and Smolderweb Carrier', q: 'rare', icon: 'ph-paw-print', conf: 'forever', src: 'Kibler, Lower Blackrock Spire (level 59 quests).' },
    { id: 'c_minfernal', kind: 'Pet', name: 'Minfernal', q: 'rare', icon: 'ph-fire', conf: 'forever', src: 'Immolatus, Felwood. New in Forever.' },
    { id: 'c_grubthor', kind: 'Pet', name: 'Spawn of Grubthor', q: 'rare', icon: 'ph-bug', conf: 'forever', src: 'Grubthor, Silithus. New in Forever.' },
    { id: 'c_jubling', kind: 'Pet', name: 'Jubling', q: 'rare', icon: 'ph-beer-stein', conf: 'forever', src: 'Two Dark Iron Ale Mugs from Plugger Spazzring, Blackrock Depths.' },
    { id: 'c_gustjumper', kind: 'Pet', name: 'Musical Gustjumper', q: 'rare', icon: 'ph-music-notes', conf: 'forever', src: 'A secret: /sing to a frog on Zephras Isle.' },
    { id: 'c_slime', kind: 'Pet', name: 'Excitable Slime', q: 'rare', icon: 'ph-drop', conf: 'forever', src: 'Another secret: /dance with Boyle in the Undercity.' },
    { id: 'c_bitter_baitling', kind: 'Pet', name: 'Bitter Baitling', q: 'rare', icon: 'ph-fish', conf: 'forever', src: 'Jang, Fishing Extravaganza, for an Extravaganza Coin.' },
    { id: 'c_mech_chicken', kind: 'Pet', name: 'Mechanical Chicken', q: 'rare', icon: 'ph-gear', conf: 'forever', src: 'The OOX escort chain, Feralas.' },
    { id: 'c_winterveil_pets', kind: 'Pet', name: 'Winter Veil pets', q: 'rare', icon: 'ph-gift', conf: 'forever', src: 'Gaily Wrapped Present, opened from 25 December: Father Winter\'s Helper, Winter\'s Little Helper, Tiny Snowman or Winter Reindeer. Event ends 2 January.' },
    { id: 'c_air_rifle', kind: 'Toy', name: 'Holstered Replica Ironforge Air Rifle', q: 'rare', icon: 'ph-crosshair', conf: 'forever', src: 'Legacy reward track, 15 points.' },
    { id: 'c_scarlet_hearth', kind: 'Toy', name: 'Scarlet Hearthstone', q: 'rare', icon: 'ph-house-line', conf: 'forever', src: 'High General Abbendis, Tyr\'s Hand, Eastern Plaguelands.' },
    { id: 'c_alcaz', kind: 'Toy', name: 'Alcaz Operative Insignia', q: 'rare', icon: 'ph-mask-happy', conf: 'forever', src: 'Spare The Questioner in Alcaz Prison, then find six Fractured Insignias in Moonbrook. A Defias disguise.' },
    { id: 'c_travelers_symbols', kind: 'Toy', name: 'Traveler\'s Symbols', q: 'rare', icon: 'ph-map-pin', conf: 'forever', src: 'The Rugged Traveler on a ledge east of BRD\'s Ring of Law, quest "Ever After".' },
    { id: 'c_dartol', kind: 'Toy', name: 'Replica Dartol\'s Rod of Transformation', q: 'rare', icon: 'ph-magic-wand', conf: 'forever', src: 'Ashenvale. Furbolg form, usable across your account.' },
    { id: 'c_galloping', kind: 'Toy', name: 'Gift of Galloping', q: 'rare', icon: 'ph-horse', conf: 'check', src: 'A goblin on the Riverglades coast, 150g. +10% mount speed for 15 days.' },
    { id: 'c_orb_deception', kind: 'Toy', name: 'Orb of Deception', q: 'rare', icon: 'ph-eye', conf: 'forever', src: 'World drop. Look like the other faction.' },
    { id: 'c_centaur_banner', kind: 'Toy', name: 'Centaur Banner Deployment Device', q: 'rare', icon: 'ph-flag-banner', conf: 'forever', src: 'Gelkis or Magram reputation, Desolace.' },
    { id: 'c_steam_tonk', kind: 'Toy', name: 'Steam Tonk Controller', q: 'uncommon', icon: 'ph-game-controller', conf: 'forever', src: 'Engineering, schematic from the Darkmoon Faire.' },
    { id: 'c_snowmaster', kind: 'Toy', name: 'Snowmaster 9000', q: 'rare', icon: 'ph-snowflake', conf: 'forever', src: 'Schematic from a Winter Veil Ticking Present.' },
    { id: 'c_admiral_hat', kind: 'Cosmetic', name: 'Bloodsail Admiral\'s Hat', q: 'rare', icon: 'ph-anchor', conf: 'classic', src: 'Bloodsail Buccaneers, "Avast Ye, Admiral!". Summons a Blood Parrot.' },
    { id: 'c_spectral_tabard', kind: 'Cosmetic', name: 'Spectral Bear Tabard', q: 'epic', icon: 'ph-shield-star', conf: 'forever', src: 'Legacy reward track, 40 points.' },
    { id: 'c_dmf_trinket', kind: 'Cosmetic', name: 'Darkmoon card decks', q: 'epic', icon: 'ph-cards', conf: 'check', src: 'Beasts, Elementals, Portals and Warlords decks drop and trade (Aces from The Beast, Gandling and King Gordok). Guides disagree on whether Professor Thaddeus Paleo takes the turn-ins yet.' },
  ],

  /* ── SIDE QUESTS ────────────────────────────────────────────────────────── */
  quests: [
    { id: 'q_quelserrar', name: 'The Forging of Quel\'Serrar', where: 'Dire Maul, then Onyxia\'s Lair', q: 'epic', conf: 'forever', text: 'Foror\'s Compendium of Dragon Slaying, Lorekeeper Lydros, and a dragon\'s breath to temper the blade.', reward: 'Quel\'Serrar (warriors and paladins)' },
    { id: 'q_ta_shkal', name: 'Ta\'shkal and Mystmane', where: 'Mount Hyjal · Zephras Isle', q: 'rare', conf: 'forever', text: 'Two hidden hunter tames: Ta\'shkal, a level 57 cat in Hyjal\'s fel pools (a fel-stained figurine and a Lonely Lantern), and the Mystmane bear on Zephras Isle.', reward: 'Unique hunter pets' },
    { id: 'q_red_bag', name: 'The Red Bag chain', where: 'Tanaris · level 55', q: 'uncommon', conf: 'forever', text: 'A hidden chain that starts with a red bag that should not be where it is.', reward: 'A free 16-slot bag and Sun Shades' },
    { id: 'q_krol_dok', name: 'Krol\'dok Battlegear', where: 'Krol\'dok Stronghold', q: 'rare', conf: 'check', text: 'A Forever secret set that turns you into an ogre.', reward: 'An ogre transformation' },
    { id: 'q_library', name: 'Library Books', where: 'All over Azeroth', q: 'rare', conf: 'check', text: 'Lost books hidden across the world (38 or 40, depending on the guide). Return them to Garion Wendell or Owen Thadd.', reward: 'Rewards at 10, 20 and 25 books, ending with the **Truthseeker\'s Bow**' },
    { id: 'q_dawn_waker', name: 'The Dawn Waker', where: 'Dire Maul · needs Quel\'Serrar in the group', q: 'epic', conf: 'check', text: 'A Forever secret chain that guides only partly document. Bring a notebook, and a friend with Quel\'Serrar.', reward: 'Reported: the Eluvi\'tor twin blade and the Shen\'dorei Wisp pet' },
    { id: 'q_unsolved', name: 'The unsolved ones', where: 'Mount Hyjal, the Riverglades, and a map', q: 'epic', conf: 'check', text: '"Study the Well" in Hyjal, a Stone Key in the Riverglades, and the Bloody Map were all still open puzzles in mid-December.', reward: 'Nobody knows yet' },
    { id: 'q_strahnbrad', name: 'The Strahnbrad Mystery', where: 'Alterac Mountains', q: 'uncommon', conf: 'forever', text: 'One of Forever\'s new secrets in the ruins of Strahnbrad.', reward: 'See for yourself' },
    { id: 'q_coldflame', name: 'The Coldflame Saber', where: 'Mage only', q: 'rare', conf: 'forever', text: 'A Forever-only mage secret.', reward: 'Coldflame Saber' },
    { id: 'q_serpent_form', name: 'Druid serpent form', where: 'Wailing Caverns', q: 'rare', conf: 'forever', text: 'A druid secret buried in the Caverns.', reward: 'A serpent travel form' },
    { id: 'q_class_mount', name: 'Dreadsteed or Charger', where: 'Warlock or Paladin class quest', q: 'epic', conf: 'forever', text: 'The classic epic class mount chains. Since 25 November they also grant Journeyman Riding, worth 1,000g.', reward: 'Epic class mount and the riding skill' },
    { id: 'q_tirion', name: 'Of Forgotten Memories and In Dreams', where: 'Western and Eastern Plaguelands', q: 'rare', conf: 'classic', text: 'The Tirion Fordring chain, ending with the Scarlet Crusade\'s Grand Crusader in Stratholme.', reward: 'Mark of Fordring, a pre-raid staple' },
    { id: 'q_green_hills', name: 'The Green Hills of Stranglethorn', where: 'Stranglethorn Vale', q: 'uncommon', conf: 'classic', text: 'Collect every page of Hemet Nesingwary\'s book. A rite of passage even at 60.', reward: 'Nostalgia, and a little gold' },
    { id: 'q_felwood', name: 'Cleansing Felwood', where: 'Felwood', q: 'uncommon', conf: 'classic', text: 'The corrupted plant quests and the Winterfall Runner. Timbermaw reputation along the way.', reward: 'Salve, Cenarion items, Timbermaw rep' },
    { id: 'q_winterveil', name: 'Feast of Winter Veil', where: 'Ironforge and Orgrimmar · until 2 January', q: 'rare', conf: 'forever', text: 'Treats for Greatfather Winter, You\'re a Mean One (the Abominable Greench, Alterac), and Metzen the Reindeer. Gifts open on 25 December.', reward: 'Holiday pets, the Snowmaster 9000 schematic, Winter Hats, Mistletoe' },
  ],

  sources: [
    { label: 'Blizzard: the Legacy system', url: 'https://worldofwarcraft.blizzard.com/en-us/news/24307383' },
    { label: 'Warcraft Wiki: WoW Forever', url: 'https://warcraft.wiki.gg/wiki/WoW_Forever' },
    { label: 'Warcraft Wiki: Forever toys', url: 'https://warcraft.wiki.gg/wiki/Forever_toys' },
    { label: 'Wowhead: Legacy rewards', url: 'https://www.wowhead.com/forever/guide/legacy-system-overview-rewards' },
    { label: 'Maxroll: Legacy system', url: 'https://maxroll.gg/wow-forever/news/wow-forevers-legacy-system-rewards-progress-across-your-account' },
    { label: 'Warcraft Tavern: Dungeon Set 2', url: 'https://www.warcrafttavern.com/forever/guides/dungeon-set-2-quests/' },
    { label: 'Warcraft Tavern: PvP ranks', url: 'https://www.warcrafttavern.com/forever/guides/pvp-ranks-honor/' },
    { label: 'Warcraft Tavern: Darkmoon Faire', url: 'https://www.warcrafttavern.com/forever/guides/darkmoon-faire/' },
    { label: 'Warcraft Tavern: Winter Veil', url: 'https://www.warcrafttavern.com/forever/guides/feast-of-winter-veil/' },
    { label: 'Method: Guardians of Hyjal', url: 'https://www.method.gg/wow-forever/guardians-of-hyjal-reputation-guide-and-all-item-rewards-in-wow-forever' },
    { label: 'Method: The Watchers', url: 'https://www.method.gg/wow-forever/the-watchers-reputation-guide-and-all-reputation-rewards-in-wow-forever' },
    { label: 'Method: Argent Dawn', url: 'https://www.method.gg/wow-forever/argent-dawn-reputation-guide-in-wow-forever-how-to-earn-rep-all-argent-dawn-items' },
    { label: 'Method: the PvP ranking system', url: 'https://www.method.gg/wow-forever/new-pvp-ranking-system-explained-in-world-of-warcraft-forever' },
    { label: 'Method: supply factions', url: 'https://www.method.gg/wow-forever/azerorth-commerce-authority-and-durotar-supply-and-logistics-reputation-guide' },
    { label: 'Method: itemization changes', url: 'https://www.method.gg/wow-forever/itemization-updates-in-world-of-warcraft-forever-expertise-spell-damage-more' },
    { label: 'Icy Veins: Taldramir', url: 'https://www.icy-veins.com/wow-forever/news/taldramir-the-whispering-wood-is-wow-forevers-first-exclusive-legendary-weapon/' },
    { label: 'WarcraftMaps: what to do at 60', url: 'https://warcraftmaps.com/guides/what-to-do-at-60' },
    { label: 'Blizzard: Forever raids now live', url: 'https://worldofwarcraft.blizzard.com/news/24320506/world-of-warcraft-forever-raids-now-live' },
    { label: 'Blizzard: how PvP progression works', url: 'https://worldofwarcraft.blizzard.com/en-us/news/24303316/how-pvp-progression-in-world-of-warcraft-forever-works' },
    { label: 'Blizzard: what\'s next panel', url: 'https://worldofwarcraft.blizzard.com/en-us/news/24303862/world-of-warcraft-forever-whats-next-panel-recap' },
    { label: 'Warcraft Wiki: Legacy Challenges', url: 'https://warcraft.wiki.gg/wiki/Legacy_Challenges' },
    { label: 'Warcraft Tavern: Legacy', url: 'https://www.warcrafttavern.com/forever/guides/legacy/' },
    { label: 'Method: Undermine Reals', url: 'https://www.method.gg/wow-forever/tarnished-undermine-reals-in-wow-forever-how-to-farm-them-and-all-items' },
    { label: 'Method: Fishing Extravaganza', url: 'https://www.method.gg/wow-forever/stranglethorn-fishing-extravaganza-in-wow-forever-what-it-is-how-to-win' },
    { label: 'Umbral Market: Forever secrets', url: 'https://umbralmarket.com/forever/secrets' },
    { label: 'WarcraftMaps: secrets', url: 'https://warcraftmaps.com/secrets' },
  ],
};

/* ── LEGACY: the 65 launch challenges ─────────────────────────────────────────
   Classes and tradeskills are regular (three tiers across nine classes and six
   crafts), so they are built here as matrices the page draws as a grid. The
   ids are spelled out by the loop, not derived from the titles, so a renamed
   title can never untick anyone. 27 + 18 + 12 + 2 + 3 + 3 = 65. */
(function buildLegacy(L) {
  const tier = (id, name, note) => ({ id, name, note });
  const classTiers = [tier('25', 'Novice', '25'), tier('45', 'Experienced', '45'), tier('60', 'Master', '60')];
  const craftTiers = [tier('150', 'Journeyman', '150'), tier('225', 'Expert', '225'), tier('300', 'Artisan', '300')];
  const crafts = [
    ['alchemy', 'Alchemist'], ['blacksmithing', 'Blacksmith'], ['enchanting', 'Enchanter'],
    ['engineering', 'Engineer'], ['leatherworking', 'Leatherworker'], ['tailoring', 'Tailor'],
  ];

  L.categories = [
    {
      id: 'classes', name: 'Classes', icon: 'ph-users-three', note: 'One point for reaching 25, 45 and 60 on each class.',
      matrix: {
        cols: classTiers.map((t) => `${t.name} · ${t.note}`),
        rows: FOREVER.classes.map((c) => ({ label: c.name, color: c.color, ids: classTiers.map((t) => `lg_${c.id}_${t.id}`) })),
      },
      challenges: FOREVER.classes.flatMap((c) => classTiers.map((t) => ({ id: `lg_${c.id}_${t.id}`, title: `${t.name} ${c.name}`, pts: 1 }))),
    },
    {
      id: 'tradeskills', name: 'Tradeskills', icon: 'ph-hammer', note: 'Crafting professions only: gathering, Cooking, Fishing and First Aid pay nothing.',
      matrix: {
        cols: craftTiers.map((t) => `${t.name} · ${t.note}`),
        rows: crafts.map(([id, who]) => ({ label: who, ids: craftTiers.map((t) => `lg_${id}_${t.id}`) })),
      },
      challenges: crafts.flatMap(([id, who]) => craftTiers.map((t) => ({ id: `lg_${id}_${t.id}`, title: `${t.name} ${who}`, pts: 1 }))),
    },
    {
      id: 'pvp', name: 'PvP', icon: 'ph-crosshair', note: 'Not available on Hardcore. Higher ranks open as the season progresses.',
      challenges: [
        { id: 'lg_rank3', title: 'Reach Rank 3', pts: 1 },
        { id: 'lg_rank7', title: 'Reach Rank 7', pts: 1 },
        { id: 'lg_rank10', title: 'Reach Rank 10', pts: 1 },
        { id: 'lg_rank13', title: 'Reach Rank 13', pts: 1 },
        { id: 'lg_rank14', title: 'Reach Rank 14', pts: 1 },
        { id: 'lg_av', title: 'Master of Alterac Valley', note: 'Exalted with Stormpike Guard or Frostwolf Clan.', pts: 1 },
        { id: 'lg_ab', title: 'Master of Arathi Basin', note: 'Exalted with the League of Arathor or the Defilers.', pts: 1 },
        { id: 'lg_wsg', title: 'Master of Warsong Gulch', note: 'Exalted with the Silverwing Sentinels or Warsong Outriders.', pts: 1 },
        { id: 'lg_dsi', title: 'Master of Darkspear Islands', note: 'Exalted with the Theramore Expeditionary Force or Darkspear Raiders.', pts: 1 },
        { id: 'lg_foh4', title: 'Field of Honor, week 4', pts: 1 },
        { id: 'lg_foh7', title: 'Field of Honor, week 7', pts: 1 },
        { id: 'lg_foh10', title: 'Field of Honor, week 10', pts: 1 },
      ],
    },
    {
      id: 'raids', name: 'Raids', icon: 'ph-castle-turret', note: 'Live since 9 December.',
      challenges: [
        { id: 'lg_lair', title: 'Conqueror of the Lair', note: 'Kill Onyxia.', pts: 1 },
        { id: 'lg_wilds', title: 'Conqueror of the Wilds', note: 'All 13 Hyjal Summit bosses.', pts: 1 },
        { id: 'lg_deeps', title: 'Conqueror of the Deeps', note: 'All 8 Barrow Deeps bosses. A credit bug was fixed on 17 December; the point arrives on your next full clear.', pts: 1 },
      ],
    },
    {
      id: 'dungeons', name: 'Dungeons', icon: 'ph-skull', note: 'Kill the final boss of every dungeon in the band. The Stockade does not count.',
      challenges: [
        { id: 'lg_spelunk1', title: 'Novice Spelunker', note: 'Ragefire Chasm or Hall of Thanes, Wailing Caverns, Shadowfang Keep, Ruins of Lordaeron, Deadmines, Excavation Site.', pts: 1 },
        { id: 'lg_spelunk2', title: 'Experienced Spelunker', note: 'City of Dalaran, Blackfathom Deeps, Gnomeregan, The Drowned City, all four Scarlet Monastery wings, Razorfen Kraul, Krol\'dok Stronghold.', pts: 1 },
        { id: 'lg_spelunk3', title: 'Master Spelunker', note: 'Razorfen Downs to Shaper\'s Terrace: Uldaman, Zul\'Farrak, Maraudon, Alcaz Prison, Sunken Temple, BRD, Blackmaw Hold, LBRS, UBRS, Scholomance, both Stratholmes, all three Dire Maul wings.', pts: 1 },
      ],
    },
    {
      id: 'adventure', name: 'Adventure', icon: 'ph-compass',
      challenges: [
        { id: 'lg_explorer', title: 'Explorer', note: 'All 43 zones, Mount Hyjal, Shen\'dralas and the Riverglades included.', pts: 1 },
        { id: 'lg_valthalak', title: 'Lord Valthalak Laid to Rest', note: 'Finish the Tier 0.5 questline.', pts: 1 },
      ],
    },
  ];

  L.trees = [
    { name: 'Professions', icon: 'ph-hammer', perks: [
      '**Working Overtime** (5): up to +20% chance of a skill-up',
      '**Bountiful Harvest** (5): more scarce materials when gathering',
      '**Performance Bonus** (3): 15% chance of double Merchant\'s Favor',
      '**Luremaster** (2): 50% chance of an extra fish while lured',
      '**Master Chef** (5): 50% chance of an extra cooked dish',
      '**Bartering** (2): 10% off vendor prices',
      '**Dedicated Study** (1): +1 to your lowest tradeskill once a day, or Elemental Essences when all are maxed',
    ] },
    { name: 'Adventure', icon: 'ph-compass', perks: [
      '**Well Rested** (5): +20% rested experience',
      '**Thrill of Adventure** (5): 5% health and mana on a kill, open world',
      '**Talented** (5): talents from level 5',
      '**High Alert** (2): better stealth detection outside battlegrounds',
      '**Field Guide** (3): camp cooldowns 25% shorter',
      '**Field Medicine** (2): bandage debuff 10 seconds shorter',
      '**Frequent Flier** (1): flights 50% cheaper and 20% faster',
    ] },
    { name: 'Resourcefulness', icon: 'ph-coins', perks: [
      '**The Quick and the Dead** (2): faster corpse runs',
      '**Reinforce** (5): 40% less durability lost on death',
      '**Gourmand** (3): food buffs roughly doubled',
      '**Diplomat** (5): +10% reputation from all sources',
      '**For Great Honor** (5): +10% Honor',
      '**Permanence** (2): long buffs last longer',
      '**Reagent Economy** (1): no class reagents',
    ] },
  ];

  L.build = 'A common level 60 raider build with 16 points: Gourmand 3, Reinforce 5, The Quick and the Dead 2, Reagent Economy 1, Permanence 2, Diplomat 3. Move points into Diplomat for a reputation push or For Great Honor for a PvP season. Rows open at 5 and 10 points spent in a tree.';
})(FOREVER.legacy);

/* ── MILESTONES: every goal broken into the steps that make it ───────────────
   A track is one thing worth finishing (a raid, a dungeon, an attunement, a
   profession, the PvP ladder) and its steps are what you tick on the way.
   Steps with `auto` are ticked by a Battle.net refresh: `boss` (and `alt`
   spellings) by a kill in the encounter journal, `skill`/`at` by profession
   skill, `rank` by the PvP rank. Everything else is ticked by hand.
   Step ids are permanent: renaming a boss must never untick anyone. */
(function buildTracks(F) {
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  // A track whose steps are boss kills.
  const bosses = (id, title, section, conf, note, names, extra) => ({
    id, title, section, conf, note, ...(extra || {}),
    steps: names.map((n) => {
      const [name, opts] = Array.isArray(n) ? n : [n, {}];
      return { id: `${id}_${slug(opts.key || name)}`, title: name, note: opts.note, bonus: opts.bonus, auto: { boss: opts.boss || name, alt: opts.alt } };
    }),
  });

  const raids = [
    bosses('rd_ony', 'Onyxia\'s Lair', 'raids', 'forever', '40 players. Drakefire Amulet in your bags. A Legacy Point the first time.', ['Onyxia'], { legacy: 'lg_lair', size: '40' }),
    bosses('rd_hyjal', 'Hyjal Summit', 'raids', 'forever', '20 players. Bandalar opens three wings you can clear in any order; all three open the Rootspire finale. Each kill is 275 Guardians of Hyjal reputation; all 13 is a Legacy Point.', [
      ['Bandalar', { note: 'The Rootspire. Opens all three wings.', alt: ['Bandalar, Summit Guardian', 'Summit Guardian'] }],
      ['Ancient of Decay', { note: 'Verdant Labyrinth (east)' }],
      ['Time-Lost Battalion', { note: 'Verdant Labyrinth. Three commanders in one fight.' }],
      ['Sylvestris Dusksong', { note: 'Verdant Labyrinth' }],
      ['Old Gloomlurker', { note: 'Undergrove (north)' }],
      ['Gharalis the Abyssal', { note: 'Undergrove' }],
      ['Kathris the Haunted', { note: 'Undergrove. Tier 1 shoulder token.', alt: ['Kathris'] }],
      ['Anara Chillwind', { note: 'Southern Peaks (south)' }],
      ['Elder Minderel', { note: 'Southern Peaks' }],
      ['Tracker Stillwind', { note: 'Southern Peaks. Tier 1 boot token.' }],
      ['Council of Thorns', { note: 'Rootspire finale, once all three wings are clear.' }],
      ['Nythus the Dreambound', { note: 'Drops the Twisted Bough of the World Tree, which starts Taldramir.' }],
      ['The Wild King', { note: 'The last boss. Tier 1 chest token and the rare Gray Druid Moose.' }],
    ], { legacy: 'lg_wilds', size: '20', expect: 13 }),
    bosses('rd_barrow', 'Barrow Deeps', 'raids', 'forever', '10 players. Five bosses open in any order; three more behind the Vord\'anaar Prison door, which the Brooch of the Wardens opens. All 8 is a Legacy Point; Umbrinoth is a hidden bonus and does not count.', [
      'Chillhowl', ['Khalith the Dreadspinner', { note: 'Fought with Broodweaver Arrax.' }], 'Amethrax', 'Elder Tangleclaw', 'Well of Sorrow',
      ['Ravus and Darlissa', { note: 'Behind the prison door.', alt: ['Ravus & Darlissa'] }],
      ['Del\'lynar Songwood', { note: 'Behind the prison door.' }],
      ['Sonya Darkhallow', { note: 'The last of the eight.' }],
      ['Umbrinoth', { note: 'Hidden: resurrect Sonya with a class resurrection, talk to her and follow the passage she opens.', bonus: true }],
    ], { legacy: 'lg_deeps', size: '10', expect: 8 }),
  ];

  const dungeons = [
    bosses('dg_brd', 'Blackrock Depths', 'dungeons', 'classic', 'Emperor Thaurissan drops Hand of Justice, Ironfoe and Emperor\'s Seal. Lord Incendius is one of the Three Kings of Flame for Tier 0.5.', [
      'High Interrogator Gerstahn', 'Lord Roccor', 'Houndmaster Grebmar', ['Ring of Law', { note: 'One of six arena champions.' }],
      'Pyromancer Loregrain', 'Lord Incendius', 'Warder Stilgiss', 'Fineous Darkvire', 'Bael\'Gar', 'General Angerforge',
      'Golem Lord Argelmach', 'Hurley Blackbreath', 'Phalanx', 'Ribbly Screwspigot', 'Plugger Spazzring', 'Ambassador Flamelash',
      ['The Seven', { alt: ['Doom\'rel'] }], 'Magmus',
      ['Princess Moira Bronzebeard', { key: 'moira' }], ['Emperor Dagran Thaurissan', { key: 'thaurissan' }],
    ]),
    bosses('dg_lbrs', 'Lower Blackrock Spire', 'dungeons', 'classic', 'Tier 0 shoulders, gloves and boots for several classes, and the Arcanite Reaper plans from Bannok Grimaxe.', [
      'Highlord Omokk', 'Shadow Hunter Vosh\'gajin', 'War Master Voone', 'Mother Smolderweb', 'Urok Doomhowl', 'Quartermaster Zigris',
      'Halycon', 'Gizrul the Slavener', 'Overlord Wyrmthalak',
    ]),
    bosses('dg_ubrs', 'Upper Blackrock Spire', 'dungeons', 'classic', 'The Tier 0 chest from Drakkisath, and the end of both Onyxia attunements.', [
      'Pyroguard Emberseer', 'Solakar Flamewreath', 'Goraluk Anvilcrack', ['Warchief Rend Blackhand', { alt: ['Gyth'] }], 'The Beast', 'General Drakkisath',
    ]),
    bosses('dg_scholo', 'Scholomance', 'dungeons', 'classic', 'The Tier 0 helm from Gandling. About 13 Undermine Reals a clear.', [
      'Kirtonos the Herald', 'Jandice Barov', 'Rattlegore', 'Marduk Blackpool', 'Vectus', 'Ras Frostwhisper', 'Instructor Malicia',
      'Doctor Theolen Krastinov', 'Lorekeeper Polkelt', 'The Ravenian', 'Lord Alexei Barov', 'Lady Illucia Barov', 'Darkmaster Gandling',
    ]),
    bosses('dg_strat_live', 'Stratholme: Live side', 'dungeons', 'classic', 'Balnazzar and the Scarlet side. Archivist Galford for Tier 0 gloves.', [
      'The Unforgiven', 'Timmy the Cruel', 'Cannon Master Willey', 'Archivist Galford', ['Balnazzar', { alt: ['Grand Crusader Dathrohan'] }],
    ]),
    bosses('dg_strat_ud', 'Stratholme: Undead side', 'dungeons', 'classic', 'Baron Rivendare: Tier 0 legs and the Deathcharger\'s Reins lottery. The 45-minute run is part of Tier 0.5.', [
      'Magistrate Barthilas', 'Nerub\'enkan', 'Baroness Anastari', 'Maleki the Pallid', 'Ramstein the Gorger', 'Baron Rivendare',
    ]),
    bosses('dg_dme', 'Dire Maul: East', 'dungeons', 'classic', 'Alzzin the Wildshaper, and Isalien for Tier 0.5.', [
      'Pusillin', 'Zevrim Thornhoof', 'Hydrospawn', 'Lethtendris', 'Alzzin the Wildshaper',
    ]),
    bosses('dg_dmw', 'Dire Maul: West', 'dungeons', 'classic', 'Shen\'dralar reputation and the library. Lorekeeper Lydros starts Quel\'Serrar.', [
      'Tendris Warpwood', 'Illyanna Ravenoak', 'Magister Kalendris', 'Immol\'thar', 'Prince Tortheldrin',
    ]),
    bosses('dg_dmn', 'Dire Maul: North', 'dungeons', 'classic', 'Leave the guards alive for a tribute run: the best gold per hour at 58-60.', [
      'Guard Mol\'dar', 'Stomper Kreeg', 'Guard Fengus', 'Guard Slip\'kik', 'Captain Kromcrush', 'Cho\'Rush the Observer', 'King Gordok',
    ]),
    bosses('dg_blackmaw', 'Blackmaw Hold', 'dungeons', 'forever', 'New level 55-60 dungeon, west of Timbermaw Hold in Azshara. Every boss drops a Blackmaw Pouch; Varrox\'s room holds a Barrow Deeps portal. Guides disagree on the order of the middle bosses.', [
      'Impaan the Imprisoner', 'Withermaw', 'Bonesnout the Unbroken',
      ['Unbound Spirit', { note: 'Talk to Elder Bramblesnap to start it.' }],
      'Elder Shaman Bloodmane',
      ['Blackmaw Behemoth', { note: 'With Clawbert. Behemoth Bones.', alt: ['Clawbert', 'Clawbert and Blackmaw Behemoth'] }],
      ['Varrox Bleakhoof', { note: 'The last boss.' }],
    ]),
    bosses('dg_shaper', 'Shaper\'s Terrace', 'dungeons', 'forever', 'New level 58-60 dungeon above Marshal\'s Refuge, Un\'Goro. Non-linear: four console bosses, each summoned with 15 Power Crystals of its colour, unlock Nanaya. About 10 Undermine Reals a clear.', [
      ['Cinder', { note: 'Red crystals.' }], ['Bolt', { note: 'Yellow crystals.' }],
      ['Snowtalon', { note: 'Blue crystals; panel behind the waterfall at the Tribunal of Ages.' }], ['Vitrix', { note: 'Green crystals; Regrowth Vestibule.' }],
      ['Nanaya', { note: 'The titan watcher, once all four consoles are done.' }],
      ['Thunderhoof', { note: 'Optional. Deep Jungle Rifle.', bonus: true }],
      ['Titanosaur', { note: 'Optional; far west on the Path of the Shaper.', bonus: true }],
      ['Izha\'Rel and Tor\'Rel', { note: 'Optional pair.', bonus: true, alt: ['Izha\'Rel', 'Tor\'Rel'] }],
      ['Venomridge', { note: 'Optional.', bonus: true }],
      ['Direhorn Matriarch', { note: 'Optional.', bonus: true }],
    ]),
  ];

  const attune = [
    { id: 'at_ony_a', title: 'Onyxia attunement (Alliance)', section: 'attune', conf: 'forever', faction: 'Alliance',
      note: 'The Classic chain, unchanged in Forever: 16 quests from level 48. Several Blackrock Depths runs, then UBRS. The amulet only has to be in your bags.', steps: [
        { id: 'at_ony_a_start', title: '"Dragonkin Menace": Helendis Riverhorn, Morgan\'s Vigil, Burning Steppes' },
        { id: 'at_ony_a_masters', title: '"The True Masters": Solomon, Bolvar, Lady Prestor, Maxwell and Ragged John (six parts)' },
        { id: 'at_ony_a_windsor', title: 'Find Marshal Windsor in the BRD Detention Block' },
        { id: 'at_ony_a_note', title: '"A Crumpled Up Note" and "A Shred of Hope": Argelmach and Angerforge, BRD', auto: { boss: 'General Angerforge' } },
        { id: 'at_ony_a_jailbreak', title: '"Jail Break!": escort Windsor out of BRD' },
        { id: 'at_ony_a_masquerade', title: '"The Great Masquerade": escort Windsor into Stormwind Keep' },
        { id: 'at_ony_a_eye', title: '"The Dragon\'s Eye": Haleh, Mazthoril, Winterspring' },
        { id: 'at_ony_a_drakk', title: 'Kill General Drakkisath (UBRS) and take his blood to Haleh', auto: { boss: 'General Drakkisath' } },
        { id: 'at_ony_a_amulet', title: 'Receive the **Drakefire Amulet**' },
      ] },
    { id: 'at_ony_h', title: 'Onyxia attunement (Horde)', section: 'attune', conf: 'forever', faction: 'Horde',
      note: 'Classic\'s chain with a new opener, "Blood and Thunder". 15 quests from level 55: LBRS, then UBRS.', steps: [
        { id: 'at_ony_h_start', title: '"Blood and Thunder": Warlord Goretooth, Kargath, Badlands' },
        { id: 'at_ony_h_lbrs', title: '"Warlord\'s Command": Omokk, Voone, Wyrmthalak and the Blackrock documents, LBRS', auto: { boss: 'Overlord Wyrmthalak' } },
        { id: 'at_ony_h_rend', title: '"Eitrigg\'s Wisdom" and "For The Horde!": Warchief Rend\'s head, UBRS', auto: { boss: 'Warchief Rend Blackhand' } },
        { id: 'at_ony_h_rexxar', title: 'Find Rexxar in Desolace, then Myranda the Hag in Western Plaguelands' },
        { id: 'at_ony_h_eyes', title: '"Oculus Illusions": 20 Black Dragonspawn Eyes, Blackrock Spire' },
        { id: 'at_ony_h_ember', title: '"Emberstrife": his den in the Wyrmbog, wearing the amulet' },
        { id: 'at_ony_h_skulls', title: '"The Test of Skulls": Scryer, Somnus, Chronalis and Axtroz' },
        { id: 'at_ony_h_drakk', title: 'Kill General Drakkisath (UBRS) and take his blood to Rexxar', auto: { boss: 'General Drakkisath' } },
        { id: 'at_ony_h_amulet', title: 'Receive the **Drakefire Amulet**' },
      ] },
    { id: 'at_brooch', title: 'Brooch of the Wardens', section: 'attune', conf: 'forever',
      note: 'Opens the Vord\'anaar Prison door, Barrow Deeps. One holder per raid is enough, so guides funnel all five shards to one player. Each shard drops once per boss per week.', steps: [
        { id: 'at_brooch_chill', title: 'Corrupted Chillhowl Shard (Chillhowl)', auto: { boss: 'Chillhowl' } },
        { id: 'at_brooch_dread', title: 'Corrupted Dreadspinner Shard (Khalith)', auto: { boss: 'Khalith the Dreadspinner' } },
        { id: 'at_brooch_ameth', title: 'Corrupted Amethrax Shard (Amethrax)', auto: { boss: 'Amethrax' } },
        { id: 'at_brooch_tangle', title: 'Corrupted Tangleclaw Shard (Elder Tangleclaw)', auto: { boss: 'Elder Tangleclaw' } },
        { id: 'at_brooch_sorrow', title: 'Corrupted Sorrowful Shard (Well of Sorrow)', auto: { boss: 'Well of Sorrow' } },
        { id: 'at_brooch_gem', title: 'Combine them into the Corrupted Gemstone; take it to Thera Duskwhisper, Winterspring' },
        { id: 'at_brooch_rep', title: 'The Watchers to Honored', rep: { id: 'watchers', at: 'Honored' } },
        { id: 'at_brooch_mats', title: '"Secret of the Barrow Deeps": 2 Arcanite Bar, 1 Greater Eternal Essence, 1 Intricate Filigree (Nelanna Keeneye)' },
        { id: 'at_brooch_made', title: 'Receive the **Brooch of the Wardens**' },
      ] },
    { id: 'at_seal', title: 'Seal of Ascension (UBRS key)', section: 'attune', conf: 'classic',
      note: 'Only one person in the group needs it in Forever. Starts with Vaelan, just inside Lower Blackrock Spire.', steps: [
        { id: 'at_seal_start', title: 'Take the Unadorned Seal of Ascension from Vaelan' },
        { id: 'at_seal_omokk', title: 'Gemstone of Spirestone: Highlord Omokk', auto: { boss: 'Highlord Omokk' } },
        { id: 'at_seal_voone', title: 'Gemstone of Smolderthorn: War Master Voone', auto: { boss: 'War Master Voone' } },
        { id: 'at_seal_wyrm', title: 'Gemstone of Bloodaxe: Overlord Wyrmthalak', auto: { boss: 'Overlord Wyrmthalak' } },
        { id: 'at_seal_forge', title: 'Forge the seal on a Wyrmcult dragon (Emberstrife, Wyrmbog)' },
      ] },
  ];

  const crafts = ['Alchemy', 'Blacksmithing', 'Enchanting', 'Engineering', 'Leatherworking', 'Tailoring'];
  const others = ['Herbalism', 'Mining', 'Skinning', 'Cooking', 'First Aid', 'Fishing'];
  const tiers = [[75, 'Apprentice'], [150, 'Journeyman'], [225, 'Expert'], [300, 'Artisan']];
  const professions = [...crafts, ...others].map((p) => ({
    id: `pf_${slug(p)}`, title: p, section: 'professions', conf: 'forever', craft: crafts.includes(p),
    note: crafts.includes(p) ? 'Each of 150, 225 and 300 is a Legacy Point.' : 'Pays no Legacy Points, but feeds the crafts that do.',
    steps: tiers.map(([at, name]) => ({
      id: `pf_${slug(p)}_${at}`, title: `${name} ${p} (${at})`, auto: { skill: p, at },
      legacy: crafts.includes(p) && at >= 150 ? `lg_${slug(p)}_${at}` : undefined,
    })),
  }));

  const pvp = [{
    id: 'pv_ladder', title: 'The PvP ladder', section: 'pvp', conf: 'forever',
    note: 'Ranks reset each 10-week Field of Honor season. A refresh reads your current rank.',
    steps: F.pvp.ranks.map((r) => ({
      id: `pv_rank_${r.rank}`, title: `Rank ${r.rank}: ${r.title}`, note: r.reward, auto: { rank: Number(r.rank) },
      legacy: ['3', '7', '10', '13', '14'].includes(r.rank) ? `lg_rank${r.rank}` : undefined,
    })),
  }, {
    id: 'pv_foh', title: 'Field of Honor season', section: 'pvp', conf: 'forever',
    note: 'Weekly tasks from Wizzik Dustfizz, Gadgetzan. Weeks 4, 7 and 10 each give a Legacy Point.',
    steps: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((w) => ({
      id: `pv_foh_${w}`, title: `Week ${w}`, legacy: [4, 7, 10].includes(w) ? `lg_foh${w}` : undefined,
    })),
  }];

  const gear = [{
    id: 'g_t0', title: 'Tier 0 (Dungeon Set 1)', section: 't0', conf: 'classic',
    note: 'A full set is the entry ticket to Tier 0.5, and the pieces are consumed by it.',
    steps: [
      { id: 't0_head', title: 'Head: Darkmaster Gandling, Scholomance' },
      { id: 't0_shoulders', title: 'Shoulders: a class-specific boss (see the table)' },
      { id: 't0_chest', title: 'Chest: General Drakkisath, UBRS' },
      { id: 't0_wrist', title: 'Wrists: trash in the five 60 dungeons (BoE)' },
      { id: 't0_hands', title: 'Gloves: a class-specific boss (BoE)' },
      { id: 't0_waist', title: 'Belt: trash in the five 60 dungeons (BoE)' },
      { id: 't0_legs', title: 'Legs: Baron Rivendare, Stratholme' },
      { id: 't0_feet', title: 'Boots: a class-specific boss (see the table)' },
    ],
  }, {
    id: 'lgd_quelserrar', title: 'Quel\'Serrar', section: 'legend', conf: 'forever',
    note: 'Warriors and paladins. The Classic chain. Forever guides do not say whether Lydros asks for anything extra, so read his quest text before you raid.',
    steps: [
      { id: 'qs_book', title: 'Loot or buy **Foror\'s Compendium of Dragon Slaying** (very rare, Dire Maul, tradeable)' },
      { id: 'qs_lydros', title: 'Return it to the Athenaeum: Lorekeeper Lydros, Dire Maul West (Crescent Key)' },
      { id: 'qs_mats', title: '"The Forging of Quel\'Serrar": take the **Unfired Ancient Blade**' },
      { id: 'qs_breath', title: 'Drop the blade where Onyxia breathes fire, and loot the Heated Ancient Blade', auto: { boss: 'Onyxia' } },
      { id: 'qs_corpse', title: 'Use it on Onyxia\'s corpse before she is skinned (Treated Ancient Blade)' },
      { id: 'qs_done', title: 'Return to Lydros for **Quel\'Serrar** and 200 Shen\'dralar reputation' },
    ],
  }, {
    id: 'lgd_taldramir', title: 'Taldramir, the Whispering Wood', section: 'legend', conf: 'check',
    note: 'Healer staff for priests, shamans and druids. The first three steps are confirmed in game; the rest is datamined, and nobody has reported finishing it yet.',
    steps: [
      { id: 'tal_bough', title: 'Twisted Bough of the World Tree from Nythus the Dreambound, Hyjal Summit', auto: { boss: 'Nythus the Dreambound' } },
      { id: 'tal_noruu', title: 'Equip it and talk to Noruu at the Mount Hyjal inn: "Saturated Power"' },
      { id: 'tal_seed', title: 'Seed of the World Tree from the bottom of the Well of Eternity (bring water breathing)' },
      { id: 'tal_dreamers', title: '"Communing with Dreamers", "The Book Thief", "Make a Deal": Elaren Stargrove, Moonglade' },
      { id: 'tal_archimonde', title: 'Archimonde\'s Fall, a solo scenario (datamined)' },
      { id: 'tal_vessels', title: 'Six profession vessels from 300-skill crafters (datamined)' },
      { id: 'tal_ritual', title: 'The moonwell ritual and the Un\'Goro pylons (datamined)' },
      { id: 'tal_wildking', title: 'Kill The Wild King, then the final quest (datamined)', auto: { boss: 'The Wild King' } },
    ],
  }, {
    id: 'fi_pagle', title: 'Nat Pagle, Angler Extreme', section: 'fishing', conf: 'forever',
    note: 'Tidefury Cove, Dustwallow Marsh. Four rare fish teach Artisan Fishing.',
    steps: [
      { id: 'fi_mahi', title: 'Misty Reed Mahi Mahi (Swamp of Sorrows)' },
      { id: 'fi_striker', title: 'Sar\'theris Striker (Desolace)' },
      { id: 'fi_ahi', title: 'Feralas Ahi (Feralas)' },
      { id: 'fi_sailfin', title: 'Savage Coast Blue Sailfin (Stranglethorn Vale)' },
      { id: 'fi_artisan', title: 'Turn them in and learn **Artisan Fishing**', auto: { skill: 'Fishing', at: 226 } },
    ],
  }];

  F.trackSections = [
    { id: 'raids', name: 'Raid bosses', icon: 'ph-castle-turret' },
    { id: 'dungeons', name: 'Dungeons', icon: 'ph-skull' },
    { id: 'attune', name: 'Attunements', icon: 'ph-key' },
    { id: 't0', name: 'Tier 0', icon: 'ph-shield' },
    { id: 'legend', name: 'Legendaries', icon: 'ph-sword' },
    { id: 'professions', name: 'Professions', icon: 'ph-hammer' },
    { id: 'pvp', name: 'PvP', icon: 'ph-crosshair' },
    { id: 'fishing', name: 'Fishing', icon: 'ph-fish' },
  ];
  F.tracks = [...raids, ...dungeons, ...attune, ...gear, ...professions, ...pvp];
})(FOREVER);
