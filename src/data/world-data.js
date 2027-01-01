window.LD = window.LD || {};

LD.HQ_STATIONS = [
    { id: 'workshop',  name: 'Workshop',            x: 190,  y: 448, maxLvl: 5, cost: [60, 115, 175, 230, 280], bonus: '+10 ATK & -6% Crafting cost per level' },
    { id: 'research',  name: 'Research Lab',        x: 370,  y: 448, maxLvl: 5, cost: [60, 115, 175, 230, 280], bonus: '+25 Max Solar & -10% Resonator cost per level' },
    { id: 'training',  name: 'Training Area',       x: 550,  y: 448, maxLvl: 5, cost: [55, 110, 165, 220, 270], bonus: '+25 Max Stamina & +6% Crit per level' },
    { id: 'medical',   name: 'Medical Station',     x: 740,  y: 448, maxLvl: 5, cost: [55, 110, 165, 220, 270], bonus: '+45 Max HP & +0.5 HP/s regen per level' },
    { id: 'reactor',   name: 'Solar Reactor',       x: 930,  y: 448, maxLvl: 5, cost: [70, 130, 195, 250, 315], bonus: '-8% Corruption & +1.2 Solar/s per level' },
    { id: 'archive',   name: 'Archive',             x: 1120, y: 448, maxLvl: 5, cost: [55, 110, 165, 220, 270], bonus: '+15% XP & +10% Chest/Loot Shards per level' },
    { id: 'defenses',  name: 'Defensive Structures',x: 1310, y: 448, maxLvl: 5, cost: [55, 110, 165, 220, 260], bonus: '+6 DEF per level & shields against hazards' }
];

LD.REGIONS = {
    solar_lab: {
        id: 'solar_lab',
        name: 'Abandoned Solar Laboratory',
        subtitle: 'Sector-09 Observatory · Fix the 3 Systems',
        dayNumber: 7,
        width: 1950,
        height: 660,
        groundY: 500,
        backgroundGroundY: 580,
        palette: { skyTop: '#100f2a', skyBot: '#211b45', sun: '#8776e3', ground: '#19182f', trim: '#6861b8', accent: '#9b8cff' },
        music: 'solar_lab',
        isSafe: true,
        spawn: { x: 110, y: 420 },
        platforms: [
            { x: 0, y: 500, w: 1950, h: 160 },
            { x: 340, y: 390, w: 220, h: 18, oneWay: true },
            { x: 760, y: 350, w: 220, h: 18, oneWay: true },
            { x: 1180, y: 390, w: 220, h: 18, oneWay: true }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 660 },
            { x: 1950, y: 0, w: 30, h: 660 }
        ],
        hazards: [],
        mechanisms: [
            {
                id: 'lab_circuit_1',
                type: 'puzzle_node',
                puzzleType: 'circuit',
                puzzleTitle: 'Repair 1/3: Solar Conduit Grid',
                x: 440, y: 332,
                flag: 'lab_fix_1',
                rewardShards: 25,
                rewardItem: 'drone_capacitor',
                label: 'Circuit Breaker Panel (Mini-Game 1/3)'
            },
            {
                id: 'lab_freq_2',
                type: 'puzzle_node',
                puzzleType: 'frequency',
                puzzleTitle: 'Repair 2/3: Resonator Wave Calibration',
                x: 870, y: 292,
                flag: 'lab_fix_2',
                rewardShards: 25,
                rewardItem: 'star_dust',
                label: 'Harmonic Resonator Tuner (Mini-Game 2/3)'
            },
            {
                id: 'lab_seq_3',
                type: 'puzzle_node',
                puzzleType: 'sequence',
                puzzleTitle: 'Repair 3/3: Auxiliary Backup Fuses',
                x: 1290, y: 332,
                flag: 'lab_fix_3',
                rewardShards: 30,
                rewardItem: 'ancient_gear',
                label: 'Backup Ignition Console (Mini-Game 3/3)'
            }
        ],
        interactables: [
            { id: 'lab_lore_1', type: 'lore', x: 640, y: 454, docId: 'doc_lab_warning', label: 'Flickering Telemetry Log' },
            { id: 'lab_observatory', type: 'lab_finale', x: 1760, y: 444, label: 'Main Observatory Terminal & Escape Pod' }
        ],
        npcs: [],
        chests: [
            { id: 'chest_lab_1', x: 240, y: 478, items: ['healing_potion', 'supply_crate'], shards: 25 }
        ],
        enemies: []
    },

    aetheris_landing: {
        id: 'aetheris_landing',
        name: 'Planet Aetheris — Verdant Landing',
        subtitle: 'A New World Beneath an Unstable Sky',
        dayNumber: 6,
        width: 2600,
        height: 680,
        groundY: 520,
        palette: { skyTop: '#16293d', skyBot: '#397378', sun: '#ff7b54', ground: '#244034', trim: '#4ade80', accent: '#38bdf8' },
        music: 'explore_forest',
        spawn: { x: 110, y: 440 },
        platforms: [
            { x: 0, y: 520, w: 2600, h: 180 },
            { x: 460, y: 430, w: 180, h: 18, oneWay: true },
            { x: 820, y: 360, w: 200, h: 18, oneWay: true },
            { x: 1320, y: 420, w: 200, h: 18, oneWay: true },
            { x: 1760, y: 340, w: 220, h: 18, oneWay: true }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 680 },
            { x: 2600, y: 0, w: 30, h: 680 }
        ],
        hazards: [],
        mechanisms: [
            {
                id: 'aeth_balance_1',
                type: 'puzzle_node',
                puzzleType: 'balance',
                puzzleTitle: 'Aetheris Gate Rune Scale',
                x: 1420, y: 362,
                flag: 'aeth_gate_open',
                rewardShards: 40,
                rewardItem: 'prism_crystal',
                label: 'Ancient Rune Scale Puzzle'
            },
            {
                id: 'aeth_prism_2',
                type: 'puzzle_node',
                puzzleType: 'prism',
                puzzleTitle: 'Starlight Prism Alignment',
                x: 1860, y: 282,
                flag: 'aeth_prism_done',
                rewardShards: 45,
                rewardItem: 'art_aether_compass',
                label: 'Refracting Prism Puzzle (Reward: Wayfinder Compass Artifact!)'
            }
        ],
        interactables: [
            { id: 'aeth_bench', type: 'crafting_bench', x: 300, y: 468, label: 'Field Crafting Bench (Craft Gear & Artifacts)' },
            { id: 'shrine_aeth', type: 'shrine', x: 1180, y: 466, label: 'Aetheris Waystone (Heal & Autosave)' },
            { id: 'portal_aeth_hq', type: 'passage', x: 2100, y: 450, targetRegion: 'hq', targetX: 140, label: 'Road: Solar Research Station (HQ)' },
            { id: 'portal_aeth_r1', type: 'passage', x: 2480, y: 450, targetRegion: 'forgotten_lands', targetX: 110, requiresFlag: 'aeth_gate_open', label: 'Enter Forgotten Lands (Solve Rune Scale Puzzle first)' }
        ],
        bouncePads: [
            { x: 1480, y: 504, w: 54, h: 16, power: 780, label: 'Mossy Spring Blossom' }
        ],
        npcs: [],
        chests: [
            { id: 'chest_aeth_1', x: 890, y: 326, items: ['supply_crate', 'slime_gel', 'prism_crystal'], shards: 35 },
            { id: 'chest_aeth_2', x: 1920, y: 306, items: ['relic_box', 'greater_potion'], shards: 50, isSecret: true }
        ],
        enemies: [
            { type: 'pip_slime',  x: 560, y: 470, uniqueId: 'pip' },
            { type: 'stray_drone', x: 760, y: 455, uniqueId: 'bzz7' }
        ],
        miniBosses: [
            { bossId: 'moss_alpha', triggerX: 1740, arenaMinX: 1520, arenaMaxX: 2040, spawnX: 1920, spawnY: 425 }
        ]
    },

    hq: {
        id: 'hq',
        name: 'Solar Research Station (HQ)',
        subtitle: 'Sanctuary & Crafting Base',
        dayNumber: 6,
        width: 1650,
        height: 640,
        groundY: 500,
        palette: { skyTop: '#161b2c', skyBot: '#333b56', sun: '#f5b942', ground: '#2a3044', trim: '#4b5578', accent: '#f5b942' },
        music: 'hq',
        isSafe: true,
        spawn: { x: 110, y: 420 },
        platforms: [
            { x: 0, y: 500, w: 1650, h: 160 },
            { x: 260, y: 380, w: 180, h: 18, oneWay: true },
            { x: 640, y: 360, w: 220, h: 18, oneWay: true },
            { x: 1030, y: 380, w: 200, h: 18, oneWay: true }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 640 },
            { x: 1650, y: 0, w: 30, h: 640 }
        ],
        hazards: [],
        mechanisms: [],
        interactables: [
            { id: 'hq_craft',   type: 'crafting_bench', x: 240, y: 444, label: 'HQ Workshop Crafting Bench' },
            { id: 'hq_console', type: 'hq_terminal', x: 830, y: 444, label: 'Station Command Terminal' },
            { id: 'hq_heal',    type: 'shrine',      x: 740, y: 444, label: 'Medical Pod (Heal & Save)' },
            { id: 'portal_hq_aeth', type: 'passage',  x: 70,  y: 430, targetRegion: 'aetheris_landing', targetX: 2040, label: 'Back: Verdant Landing' },
            { id: 'portal_r1',  type: 'passage',      x: 1530, y: 430, targetRegion: 'forgotten_lands', targetX: 120, label: 'Travel: Forgotten Lands' }
        ],
        npcs: [
            { id: 'hq_ally_pip',    x: 420,  y: 444, name: 'Pip (Ally)',  requiresFlag: 'pip_ally',    sprite: 'pip_npc',    dlg: 'pip_hq' },
            { id: 'hq_ally_bzz7',   x: 520,  y: 434, name: 'Bzz-7 (Ally)',requiresFlag: 'bzz7_ally',   sprite: 'bzz7_npc',   dlg: 'bzz7_hq' },
            { id: 'hq_ally_argos',  x: 1260, y: 420, name: 'Argos',       requiresFlag: 'argos_ally',  sprite: 'argos_npc',  dlg: 'argos_hq' },
            { id: 'hq_ally_solara', x: 960,  y: 410, name: 'Solara',      requiresFlag: 'solara_ally', sprite: 'solara_npc', dlg: 'solara_hq' },
            { id: 'hq_ally_nyx',    x: 1120, y: 420, name: 'Nyx',         requiresFlag: 'nyx_ally',    sprite: 'nyx_npc',    dlg: 'nyx_hq' }
        ],
        enemies: [],
        chests: []
    },

    forgotten_lands: {
        id: 'forgotten_lands',
        name: 'Forgotten Lands',
        subtitle: 'Overgrown Ruins of Asterion',
        dayNumber: 5,
        width: 3400,
        height: 680,
        groundY: 520,
        palette: { skyTop: '#1b2434', skyBot: '#465263', sun: '#e88b43', ground: '#2a382c', trim: '#4ade80', accent: '#7bc47f' },
        music: 'explore_forest',
        spawn: { x: 100, y: 440 },
        platforms: [
            { x: 0, y: 520, w: 3400, h: 180 },
            { x: 340, y: 430, w: 160, h: 18, oneWay: true },
            { x: 560, y: 360, w: 180, h: 18, oneWay: true },
            { x: 860, y: 420, w: 150, h: 18, oneWay: true },
            { x: 1150, y: 350, w: 200, h: 18, oneWay: true },
            { x: 1520, y: 430, w: 180, h: 18, oneWay: true },
            { x: 1780, y: 350, w: 190, h: 18, oneWay: true },
            { x: 2040, y: 280, w: 180, h: 18, oneWay: true },
            { x: 2520, y: 420, w: 140, h: 18, oneWay: true },
            { x: 2980, y: 420, w: 140, h: 18, oneWay: true }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 680 },
            { x: 3400, y: 0, w: 30, h: 680 }
        ],
        hazards: [
            { x: 1380, y: 506, w: 110, h: 14, dmg: 8, type: 'thorns', label: 'Corrupted Brambles' }
        ],
        mechanisms: [
            {
                id: 'r1_circuit_bridge',
                type: 'puzzle_node',
                puzzleType: 'circuit',
                puzzleTitle: 'Asterion Drawbridge Circuit',
                x: 920, y: 362,
                flag: 'r1_bridge_fixed',
                rewardShards: 40,
                rewardItem: 'supply_crate',
                label: 'Drawbridge Circuit Puzzle'
            },
            {
                id: 'r1_pulse_gate',
                type: 'puzzle_node',
                puzzleType: 'sequence',
                puzzleTitle: 'Asterion Override Vault',
                x: 1950, y: 460,
                rewardItem: 'control_matrix',
                flag: 'found_override_key',
                rewardShards: 50,
                label: 'Ancient Override Vault (Rune Memory Puzzle — Unlocks Argos Free Key)'
            }
        ],
        interactables: [
            { id: 'portal_hq_1', type: 'passage', x: 50,   y: 450, targetRegion: 'hq', targetX: 1460, label: 'Return to HQ' },
            { id: 'shrine_r1',   type: 'shrine', x: 1020, y: 466, label: 'Solar Waystone (Heal & Autosave)' },
            { id: 'fl_djump_shrine', type: 'ability_shrine', x: 1850, y: 294, ability: 'double_jump', label: 'Winged Crest: Learn Double Jump (Mid-Air Space)' },
            { id: 'lore_r1_1',   type: 'lore',   x: 2090, y: 234, docId: 'doc_sun_birth', label: 'Ancient Tablet (Log 01)' },
            { id: 'portal_r1_caverns', type: 'passage', x: 1680, y: 450, targetRegion: 'crystal_caverns', targetX: 200, requiresAbility: 'double_jump', label: 'Subterranean Seam: Crystal Caverns (Req: Double Jump)' },
            { id: 'portal_r1_wilds',   type: 'passage', x: 2320, y: 450, targetRegion: 'overgrown_wilds', targetX: 110, label: 'Forest Trail: The Overgrown Wilds' },
            { id: 'portal_r2',   type: 'passage', x: 3320, y: 450, targetRegion: 'ashen_desert', targetX: 110, requiresBoss: 'argos', label: 'Travel: Ashen Desert' }
        ],
        bouncePads: [
            { x: 1460, y: 504, w: 54, h: 16, power: 780, label: 'Ruined Spring Tile' }
        ],
        breakableWalls: [
            { id: 'fl_secret_wall', x: 1990, y: 170, w: 28, h: 110, label: 'Cracked Asterion Mason Wall' }
        ],
        npcs: [
            { id: 'elder_rowan', x: 250, y: 456, name: 'Elder Rowan', sprite: 'npc_elder', dlg: 'rowan_intro' }
        ],
        chests: [
            { id: 'chest_r1_1', x: 620,  y: 326, items: ['iron_greatsword', 'healing_potion', 'ancient_gear'], shards: 35 },
            { id: 'chest_r1_2', x: 2140, y: 246, items: ['amber_charm', 'relic_box'], shards: 50, isSecret: true }
        ],
        enemies: [
            { type: 'corrupted_wolf',   x: 680,  y: 480 },
            { type: 'ruin_crawler',     x: 960,  y: 480 },
            { type: 'ancient_sentinel', x: 1220, y: 460 },
            { type: 'stone_archer',     x: 1580, y: 460 },
            { type: 'corrupted_wolf',   x: 1620, y: 480 },
            { type: 'elite_warden',     x: 2240, y: 455 }
        ],
        bossTrigger: { bossId: 'argos', triggerX: 2560, arenaMinX: 2480, arenaMaxX: 3260, spawnX: 3040, spawnY: 420 }
    },

    ashen_desert: {
        id: 'ashen_desert',
        name: 'Ashen Desert',
        subtitle: 'Scorched Temples of the Sun Phoenix',
        dayNumber: 4,
        width: 3300,
        height: 680,
        groundY: 520,
        palette: { skyTop: '#331c1e', skyBot: '#8b4634', sun: '#ff6438', ground: '#4a3529', trim: '#fb923c', accent: '#ff9642' },
        music: 'explore_desert',
        spawn: { x: 100, y: 440 },
        platforms: [
            { x: 0, y: 520, w: 3300, h: 180 },
            { x: 380, y: 425, w: 170, h: 18, oneWay: true },
            { x: 640, y: 350, w: 190, h: 18, oneWay: true },
            { x: 960, y: 410, w: 160, h: 18, oneWay: true },
            { x: 1300, y: 340, w: 220, h: 18, oneWay: true },
            { x: 1640, y: 420, w: 180, h: 18, oneWay: true },
            { x: 1940, y: 330, w: 170, h: 18, oneWay: true },
            { x: 2560, y: 400, w: 160, h: 18, oneWay: true },
            { x: 2920, y: 400, w: 160, h: 18, oneWay: true }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 680 },
            { x: 3300, y: 0, w: 30, h: 680 }
        ],
        hazards: [
            { x: 780,  y: 506, w: 120, h: 14, dmg: 12, type: 'lava', label: 'Solar Flare Vent' },
            { x: 1520, y: 506, w: 100, h: 14, dmg: 12, type: 'lava', label: 'Solar Flare Vent' }
        ],
        mechanisms: [
            {
                id: 'r2_beam_node',
                type: 'puzzle_node',
                puzzleType: 'prism',
                puzzleTitle: 'Desert Sun-Mirror Temple',
                x: 1380, y: 280,
                flag: 'desert_prism_aligned',
                rewardAbility: 'solar_dash',
                rewardItem: 'prism_crystal',
                rewardShards: 50,
                label: 'Solar Prism Mirror Puzzle (Unlocks Solar Dash)'
            },
            {
                id: 'r2_melody_tune',
                type: 'puzzle_node',
                puzzleType: 'frequency',
                puzzleTitle: 'Phoenix Sanctuary Tuning',
                x: 1720, y: 362,
                flag: 'desert_song_tuned',
                rewardItem: 'supply_crate',
                rewardShards: 45,
                label: 'Phoenix Song Tuning Puzzle'
            }
        ],
        interactables: [
            { id: 'portal_r2_back', type: 'passage', x: 50,   y: 450, targetRegion: 'forgotten_lands', targetX: 3200, label: 'Back: Forgotten Lands' },
            { id: 'shrine_r2',      type: 'shrine', x: 1120, y: 466, label: 'Temple Waystone (Heal & Save)' },
            { id: 'ashen_warlord_altar', type: 'boss_altar', bossId: 'ash_warlord', x: 1450, y: 460, label: 'Ashen War Banner (Challenge Vaelkor — Ash Warlord)' },
            { id: 'portal_r2_clockwork', type: 'passage', x: 1850, y: 450, targetRegion: 'clockwork_depths', targetX: 110, label: 'Descend Hatch: Clockwork Depths' },
            { id: 'portal_r3',      type: 'passage', x: 3220, y: 450, targetRegion: 'underground_kingdom', targetX: 110, requiresBoss: 'solara', label: 'Descend: Underground Kingdom' },
            { id: 'portal_r4_shortcut', type: 'passage', x: 2150, y: 450, targetRegion: 'city_last_light', targetX: 110, requiresFlag: 'solara_ally', label: 'Phoenix Sky-Path: City of Last Light' }
        ],
        npcs: [
            { id: 'kaelen', x: 280, y: 456, name: 'Kaelen the Seeker', sprite: 'npc_scholar', dlg: 'kaelen_desert' }
        ],
        chests: [
            { id: 'chest_r2_1', x: 690,  y: 316, items: ['dune_bow', 'solar_vial', 'prism_crystal'], shards: 60 },
            { id: 'chest_r2_2', x: 1980, y: 296, items: ['sun_lance', 'spark_gauntlets', 'relic_box'], shards: 80 }
        ],
        enemies: [
            { type: 'solar_wisp',     x: 500,  y: 400 },
            { type: 'cinder_hound',   x: 740,  y: 480 },
            { type: 'ash_raider',     x: 920,  y: 460 },
            { type: 'pyre_zealot',    x: 1180, y: 460 },
            { type: 'flare_kamikaze', x: 1580, y: 380 },
            { type: 'slag_brute',     x: 2020, y: 455 },
            { type: 'solar_titan',    x: 2140, y: 440 }
        ],
        miniBosses: [
            { bossId: 'cinder_hound_lord', triggerX: 1980, arenaMinX: 1780, arenaMaxX: 2350, spawnX: 2180, spawnY: 460 }
        ],
        bossTrigger: { bossId: 'solara', triggerX: 2480, arenaMinX: 2420, arenaMaxX: 3180, spawnX: 2960, spawnY: 320 }
    },

    underground_kingdom: {
        id: 'underground_kingdom',
        name: 'Underground Kingdom',
        subtitle: 'Crystal Caverns & Forgotten Laboratories',
        dayNumber: 3,
        width: 3300,
        height: 680,
        groundY: 520,
        palette: { skyTop: '#0d0d1c', skyBot: '#1f2345', sun: '#7e6ce8', ground: '#1a2033', trim: '#38bdf8', accent: '#62d9f5' },
        music: 'explore_caves',
        spawn: { x: 100, y: 440 },
        platforms: [
            { x: 0, y: 520, w: 3300, h: 180 },
            { x: 350, y: 420, w: 170, h: 18, oneWay: true },
            { x: 620, y: 340, w: 200, h: 18, oneWay: true },
            { x: 960, y: 420, w: 180, h: 18, oneWay: true },
            { x: 1280, y: 350, w: 190, h: 18, oneWay: true },
            { x: 1600, y: 270, w: 200, h: 18, oneWay: true },
            { x: 1920, y: 410, w: 180, h: 18, oneWay: true },
            { x: 2560, y: 400, w: 150, h: 18, oneWay: true },
            { x: 2920, y: 400, w: 150, h: 18, oneWay: true }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 680 },
            { x: 3300, y: 0, w: 30, h: 680 }
        ],
        hazards: [
            { x: 1160, y: 506, w: 110, h: 14, dmg: 14, type: 'void', label: 'Void Abyss Miasma' }
        ],
        mechanisms: [
            {
                id: 'r3_crystal_grid',
                type: 'puzzle_node',
                puzzleType: 'circuit',
                puzzleTitle: 'Crystal Conduit Grid',
                x: 980, y: 362,
                flag: 'r3_crystals_lit',
                rewardItem: 'prism_crystal',
                rewardShards: 55,
                label: 'Crystal Conduit Puzzle'
            },
            {
                id: 'r3_lab_lock',
                type: 'puzzle_node',
                puzzleType: 'balance',
                puzzleTitle: 'Architects\' Archive Seal',
                x: 1660, y: 210,
                flag: 'found_sun_truth',
                rewardItem: 'sun_cipher',
                rewardAbility: 'solar_shield',
                rewardShards: 65,
                label: 'Architects\' Archive Puzzle (Unlocks Solar Shield & Sun Cipher)'
            }
        ],
        interactables: [
            { id: 'portal_r3_back', type: 'passage', x: 50,   y: 450, targetRegion: 'ashen_desert', targetX: 3100, label: 'Ascend: Ashen Desert' },
            { id: 'portal_r3_caverns', type: 'passage', x: 160, y: 450, targetRegion: 'crystal_caverns', targetX: 3320, label: 'Passage: Crystal Caverns' },
            { id: 'shrine_r3',      type: 'shrine', x: 1040, y: 466, label: 'Crystal Waystone (Heal & Save)' },
            { id: 'lore_r3_1',      type: 'lore',   x: 1750, y: 224, docId: 'doc_prisoner', label: 'Obsidian Terminal (Log 07)' },
            { id: 'portal_r3_abyss',type: 'passage', x: 3040, y: 450, targetRegion: 'the_abyss', targetX: 110, requiresBoss: 'nyx', label: 'Void Descent: The Abyss' },
            { id: 'portal_r4',      type: 'passage', x: 3220, y: 450, targetRegion: 'city_last_light', targetX: 110, requiresBoss: 'nyx', label: 'Emerge: City of the Last Light' }
        ],
        npcs: [],
        chests: [
            { id: 'chest_r3_1', x: 680,  y: 306, items: ['night_fang', 'crystal_staff', 'supply_crate'], shards: 75 },
            { id: 'chest_r3_2', x: 1960, y: 376, items: ['sentinel_helm', 'crimson_loop', 'relic_box'], shards: 95 }
        ],
        enemies: [
            { type: 'shadow_lurker',    x: 480,  y: 470 },
            { type: 'shadow_lurker',    x: 840,  y: 470 },
            { type: 'ancient_sentinel', x: 1320, y: 290 },
            { type: 'void_harbinger',   x: 2120, y: 440 }
        ],
        bossTrigger: { bossId: 'nyx', triggerX: 2480, arenaMinX: 2420, arenaMaxX: 3180, spawnX: 2950, spawnY: 420 }
    },

    city_last_light: {
        id: 'city_last_light',
        name: 'City of the Last Light',
        subtitle: 'Refugees & Factional Strife Under Crimson Skies',
        dayNumber: 2,
        width: 2800,
        height: 680,
        groundY: 520,
        palette: { skyTop: '#26141f', skyBot: '#612b38', sun: '#e33b44', ground: '#2a2a34', trim: '#f59e0b', accent: '#f5b942' },
        music: 'explore_city',
        spawn: { x: 100, y: 440 },
        platforms: [
            { x: 0, y: 520, w: 2800, h: 180 },
            { x: 420, y: 420, w: 200, h: 18, oneWay: true },
            { x: 780, y: 350, w: 220, h: 18, oneWay: true },
            { x: 1200, y: 410, w: 200, h: 18, oneWay: true },
            { x: 1620, y: 340, w: 200, h: 18, oneWay: true },
            { x: 2060, y: 420, w: 180, h: 18, oneWay: true }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 680 },
            { x: 2800, y: 0, w: 30, h: 680 }
        ],
        hazards: [
            { x: 1460, y: 506, w: 110, h: 14, dmg: 15, type: 'lava', label: 'Collapsed Conduit Fire' }
        ],
        mechanisms: [
            {
                id: 'r4_citadel_grid',
                type: 'puzzle_node',
                puzzleType: 'sequence',
                puzzleTitle: 'Citadel Defense Grid',
                x: 1280, y: 352,
                flag: 'citadel_grid_restored',
                rewardItem: 'supply_crate',
                rewardShards: 70,
                label: 'Citadel Relay Code Puzzle'
            }
        ],
        interactables: [
            { id: 'portal_r4_back', type: 'passage', x: 50,   y: 450, targetRegion: 'underground_kingdom', targetX: 3100, label: 'Back: Underground Kingdom' },
            { id: 'portal_r4_clock',type: 'passage', x: 220,  y: 450, targetRegion: 'clockwork_depths', targetX: 3420, label: 'Lift: Clockwork Depths' },
            { id: 'portal_r4_hq',   type: 'passage', x: 340,  y: 450, targetRegion: 'hq', targetX: 1460, label: 'Fast Transit: HQ' },
            { id: 'portal_r4_gard', type: 'passage', x: 460,  y: 450, targetRegion: 'royal_gardens', targetX: 3120, label: 'Bridge: The Royal Gardens' },
            { id: 'shrine_r4',      type: 'shrine', x: 640,  y: 466, label: 'Citadel Beacon (Heal & Save)' },
            { id: 'city_bench',     type: 'crafting_bench', x: 480, y: 368, label: 'Citadel Forge Bench' },
            { id: 'lore_city_ledger', type: 'lore', x: 1520, y: 354, docId: 'doc_mira_ledger', label: 'Evacuation Names on the Relay Wall' },
            { id: 'portal_r4_obs',  type: 'passage', x: 1780, y: 450, targetRegion: 'solar_observatory', targetX: 280, label: 'Skybridge: The Solar Observatory' },
            { id: 'portal_r5',      type: 'passage', x: 2700, y: 450, targetRegion: 'heart_of_sun', targetX: 110, requiresBoss: 'hollow_executioner', label: 'Ascend: Heart of the Sun' }
        ],
        npcs: [
            { id: 'commander_mira', x: 520, y: 456, name: 'Commander Mira', sprite: 'npc_commander', dlg: 'mira_city' }
        ],
        chests: [
            { id: 'chest_r4_1', x: 840,  y: 316, items: ['solar_cuirass', 'windstep_greaves', 'greater_potion'], shards: 120 },
            { id: 'chest_r4_2', x: 1690, y: 306, items: ['dawn_core_amulet', 'relic_box'], shards: 150, isSecret: true }
        ],
        enemies: [
            { type: 'ash_raider',       x: 980,  y: 460 },
            { type: 'skyline_assassin', x: 1220, y: 460 },
            { type: 'city_artillery',   x: 1460, y: 455 },
            { type: 'elite_warden',     x: 1700, y: 455 },
            { type: 'solar_titan',      x: 2150, y: 440 },
            { type: 'void_harbinger',   x: 2420, y: 440 }
        ],
        miniBosses: [
            { bossId: 'rooftop_duelist', triggerX: 1580, arenaMinX: 1360, arenaMaxX: 2040, spawnX: 1860, spawnY: 440 }
        ],
        bossTrigger: { bossId: 'hollow_executioner', triggerX: 2160, arenaMinX: 2080, arenaMaxX: 2720, spawnX: 2540, spawnY: 420 }
    },

    heart_of_sun: {
        id: 'heart_of_sun',
        name: 'Heart of the Sun',
        subtitle: 'Day 1 — The Final Hours Before Detonation',
        dayNumber: 1,
        width: 2400,
        height: 680,
        groundY: 520,
        palette: { skyTop: '#3b150e', skyBot: '#c95c24', sun: '#fff2a6', ground: '#3b241d', trim: '#fbbf24', accent: '#fff2a6' },
        music: 'boss',
        spawn: { x: 100, y: 440 },
        platforms: [
            { x: 0, y: 520, w: 2400, h: 180 },
            { x: 400, y: 420, w: 180, h: 18, oneWay: true },
            { x: 740, y: 350, w: 200, h: 18, oneWay: true },
            { x: 1200, y: 410, w: 160, h: 18, oneWay: true },
            { x: 1680, y: 410, w: 160, h: 18, oneWay: true }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 680 },
            { x: 2400, y: 0, w: 30, h: 680 }
        ],
        hazards: [
            { x: 580, y: 506, w: 120, h: 14, dmg: 18, type: 'lava', label: 'Corona Plasma' }
        ],
        mechanisms: [
            {
                id: 'r5_core_prism',
                type: 'puzzle_node',
                puzzleType: 'prism',
                puzzleTitle: 'Final Core Mirror Alignment',
                x: 820, y: 292,
                flag: 'core_mirrors_ready',
                rewardItem: 'art_solar_heart',
                rewardShards: 120,
                label: 'Final Mirror Lock (Reward: Miniature Solar Heart Artifact)'
            }
        ],
        interactables: [
            { id: 'portal_r5_back', type: 'passage', x: 50, y: 450, targetRegion: 'city_last_light', targetX: 2560, label: 'Back: City of the Last Light' },
            { id: 'portal_r5_obs',  type: 'passage', x: 140, y: 450, targetRegion: 'solar_observatory', targetX: 3200, label: 'Beam Lift: Solar Observatory' },
            { id: 'portal_r5_abyss',type: 'passage', x: 220, y: 450, targetRegion: 'the_abyss', targetX: 3320, label: 'Abyssal Stair: The Abyss' },
            { id: 'shrine_r5',      type: 'shrine', x: 320, y: 466, label: 'Core Anchor (Heal & Save)' },
            { id: 'first_light_altar', type: 'boss_altar', bossId: 'first_light', x: 1980, y: 450, requiresBoss: 'solaris_vessel', label: 'Apex Sanctuary Altar (Challenge The First Light)' },
            { id: 'final_console',  type: 'final_console', x: 2150, y: 450, requiresBoss: 'solaris_vessel', requiresArtifact: 'art_first_vow', label: 'Containment Core Console (Final Fate)' }
        ],
        npcs: [],
        chests: [
            { id: 'chest_r5_1', x: 780, y: 316, items: ['greater_potion', 'solar_vial', 'relic_box'], shards: 150 }
        ],
        enemies: [
            { type: 'solar_titan',       x: 680,  y: 440 },
            { type: 'sanctuary_paragon', x: 880,  y: 440 },
            { type: 'void_harbinger',    x: 1020, y: 440 }
        ],
        bossTrigger: { bossId: 'solaris_vessel', triggerX: 1280, arenaMinX: 1150, arenaMaxX: 2020, spawnX: 1780, spawnY: 380 }
    }
};
