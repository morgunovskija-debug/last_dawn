window.LD = window.LD || {};

LD.HQ_STATIONS = [
    { id: 'workshop',  name: 'Workshop',            x: 190,  y: 448, maxLvl: 3, cost: [40, 90, 160],   bonus: '+6 ATK per level; unlock item upgrades' },
    { id: 'research',  name: 'Research Lab',        x: 370,  y: 448, maxLvl: 3, cost: [45, 95, 170],   bonus: '+15 Max Solar & reduces Resonator cost' },
    { id: 'training',  name: 'Training Area',       x: 550,  y: 448, maxLvl: 3, cost: [40, 85, 150],   bonus: '+15 Max Stamina & +4% Crit per level' },
    { id: 'medical',   name: 'Medical Station',     x: 740,  y: 448, maxLvl: 3, cost: [35, 80, 140],   bonus: '+25 Max HP & free full heal at HQ' },
    { id: 'reactor',   name: 'Solar Reactor',       x: 930,  y: 448, maxLvl: 3, cost: [60, 120, 200],  bonus: 'Reduces Solar Corruption & powers HQ' },
    { id: 'archive',   name: 'Archive',             x: 1120, y: 448, maxLvl: 3, cost: [40, 90, 160],   bonus: 'Reveals hidden secrets & XP +10%/lvl' },
    { id: 'defenses',  name: 'Defensive Structures',x: 1310, y: 448, maxLvl: 3, cost: [50, 110, 190],  bonus: '+3 DEF per level & shields HQ from storms' }
];

LD.REGIONS = {
    hq: {
        id: 'hq',
        name: 'Solar Research Station (HQ)',
        subtitle: 'Sanctuary Amid the Dying Light',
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
            { id: 'hq_console', type: 'hq_terminal', x: 830, y: 444, label: 'Station Command Terminal' },
            { id: 'hq_heal',    type: 'shrine',      x: 740, y: 444, label: 'Medical Pod (Heal & Save)' },
            { id: 'portal_r1',  type: 'portal',      x: 1530, y: 430, targetRegion: 'forgotten_lands', targetX: 120, label: 'Travel: Forgotten Lands' }
        ],
        npcs: [
            { id: 'hq_ally_argos',  x: 1260, y: 420, name: 'Argos',  requiresFlag: 'argos_ally',  sprite: 'argos_npc',  dlg: 'argos_hq' },
            { id: 'hq_ally_solara', x: 960,  y: 410, name: 'Solara', requiresFlag: 'solara_ally', sprite: 'solara_npc', dlg: 'solara_hq' },
            { id: 'hq_ally_nyx',    x: 1120, y: 420, name: 'Nyx',    requiresFlag: 'nyx_ally',    sprite: 'nyx_npc',    dlg: 'nyx_hq' }
        ],
        enemies: [],
        chests: []
    },

    forgotten_lands: {
        id: 'forgotten_lands',
        name: 'Forgotten Lands',
        subtitle: 'Overgrown Ruins of Asterion',
        width: 3400,
        height: 680,
        groundY: 520,
        palette: { skyTop: '#1b2434', skyBot: '#465263', sun: '#e88b43', ground: '#2a382c', trim: '#4e6b4a', accent: '#7bc47f' },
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
            { x: 2040, y: 280, w: 180, h: 18, oneWay: true }, // secret upper ruin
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
            { id: 'r1_pulse_gate', type: 'pulse_pillar', x: 1950, y: 460, rewardItem: 'control_matrix', flag: 'found_override_key', label: 'Ancient Resonator Pillar (Use Q: Ancient Pulse / E)' }
        ],
        interactables: [
            { id: 'portal_hq_1', type: 'portal', x: 50,   y: 450, targetRegion: 'hq', targetX: 1460, label: 'Return to HQ' },
            { id: 'shrine_r1',   type: 'shrine', x: 1020, y: 466, label: 'Solar Waystone (Heal & Autosave)' },
            { id: 'lore_r1_1',   type: 'lore',   x: 2090, y: 234, docId: 'doc_sun_birth', label: 'Ancient Tablet (Log 01)' },
            { id: 'portal_r2',   type: 'portal', x: 3320, y: 450, targetRegion: 'ashen_desert', targetX: 110, requiresBoss: 'argos', label: 'Travel: Ashen Desert' }
        ],
        npcs: [
            { id: 'elder_rowan', x: 250, y: 456, name: 'Elder Rowan', sprite: 'npc_elder', dlg: 'rowan_intro' }
        ],
        chests: [
            { id: 'chest_r1_1', x: 620,  y: 326, items: ['iron_greatsword', 'healing_potion', 'ancient_gear'], shards: 35 },
            { id: 'chest_r1_2', x: 2140, y: 246, items: ['amber_charm', 'solar_vial'], shards: 50, isSecret: true }
        ],
        enemies: [
            { type: 'corrupted_wolf',   x: 520,  y: 480 },
            { type: 'corrupted_wolf',   x: 820,  y: 480 },
            { type: 'ancient_sentinel', x: 1220, y: 460 },
            { type: 'corrupted_wolf',   x: 1620, y: 480 },
            { type: 'ancient_sentinel', x: 1850, y: 300 },
            { type: 'elite_warden',     x: 2240, y: 455 }
        ],
        bossTrigger: { bossId: 'argos', triggerX: 2560, arenaMinX: 2480, arenaMaxX: 3260, spawnX: 3040, spawnY: 420 }
    },

    ashen_desert: {
        id: 'ashen_desert',
        name: 'Ashen Desert',
        subtitle: 'Scorched Temples of the Sun Phoenix',
        width: 3300,
        height: 680,
        groundY: 520,
        palette: { skyTop: '#331c1e', skyBot: '#8b4634', sun: '#ff6438', ground: '#4a3529', trim: '#825b42', accent: '#ff9642' },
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
            { id: 'r2_beam_node', type: 'beam_prism', x: 1380, y: 280, flag: 'desert_prism_aligned', rewardAbility: 'solar_dash', label: 'Solar Prism (Redirect Beam — Unlocks Solar Dash)' }
        ],
        interactables: [
            { id: 'portal_r2_back', type: 'portal', x: 50,   y: 450, targetRegion: 'forgotten_lands', targetX: 3200, label: 'Back: Forgotten Lands' },
            { id: 'shrine_r2',      type: 'shrine', x: 1120, y: 466, label: 'Temple Waystone (Heal & Save)' },
            { id: 'portal_r3',      type: 'portal', x: 3220, y: 450, targetRegion: 'underground_kingdom', targetX: 110, requiresBoss: 'solara', label: 'Descend: Underground Kingdom' },
            { id: 'portal_r4_shortcut', type: 'portal', x: 2150, y: 450, targetRegion: 'city_last_light', targetX: 110, requiresFlag: 'solara_ally', label: 'Phoenix Sky-Path: City of Last Light' }
        ],
        npcs: [
            { id: 'kaelen', x: 280, y: 456, name: 'Kaelen the Seeker', sprite: 'npc_scholar', dlg: 'kaelen_desert' }
        ],
        chests: [
            { id: 'chest_r2_1', x: 690,  y: 316, items: ['dune_bow', 'solar_vial', 'ancient_gear'], shards: 60 },
            { id: 'chest_r2_2', x: 1980, y: 296, items: ['sun_lance', 'spark_gauntlets', 'greater_potion'], shards: 80 }
        ],
        enemies: [
            { type: 'solar_wisp',    x: 500,  y: 400 },
            { type: 'ash_raider',    x: 920,  y: 460 },
            { type: 'solar_wisp',    x: 1280, y: 280 },
            { type: 'ash_raider',    x: 1680, y: 460 },
            { type: 'ancient_sentinel', x: 1880, y: 460 },
            { type: 'solar_titan',   x: 2140, y: 440 }
        ],
        bossTrigger: { bossId: 'solara', triggerX: 2480, arenaMinX: 2420, arenaMaxX: 3180, spawnX: 2960, spawnY: 320 }
    },

    underground_kingdom: {
        id: 'underground_kingdom',
        name: 'Underground Kingdom',
        subtitle: 'Crystal Caverns & Forgotten Laboratories',
        width: 3300,
        height: 680,
        groundY: 520,
        palette: { skyTop: '#0d0d1c', skyBot: '#1f2345', sun: '#7e6ce8', ground: '#1a2033', trim: '#4b5ab5', accent: '#62d9f5' },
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
            { id: 'r3_lab_lock', type: 'pulse_pillar', x: 1660, y: 210, flag: 'found_sun_truth', rewardItem: 'sun_cipher', rewardAbility: 'solar_shield', label: 'Architects\' Archive Lock (Unlocks Solar Shield & Sun Cipher)' }
        ],
        interactables: [
            { id: 'portal_r3_back', type: 'portal', x: 50,   y: 450, targetRegion: 'ashen_desert', targetX: 3100, label: 'Ascend: Ashen Desert' },
            { id: 'shrine_r3',      type: 'shrine', x: 1040, y: 466, label: 'Crystal Waystone (Heal & Save)' },
            { id: 'lore_r3_1',      type: 'lore',   x: 1750, y: 224, docId: 'doc_prisoner', label: 'Obsidian Terminal (Log 07)' },
            { id: 'portal_r4',      type: 'portal', x: 3220, y: 450, targetRegion: 'city_last_light', targetX: 110, requiresBoss: 'nyx', label: 'Emerge: City of the Last Light' }
        ],
        npcs: [],
        chests: [
            { id: 'chest_r3_1', x: 680,  y: 306, items: ['night_fang', 'crystal_staff', 'greater_potion'], shards: 75 },
            { id: 'chest_r3_2', x: 1960, y: 376, items: ['sentinel_helm', 'crimson_loop', 'solar_vial'], shards: 95 }
        ],
        enemies: [
            { type: 'shadow_lurker', x: 480,  y: 470 },
            { type: 'shadow_lurker', x: 840,  y: 470 },
            { type: 'ancient_sentinel', x: 1320, y: 290 },
            { type: 'shadow_lurker', x: 1660, y: 470 },
            { type: 'void_harbinger', x: 2120, y: 440 }
        ],
        bossTrigger: { bossId: 'nyx', triggerX: 2480, arenaMinX: 2420, arenaMaxX: 3180, spawnX: 2950, spawnY: 420 }
    },

    city_last_light: {
        id: 'city_last_light',
        name: 'City of the Last Light',
        subtitle: 'Refugees & Factional Strife Under Crimson Skies',
        width: 2800,
        height: 680,
        groundY: 520,
        palette: { skyTop: '#26141f', skyBot: '#612b38', sun: '#e33b44', ground: '#2a2a34', trim: '#525266', accent: '#f5b942' },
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
        mechanisms: [],
        interactables: [
            { id: 'portal_r4_back', type: 'portal', x: 50,   y: 450, targetRegion: 'underground_kingdom', targetX: 3100, label: 'Back: Underground Kingdom' },
            { id: 'portal_r4_hq',   type: 'portal', x: 340,  y: 450, targetRegion: 'hq', targetX: 1460, label: 'Fast Transit: HQ' },
            { id: 'shrine_r4',      type: 'shrine', x: 640,  y: 466, label: 'Citadel Beacon (Heal & Save)' },
            { id: 'portal_r5',      type: 'portal', x: 2700, y: 450, targetRegion: 'heart_of_sun', targetX: 110, label: 'Ascend: Heart of the Sun' }
        ],
        npcs: [
            { id: 'commander_mira', x: 520, y: 456, name: 'Commander Mira', sprite: 'npc_commander', dlg: 'mira_city' }
        ],
        chests: [
            { id: 'chest_r4_1', x: 840,  y: 316, items: ['solar_cuirass', 'windstep_greaves', 'greater_potion'], shards: 120 },
            { id: 'chest_r4_2', x: 1690, y: 306, items: ['dawn_core_amulet', 'solar_vial'], shards: 150, isSecret: true }
        ],
        enemies: [
            { type: 'ash_raider',     x: 980,  y: 460 },
            { type: 'ash_raider',     x: 1250, y: 350 },
            { type: 'elite_warden',   x: 1700, y: 455 },
            { type: 'solar_titan',    x: 2150, y: 440 },
            { type: 'void_harbinger', x: 2420, y: 440 }
        ]
    },

    heart_of_sun: {
        id: 'heart_of_sun',
        name: 'Heart of the Sun',
        subtitle: 'The Artificial Star & The Prison Gate',
        width: 2400,
        height: 680,
        groundY: 520,
        palette: { skyTop: '#3b150e', skyBot: '#c95c24', sun: '#fff2a6', ground: '#3b241d', trim: '#e09f3e', accent: '#fff2a6' },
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
        mechanisms: [],
        interactables: [
            { id: 'portal_r5_back', type: 'portal', x: 50, y: 450, targetRegion: 'city_last_light', targetX: 2560, label: 'Back: City of the Last Light' },
            { id: 'shrine_r5',      type: 'shrine', x: 260, y: 466, label: 'Core Anchor (Heal & Save)' },
            { id: 'final_console',  type: 'final_console', x: 2150, y: 450, requiresBoss: 'solaris_vessel', label: 'Containment Core Console (Decide Fate)' }
        ],
        npcs: [],
        chests: [
            { id: 'chest_r5_1', x: 800, y: 316, items: ['greater_potion', 'solar_vial'], shards: 150 }
        ],
        enemies: [
            { type: 'solar_titan',    x: 780,  y: 440 },
            { type: 'void_harbinger', x: 1020, y: 440 }
        ],
        bossTrigger: { bossId: 'solaris_vessel', triggerX: 1280, arenaMinX: 1150, arenaMaxX: 2020, spawnX: 1780, spawnY: 380 }
    }
};
