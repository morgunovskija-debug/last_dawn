window.LD = window.LD || {};

/* 8 New Interconnected Metroidvania Regions (Total: 16 Regions)
   Preserves existing visual palette grammar & sprites while massively expanding verticality,
   parkour gauntlets, breakable secret walls, ability shrines, mini-bosses, and major bosses. */
LD.WORLD_EXPANSION = {
    overgrown_wilds: {
        id: 'overgrown_wilds',
        name: 'The Overgrown Wilds',
        subtitle: 'Ancient Canopy Temples & Briar Ravines',
        landmark: 'Heartwood Spire',
        dayNumber: 5,
        width: 3400,
        height: 760,
        groundY: 560,
        palette: { skyTop: '#13241c', skyBot: '#30543e', sun: '#e88b43', ground: '#1f3324', trim: '#4ade80', accent: '#86efac' },
        music: 'explore_forest',
        spawn: { x: 100, y: 470 },
        platforms: [
            { x: 0, y: 560, w: 920, h: 200 },
            { x: 1060, y: 560, w: 1220, h: 200 },
            { x: 2420, y: 560, w: 980, h: 200 },
            { x: 280, y: 460, w: 160, h: 18, oneWay: true },
            { x: 520, y: 375, w: 170, h: 18, oneWay: true },
            { x: 760, y: 295, w: 190, h: 18, oneWay: true },
            { x: 1040, y: 225, w: 220, h: 18, oneWay: true },
            { x: 1420, y: 430, w: 170, h: 18, oneWay: true },
            { x: 1700, y: 340, w: 180, h: 18, oneWay: true },
            { x: 1960, y: 260, w: 210, h: 18, oneWay: true },
            { x: 2560, y: 430, w: 150, h: 18, oneWay: true },
            { x: 3040, y: 430, w: 150, h: 18, oneWay: true }
        ],
        movingPlatforms: [
            { x: 880, y: 470, w: 130, h: 16, vx: 65, vy: 0, minX: 860, maxX: 1050, minY: 470, maxY: 470 },
            { x: 2260, y: 470, w: 120, h: 16, vx: 0, vy: -75, minX: 2260, maxX: 2260, minY: 320, maxY: 480 }
        ],
        crumblingPlatforms: [
            { id: 'ow_crumb_1', x: 1260, y: 310, w: 120, h: 16 },
            { id: 'ow_crumb_2', x: 1540, y: 260, w: 120, h: 16 }
        ],
        bouncePads: [
            { x: 460, y: 544, w: 54, h: 16, power: 780, label: 'Spore Cap Spring' },
            { x: 1840, y: 544, w: 54, h: 16, power: 820, label: 'Canopy Bloom Spring' }
        ],
        breakableWalls: [
            { id: 'ow_secret_wall_1', x: 2120, y: 160, w: 28, h: 110, label: 'Cracked Briar Wall (Heavy/Resonator Breakable)' }
        ],
        invisiblePlatforms: [
            { x: 2160, y: 210, w: 150, h: 16 }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 760 },
            { x: 1360, y: 340, w: 28, h: 220 },
            { x: 3400, y: 0, w: 30, h: 760 }
        ],
        hazards: [
            { x: 920, y: 690, w: 140, h: 40, dmg: 14, type: 'thorns', label: 'Canopy Ravine Thorns' },
            { x: 1580, y: 546, w: 140, h: 14, dmg: 12, type: 'thorns', label: 'Venomous Briars' },
            { x: 2280, y: 690, w: 140, h: 40, dmg: 14, type: 'thorns', label: 'Sunken Briar Pit' }
        ],
        mechanisms: [
            {
                id: 'ow_canopy_puzzle',
                type: 'puzzle_node',
                puzzleType: 'sequence',
                puzzleTitle: 'Heartwood Canopy Seal',
                x: 1130, y: 168,
                flag: 'wilds_seal_opened',
                rewardShards: 60,
                rewardItem: 'supply_crate',
                label: 'Heartwood Canopy Seal Puzzle'
            }
        ],
        interactables: [
            { id: 'portal_ow_back', type: 'passage', x: 55, y: 490, targetRegion: 'forgotten_lands', targetX: 2280, label: 'Back: Forgotten Lands' },
            { id: 'shrine_ow_heal', type: 'shrine', x: 640, y: 506, label: 'Heartwood Waystone (Heal & Autosave)' },
            { id: 'ow_walljump_shrine', type: 'ability_shrine', x: 1090, y: 166, ability: 'wall_jump', label: 'Ancient Shrine: Learn Wall Jump & Wall Slide' },
            { id: 'lore_ow_1', type: 'lore', x: 1760, y: 288, docId: 'doc_rootledger', label: 'Names Carved Through the Roots' },
            { id: 'portal_ow_gardens', type: 'passage', x: 2040, y: 190, targetRegion: 'royal_gardens', targetX: 110, requiresBoss: 'overgrown_behemoth', label: 'Climb Canopy: The Royal Gardens' },
            { id: 'portal_ow_caverns', type: 'passage', x: 3320, y: 490, targetRegion: 'crystal_caverns', targetX: 110, label: 'Descend Roots: Crystal Caverns' }
        ],
        npcs: [
            { id: 'npc_briar_hermit', x: 340, y: 496, name: 'Botanist Lyra', sprite: 'npc_scholar', dlg: 'lyra_wilds' }
        ],
        chests: [
            { id: 'chest_ow_1', x: 800, y: 260, items: ['thorn_greaves', 'slime_gel', 'healing_potion'], shards: 45 },
            { id: 'chest_ow_secret', x: 2220, y: 176, items: ['art_pacifist_halo', 'relic_box'], shards: 75, isSecret: true }
        ],
        enemies: [
            { type: 'thorn_sprout', x: 480, y: 520 },
            { type: 'canopy_hornet', x: 780, y: 250 },
            { type: 'vine_stalker', x: 1220, y: 500 },
            { type: 'spore_drifter', x: 1560, y: 380 },
            { type: 'moss_golem', x: 1980, y: 495 },
            { type: 'wild_shaman', x: 2150, y: 500 }
        ],
        bossTrigger: { bossId: 'overgrown_behemoth', triggerX: 2580, arenaMinX: 2480, arenaMaxX: 3260, spawnX: 3020, spawnY: 430 }
    },

    crystal_caverns: {
        id: 'crystal_caverns',
        name: 'Crystal Caverns',
        subtitle: 'Refracting Geode Vaults & Echoing Chasms',
        landmark: 'Cathedral of Quartz',
        dayNumber: 4,
        width: 3500,
        height: 760,
        groundY: 560,
        palette: { skyTop: '#0d192b', skyBot: '#1d365c', sun: '#38bdf8', ground: '#1a2740', trim: '#7dd3fc', accent: '#38bdf8' },
        music: 'explore_caves',
        spawn: { x: 100, y: 470 },
        platforms: [
            { x: 0, y: 560, w: 960, h: 200 },
            { x: 1120, y: 560, w: 1240, h: 200 },
            { x: 2500, y: 560, w: 1000, h: 200 },
            { x: 320, y: 450, w: 170, h: 18, oneWay: true },
            { x: 580, y: 360, w: 170, h: 18, oneWay: true },
            { x: 840, y: 270, w: 180, h: 18, oneWay: true },
            { x: 1280, y: 420, w: 180, h: 18, oneWay: true },
            { x: 1580, y: 330, w: 190, h: 18, oneWay: true },
            { x: 1880, y: 245, w: 180, h: 18, oneWay: true },
            { x: 2640, y: 430, w: 150, h: 18, oneWay: true },
            { x: 3060, y: 430, w: 150, h: 18, oneWay: true }
        ],
        movingPlatforms: [
            { x: 960, y: 480, w: 130, h: 16, vx: 75, vy: 0, minX: 950, maxX: 1120, minY: 480, maxY: 480 },
            { x: 2290, y: 480, w: 130, h: 16, vx: 70, vy: 0, minX: 2280, maxX: 2480, minY: 480, maxY: 480 }
        ],
        crumblingPlatforms: [
            { id: 'cc_crumb_1', x: 1120, y: 320, w: 120, h: 16 },
            { id: 'cc_crumb_2', x: 2080, y: 310, w: 130, h: 16 }
        ],
        bouncePads: [
            { x: 760, y: 544, w: 54, h: 16, power: 820, label: 'Resonant Quartz Pad' }
        ],
        breakableWalls: [
            { id: 'cc_secret_wall_1', x: 2150, y: 430, w: 28, h: 130, label: 'Fractured Crystal Seam' },
            { id: 'cc_votive_gate', x: 2360, y: 180, w: 30, h: 380, requiresAbility: 'crystal_dash', label: 'Votive Gate (Crystal Dash)' }
        ],
        fallingHazards: [
            { x: 640, y: 120, w: 30, dmg: 16, period: 3.4, label: 'Falling Geode Shard' },
            { x: 1460, y: 100, w: 32, dmg: 18, period: 3.0, label: 'Falling Prism Stalactite' },
            { x: 1960, y: 110, w: 32, dmg: 18, period: 2.8, label: 'Falling Prism Stalactite' }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 760 },
            { x: 1520, y: 120, w: 28, h: 310 },
            { x: 3500, y: 0, w: 30, h: 760 }
        ],
        hazards: [
            { x: 960, y: 690, w: 160, h: 40, dmg: 18, type: 'spikes', label: 'Crystal Spike Chasm' },
            { x: 2360, y: 690, w: 140, h: 40, dmg: 18, type: 'spikes', label: 'Quartz Pit' }
        ],
        mechanisms: [
            {
                id: 'cc_prism_array',
                type: 'puzzle_node',
                puzzleType: 'prism',
                puzzleTitle: 'Geode Refraction Matrix',
                x: 1920, y: 188,
                flag: 'crystal_matrix_aligned',
                rewardItem: 'art_echo_stone',
                rewardShards: 70,
                label: 'Refraction Matrix (Reward: Aetheris Echo Stone)'
            }
        ],
        interactables: [
            { id: 'portal_cc_wilds', type: 'passage', x: 55, y: 490, targetRegion: 'overgrown_wilds', targetX: 3200, label: 'Climb: Overgrown Wilds' },
            { id: 'portal_cc_r1', type: 'passage', x: 240, y: 490, targetRegion: 'forgotten_lands', targetX: 1680, label: 'Shortcut: Forgotten Lands' },
            { id: 'shrine_cc', type: 'shrine', x: 520, y: 506, label: 'Crystal Bench (Heal & Autosave)' },
            { id: 'cc_cdash_shrine', type: 'ability_shrine', x: 900, y: 212, ability: 'crystal_dash', label: 'Quartz Relic: Unlock Crystal Dash [X]' },
            { id: 'cc_priest_memory', type: 'lore', x: 2295, y: 480, docId: 'doc_priest_vigil', label: 'The Votive Nave: Last Keeper's Memory' },
            { id: 'cc_votive_altar', type: 'boss_altar', bossId: 'last_priest', requiresAbility: 'crystal_dash', x: 2630, y: 490, label: 'Hidden Votive Nave: Challenge the Last Priest' },
            { id: 'portal_cc_archives', type: 'passage', x: 2240, y: 490, targetRegion: 'sunken_archives', targetX: 110, label: 'Submerge: Sunken Archives' },
            { id: 'portal_cc_uk', type: 'passage', x: 3420, y: 490, targetRegion: 'underground_kingdom', targetX: 120, requiresBoss: 'crystal_guardian', label: 'Passage: Underground Kingdom' }
        ],
        npcs: [],
        chests: [
            { id: 'chest_cc_1', x: 1620, y: 296, items: ['crystal_staff', 'prism_crystal', 'greater_potion'], shards: 75 },
            { id: 'chest_cc_2', x: 2200, y: 526, items: ['art_lodestone', 'relic_box'], shards: 90, isSecret: true },
            { id: 'chest_cc_votive', x: 2820, y: 526, items: ['greater_potion', 'star_dust', 'relic_box'], shards: 240, isSecret: true }
        ],
        enemies: [
            { type: 'crystal_mite', x: 460, y: 520 },
            { type: 'geode_shell', x: 1240, y: 505 },
            { type: 'shard_caster', x: 1420, y: 260 },
            { type: 'prism_bomber', x: 1750, y: 470 },
            { type: 'cavern_wyrm', x: 2040, y: 500 }
        ],
        miniBosses: [
            { bossId: 'prism_colossus', triggerX: 1660, arenaMinX: 1550, arenaMaxX: 2140, spawnX: 1960, spawnY: 455 }
        ],
        bossTrigger: { bossId: 'crystal_guardian', triggerX: 2620, arenaMinX: 2540, arenaMaxX: 3340, spawnX: 3120, spawnY: 430 }
    },

    sunken_archives: {
        id: 'sunken_archives',
        name: 'The Sunken Archives',
        subtitle: 'Flooded Forbidden Library & Arcane Vaults',
        landmark: 'Athenaeum of Quiet Ink',
        dayNumber: 4,
        width: 3300,
        height: 760,
        groundY: 560,
        palette: { skyTop: '#0a1820', skyBot: '#193b47', sun: '#2dd4bf', ground: '#152b36', trim: '#5eead4', accent: '#2dd4bf' },
        music: 'explore_caves',
        spawn: { x: 100, y: 470 },
        platforms: [
            { x: 0, y: 560, w: 3300, h: 200 },
            { x: 340, y: 450, w: 180, h: 18, oneWay: true },
            { x: 640, y: 360, w: 190, h: 18, oneWay: true },
            { x: 960, y: 280, w: 180, h: 18, oneWay: true },
            { x: 1320, y: 410, w: 200, h: 18, oneWay: true },
            { x: 1660, y: 330, w: 200, h: 18, oneWay: true },
            { x: 2020, y: 250, w: 200, h: 18, oneWay: true },
            { x: 2560, y: 430, w: 160, h: 18, oneWay: true },
            { x: 2980, y: 430, w: 160, h: 18, oneWay: true }
        ],
        invisiblePlatforms: [
            { x: 1150, y: 220, w: 140, h: 16 },
            { x: 1340, y: 180, w: 150, h: 16 }
        ],
        crumblingPlatforms: [
            { id: 'sa_crumb_1', x: 1880, y: 310, w: 120, h: 16 }
        ],
        breakableWalls: [
            { id: 'sa_secret_wall', x: 1560, y: 440, w: 28, h: 120, label: 'Sealed Bookcase Wall' }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 760 },
            { x: 3300, y: 0, w: 30, h: 760 }
        ],
        hazards: [
            { x: 1120, y: 546, w: 140, h: 14, dmg: 15, type: 'void', label: 'Ink-Corrupted Pool' },
            { x: 1780, y: 546, w: 150, h: 14, dmg: 15, type: 'void', label: 'Arcane Runoff' }
        ],
        mechanisms: [
            {
                id: 'sa_scriptorium_lock',
                type: 'puzzle_node',
                puzzleType: 'frequency',
                puzzleTitle: 'Sunken Archive Cipher',
                x: 1020, y: 222,
                flag: 'sunken_cipher_solved',
                rewardShards: 75,
                rewardItem: 'sun_cipher',
                label: 'Sunken Archive Frequency Cipher'
            }
        ],
        interactables: [
            { id: 'portal_sa_caverns', type: 'passage', x: 55, y: 490, targetRegion: 'crystal_caverns', targetX: 2180, label: 'Ascend: Crystal Caverns' },
            { id: 'shrine_sa', type: 'shrine', x: 460, y: 506, label: 'Archive Reading Bench (Heal & Autosave)' },
            { id: 'lore_sa_1', type: 'lore', x: 1380, y: 128, docId: 'doc_archive_song', label: 'Echo-Hidden Manuscript: The Names We Kept' },
            { id: 'portal_sa_cathedral', type: 'passage', x: 3220, y: 490, targetRegion: 'frozen_cathedral', targetX: 110, requiresBoss: 'archive_curator', label: 'Freeze Stair: Frozen Cathedral' }
        ],
        npcs: [
            { id: 'npc_librarian', x: 260, y: 496, name: 'Scribe Oren', sprite: 'npc_scholar', dlg: 'oren_archives' }
        ],
        chests: [
            { id: 'chest_sa_1', x: 1620, y: 526, items: ['art_chrono_prism', 'star_dust'], shards: 85, isSecret: true },
            { id: 'chest_sa_2', x: 2080, y: 216, items: ['sentinel_helm', 'greater_potion', 'relic_box'], shards: 90 }
        ],
        enemies: [
            { type: 'sunken_scribe', x: 540, y: 500 },
            { type: 'ink_mimic', x: 820, y: 310 },
            { type: 'echo_phantom', x: 1360, y: 500 },
            { type: 'abyssal_tide_mage', x: 1920, y: 500 },
            { type: 'rune_warden', x: 2140, y: 495 }
        ],
        miniBosses: [
            { bossId: 'ink_wraith', triggerX: 1460, arenaMinX: 1280, arenaMaxX: 1840, spawnX: 1700, spawnY: 455 }
        ],
        bossTrigger: { bossId: 'archive_curator', triggerX: 2520, arenaMinX: 2440, arenaMaxX: 3180, spawnX: 2960, spawnY: 450 }
    },

    clockwork_depths: {
        id: 'clockwork_depths',
        name: 'The Clockwork Depths',
        subtitle: 'Rotating Brass Gears & Piston Vaults',
        landmark: 'Great Pendulum Core',
        dayNumber: 3,
        width: 3600,
        height: 780,
        groundY: 580,
        palette: { skyTop: '#241a10', skyBot: '#4d361d', sun: '#f59e0b', ground: '#2e2216', trim: '#fbbf24', accent: '#d97706' },
        music: 'explore_desert',
        spawn: { x: 100, y: 490 },
        platforms: [
            { x: 0, y: 580, w: 780, h: 200 },
            { x: 1860, y: 580, w: 540, h: 200 },
            { x: 2540, y: 580, w: 1060, h: 200 },
            { x: 320, y: 465, w: 160, h: 18, oneWay: true },
            { x: 580, y: 375, w: 160, h: 18, oneWay: true },
            { x: 1380, y: 400, w: 160, h: 18, oneWay: true },
            { x: 1960, y: 440, w: 180, h: 18, oneWay: true },
            { x: 2700, y: 430, w: 160, h: 18, oneWay: true },
            { x: 3140, y: 430, w: 160, h: 18, oneWay: true }
        ],
        movingPlatforms: [
            { x: 800, y: 490, w: 130, h: 16, vx: 95, vy: 0, minX: 780, maxX: 1020, minY: 490, maxY: 490 },
            { x: 1060, y: 410, w: 130, h: 16, vx: -95, vy: 0, minX: 1040, maxX: 1290, minY: 410, maxY: 410 },
            { x: 1600, y: 470, w: 130, h: 16, vx: 0, vy: -95, minX: 1600, maxX: 1600, minY: 290, maxY: 500 },
            { x: 2380, y: 490, w: 120, h: 16, vx: 80, vy: 0, minX: 2380, maxX: 2520, minY: 490, maxY: 490 }
        ],
        crumblingPlatforms: [
            { id: 'cd_crumb_1', x: 960, y: 300, w: 110, h: 16 },
            { id: 'cd_crumb_2', x: 1200, y: 260, w: 110, h: 16 }
        ],
        bouncePads: [
            { x: 640, y: 564, w: 54, h: 16, power: 840, label: 'Brass Steam Piston' },
            { x: 1900, y: 564, w: 54, h: 16, power: 840, label: 'Brass Steam Piston' }
        ],
        breakableWalls: [
            { id: 'cd_secret_wall', x: 2240, y: 450, w: 28, h: 130, label: 'Rusted Boiler Bulkhead' }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 780 },
            { x: 1760, y: 150, w: 28, h: 270 },
            { x: 3600, y: 0, w: 30, h: 780 }
        ],
        hazards: [
            { x: 780, y: 710, w: 1080, h: 40, dmg: 20, type: 'spikes', label: 'Rotating Gear Grinder Pit' },
            { x: 2400, y: 710, w: 140, h: 40, dmg: 20, type: 'spikes', label: 'Piston Trench' }
        ],
        mechanisms: [
            {
                id: 'cd_turbine_circuit',
                type: 'puzzle_node',
                puzzleType: 'circuit',
                puzzleTitle: 'Pendulum Power Relay',
                x: 1430, y: 342,
                flag: 'clockwork_relay_done',
                rewardShards: 85,
                rewardItem: 'drone_capacitor',
                label: 'Pendulum Power Circuit Puzzle'
            }
        ],
        interactables: [
            { id: 'portal_cd_ashen', type: 'passage', x: 55, y: 510, targetRegion: 'ashen_desert', targetX: 1850, label: 'Ascend: Ashen Desert' },
            { id: 'shrine_cd', type: 'shrine', x: 420, y: 526, label: 'Clockwork Maintenance Bench (Heal & Save)' },
            { id: 'cd_wallclimb_shrine', type: 'ability_shrine', x: 1230, y: 205, ability: 'wall_climb', label: 'Machinist Seal: Unlock Wall Climb (Hold Jump/W on Wall)' },
            { id: 'cd_bench', type: 'crafting_bench', x: 2020, y: 386, label: 'Brass Foundry Bench' },
            { id: 'portal_cd_city', type: 'passage', x: 3520, y: 510, targetRegion: 'city_last_light', targetX: 260, requiresBoss: 'clockwork_titan', label: 'Elevator: City of the Last Light' }
        ],
        npcs: [],
        chests: [
            { id: 'chest_cd_1', x: 1460, y: 366, items: ['ancient_gear', 'greater_potion', 'supply_crate'], shards: 80 },
            { id: 'chest_cd_secret', x: 2310, y: 546, items: ['art_astral_eye', 'relic_box'], shards: 110, isSecret: true }
        ],
        enemies: [
            { type: 'clockwork_spider', x: 480, y: 540 },
            { type: 'pendulum_blade', x: 960, y: 320 },
            { type: 'tesla_turret', x: 1480, y: 350 },
            { type: 'piston_automaton', x: 1960, y: 520 },
            { type: 'gear_summoner', x: 2140, y: 520 },
            { type: 'steam_juggernaut', x: 2320, y: 515 }
        ],
        miniBosses: [
            { bossId: 'gear_warden', triggerX: 1980, arenaMinX: 1860, arenaMaxX: 2360, spawnX: 2180, spawnY: 470 }
        ],
        bossTrigger: { bossId: 'clockwork_titan', triggerX: 2700, arenaMinX: 2600, arenaMaxX: 3420, spawnX: 3180, spawnY: 440 }
    },

    frozen_cathedral: {
        id: 'frozen_cathedral',
        name: 'The Frozen Cathedral',
        subtitle: 'Glacial Naves & Singing Choir Spires',
        landmark: 'Bellspire of Eternal Rime',
        dayNumber: 3,
        width: 3400,
        height: 760,
        groundY: 560,
        palette: { skyTop: '#0f1f36', skyBot: '#3b648f', sun: '#bae6fd', ground: '#1f3652', trim: '#e0f2fe', accent: '#7dd3fc' },
        music: 'explore_caves',
        spawn: { x: 100, y: 470 },
        platforms: [
            { x: 0, y: 560, w: 1200, h: 200, icy: true },
            { x: 1340, y: 560, w: 940, h: 200, icy: true },
            { x: 2420, y: 560, w: 980, h: 200, icy: true },
            { x: 350, y: 450, w: 180, h: 18, oneWay: true, icy: true },
            { x: 640, y: 360, w: 180, h: 18, oneWay: true, icy: true },
            { x: 960, y: 280, w: 180, h: 18, oneWay: true },
            { x: 1460, y: 430, w: 190, h: 18, oneWay: true, icy: true },
            { x: 1800, y: 340, w: 180, h: 18, oneWay: true },
            { x: 2620, y: 430, w: 160, h: 18, oneWay: true },
            { x: 3040, y: 430, w: 160, h: 18, oneWay: true }
        ],
        movingPlatforms: [
            { x: 1200, y: 490, w: 120, h: 16, vx: 70, vy: 0, minX: 1180, maxX: 1330, minY: 490, maxY: 490 }
        ],
        crumblingPlatforms: [
            { id: 'fc_crumb_1', x: 2290, y: 470, w: 110, h: 16 }
        ],
        fallingHazards: [
            { x: 520, y: 110, w: 28, dmg: 18, period: 3.1, label: 'Falling Glacial Icicle' },
            { x: 1580, y: 110, w: 30, dmg: 20, period: 2.7, label: 'Falling Spire Icicle' },
            { x: 2060, y: 110, w: 30, dmg: 20, period: 2.9, label: 'Falling Spire Icicle' }
        ],
        breakableWalls: [
            { id: 'fc_secret_wall', x: 1160, y: 160, w: 28, h: 120, label: 'Thin Ice Partition' }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 760 },
            { x: 3400, y: 0, w: 30, h: 760 }
        ],
        hazards: [
            { x: 1200, y: 690, w: 140, h: 40, dmg: 18, type: 'spikes', label: 'Ice Spike Chasm' },
            { x: 2280, y: 690, w: 140, h: 40, dmg: 18, type: 'spikes', label: 'Crevasse Spikes' }
        ],
        mechanisms: [
            {
                id: 'fc_choir_chimes',
                type: 'puzzle_node',
                puzzleType: 'frequency',
                puzzleTitle: 'Cathedral Choir Harmonics',
                x: 1010, y: 222,
                flag: 'cathedral_choir_tuned',
                rewardShards: 85,
                rewardItem: 'greater_potion',
                label: 'Cathedral Choir Tuning Puzzle'
            }
        ],
        interactables: [
            { id: 'portal_fc_archives', type: 'passage', x: 55, y: 490, targetRegion: 'sunken_archives', targetX: 3100, label: 'Back: Sunken Archives' },
            { id: 'shrine_fc', type: 'shrine', x: 480, y: 506, label: 'Hearth Brazier (Heal & Autosave)' },
            { id: 'portal_fc_observatory', type: 'passage', x: 3320, y: 490, targetRegion: 'solar_observatory', targetX: 110, requiresBoss: 'frost_matriarch', label: 'Ascend Spire: Solar Observatory' }
        ],
        npcs: [],
        chests: [
            { id: 'chest_fc_1', x: 1260, y: 245, items: ['prism_crystal', 'greater_potion', 'relic_box'], shards: 95, isSecret: true },
            { id: 'chest_fc_2', x: 1860, y: 306, items: ['sentinel_helm', 'solar_vial'], shards: 85 }
        ],
        enemies: [
            { type: 'frost_wisp', x: 580, y: 340 },
            { type: 'ice_skater', x: 840, y: 510 },
            { type: 'hail_elemental', x: 1460, y: 370 },
            { type: 'cathedral_cleric', x: 1740, y: 500 },
            { type: 'permafrost_knight', x: 2040, y: 495 }
        ],
        miniBosses: [
            { bossId: 'glacial_knight', triggerX: 1580, arenaMinX: 1400, arenaMaxX: 2180, spawnX: 1960, spawnY: 465 }
        ],
        bossTrigger: { bossId: 'frost_matriarch', triggerX: 2620, arenaMinX: 2500, arenaMaxX: 3260, spawnX: 3020, spawnY: 410 }
    },

    royal_gardens: {
        id: 'royal_gardens',
        name: 'The Royal Gardens',
        subtitle: 'Sunken Crown Conservatories & Gilded Terraces',
        landmark: 'Throne of Gilded Thorns',
        dayNumber: 4,
        width: 3300,
        height: 760,
        groundY: 560,
        palette: { skyTop: '#1c1b29', skyBot: '#465e4c', sun: '#facc15', ground: '#24362a', trim: '#fde047', accent: '#4ade80' },
        music: 'explore_forest',
        spawn: { x: 100, y: 470 },
        platforms: [
            { x: 0, y: 560, w: 3300, h: 200 },
            { x: 340, y: 450, w: 180, h: 18, oneWay: true },
            { x: 640, y: 365, w: 180, h: 18, oneWay: true },
            { x: 980, y: 285, w: 190, h: 18, oneWay: true },
            { x: 1380, y: 420, w: 190, h: 18, oneWay: true },
            { x: 1740, y: 330, w: 200, h: 18, oneWay: true },
            { x: 2540, y: 430, w: 160, h: 18, oneWay: true },
            { x: 2980, y: 430, w: 160, h: 18, oneWay: true }
        ],
        bouncePads: [
            { x: 560, y: 544, w: 54, h: 16, power: 820, label: 'Royal Lotus Bounce' }
        ],
        breakableWalls: [
            { id: 'rg_secret_wall', x: 2050, y: 430, w: 28, h: 130, label: 'Trellis Stone Wall' }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 760 },
            { x: 3300, y: 0, w: 30, h: 760 }
        ],
        hazards: [
            { x: 1180, y: 546, w: 130, h: 14, dmg: 15, type: 'thorns', label: 'Royal Crown Briars' }
        ],
        mechanisms: [
            {
                id: 'rg_palace_scales',
                type: 'puzzle_node',
                puzzleType: 'balance',
                puzzleTitle: 'Asterion Royal Treasury Scale',
                x: 1040, y: 226,
                flag: 'royal_treasury_open',
                rewardShards: 90,
                rewardItem: 'greater_potion',
                label: 'Royal Scale Balance Puzzle'
            }
        ],
        interactables: [
            { id: 'portal_rg_wilds', type: 'passage', x: 55, y: 490, targetRegion: 'overgrown_wilds', targetX: 1960, label: 'Descend: Overgrown Wilds' },
            { id: 'shrine_rg', type: 'shrine', x: 460, y: 506, label: 'Royal Pavilion Bench (Heal & Autosave)' },
            { id: 'rg_superjump_shrine', type: 'ability_shrine', x: 1820, y: 274, ability: 'super_jump', label: 'Sovereign Altar: Unlock Super Jump (W + Space)' },
            { id: 'lore_rg_1', type: 'lore', x: 1890, y: 278, docId: 'doc_queen_letter', label: 'A Letter in the Queen\'s Garden' },
            { id: 'portal_rg_city', type: 'passage', x: 3220, y: 490, targetRegion: 'city_last_light', targetX: 460, requiresBoss: 'forgotten_king', label: 'Royal Bridge: City of the Last Light' }
        ],
        npcs: [],
        chests: [
            { id: 'chest_rg_1', x: 1440, y: 386, items: ['solar_cuirass', 'greater_potion'], shards: 95 },
            { id: 'chest_rg_secret', x: 2130, y: 526, items: ['dawn_core_amulet', 'relic_box'], shards: 120, isSecret: true }
        ],
        enemies: [
            { type: 'nectar_hornet', x: 640, y: 300 },
            { type: 'royal_petal_blade', x: 880, y: 500 },
            { type: 'thorn_matron', x: 1520, y: 500 },
            { type: 'garden_sentinel', x: 1960, y: 495 }
        ],
        miniBosses: [
            { bossId: 'royal_thornguard', triggerX: 1480, arenaMinX: 1320, arenaMaxX: 2020, spawnX: 1820, spawnY: 465 }
        ],
        bossTrigger: { bossId: 'forgotten_king', triggerX: 2540, arenaMinX: 2440, arenaMaxX: 3180, spawnX: 2980, spawnY: 440 }
    },

    solar_observatory: {
        id: 'solar_observatory',
        name: 'The Solar Observatory',
        subtitle: 'Celestial Lenses & Architect Experiment Halls',
        landmark: 'Grand Brass Orrery',
        dayNumber: 2,
        width: 3400,
        height: 780,
        groundY: 560,
        palette: { skyTop: '#16112b', skyBot: '#4c3266', sun: '#facc15', ground: '#241f3d', trim: '#fde047', accent: '#c084fc' },
        music: 'explore_city',
        spawn: { x: 100, y: 470 },
        platforms: [
            { x: 0, y: 560, w: 3400, h: 220 },
            { x: 360, y: 440, w: 170, h: 18, oneWay: true },
            { x: 640, y: 340, w: 170, h: 18, oneWay: true },
            { x: 960, y: 245, w: 180, h: 18, oneWay: true },
            { x: 1340, y: 420, w: 180, h: 18, oneWay: true },
            { x: 1680, y: 315, w: 180, h: 18, oneWay: true },
            { x: 2040, y: 220, w: 200, h: 18, oneWay: true },
            { x: 2620, y: 420, w: 160, h: 18, oneWay: true },
            { x: 3040, y: 420, w: 160, h: 18, oneWay: true }
        ],
        movingPlatforms: [
            { x: 1200, y: 220, w: 130, h: 16, vx: 80, vy: 0, minX: 1180, maxX: 1520, minY: 220, maxY: 220 }
        ],
        invisiblePlatforms: [
            { x: 2280, y: 200, w: 150, h: 16 }
        ],
        breakableWalls: [
            { id: 'so_secret_wall', x: 2210, y: 430, w: 28, h: 130, label: 'Fractured Star-Glass Partition' }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 780 },
            { x: 3400, y: 0, w: 30, h: 780 }
        ],
        hazards: [
            { x: 1520, y: 546, w: 140, h: 14, dmg: 20, type: 'lava', label: 'Refracted Solar Beam Trench' }
        ],
        mechanisms: [
            {
                id: 'so_orrery_prism',
                type: 'puzzle_node',
                puzzleType: 'prism',
                puzzleTitle: 'Grand Orrery Alignment',
                x: 2100, y: 162,
                flag: 'orrery_aligned',
                rewardShards: 110,
                rewardItem: 'art_starlight_lantern',
                label: 'Grand Orrery Alignment (Reward: Starlight Lantern)'
            }
        ],
        interactables: [
            { id: 'portal_so_cathedral', type: 'passage', x: 55, y: 490, targetRegion: 'frozen_cathedral', targetX: 3180, label: 'Back: Frozen Cathedral' },
            { id: 'portal_so_city', type: 'passage', x: 260, y: 490, targetRegion: 'city_last_light', targetX: 1750, label: 'Bridge: City of the Last Light' },
            { id: 'shrine_so', type: 'shrine', x: 520, y: 506, label: 'Observatory Waystone (Heal & Save)' },
            { id: 'lore_so_1', type: 'lore', x: 1030, y: 192, docId: 'doc_architect_last_shift', label: 'Soryn\'s Final Watch' },
            { id: 'portal_so_core', type: 'passage', x: 3320, y: 490, targetRegion: 'heart_of_sun', targetX: 150, requiresBoss: 'solar_architect', label: 'Beam Lift: Heart of the Sun' }
        ],
        npcs: [],
        chests: [
            { id: 'chest_so_1', x: 2310, y: 526, items: ['greater_potion', 'star_dust', 'relic_box'], shards: 120, isSecret: true }
        ],
        enemies: [
            { type: 'prism_turret', x: 680, y: 290 },
            { type: 'solar_seraph', x: 1380, y: 495 },
            { type: 'prism_turret', x: 1740, y: 260 },
            { type: 'solar_titan', x: 2040, y: 495 }
        ],
        miniBosses: [
            { bossId: 'last_astronomer', triggerX: 1560, arenaMinX: 1360, arenaMaxX: 2140, spawnX: 1940, spawnY: 460 }
        ],
        bossTrigger: { bossId: 'solar_architect', triggerX: 2620, arenaMinX: 2500, arenaMaxX: 3260, spawnX: 3040, spawnY: 420 }
    },

    the_abyss: {
        id: 'the_abyss',
        name: 'The Abyss',
        subtitle: 'Primordial Void & Creation Chasms',
        landmark: 'Throne of the First Shadow',
        dayNumber: 2,
        width: 3500,
        height: 800,
        groundY: 590,
        palette: { skyTop: '#05050a', skyBot: '#15122b', sun: '#7c3aed', ground: '#0f0e1c', trim: '#a855f7', accent: '#7c3aed' },
        music: 'explore_caves',
        spawn: { x: 100, y: 500 },
        platforms: [
            { x: 0, y: 590, w: 860, h: 210 },
            { x: 1560, y: 590, w: 720, h: 210 },
            { x: 2440, y: 590, w: 1060, h: 210 },
            { x: 340, y: 470, w: 160, h: 18, oneWay: true },
            { x: 640, y: 375, w: 160, h: 18, oneWay: true },
            { x: 1700, y: 450, w: 180, h: 18, oneWay: true },
            { x: 2600, y: 440, w: 160, h: 18, oneWay: true },
            { x: 3080, y: 440, w: 160, h: 18, oneWay: true }
        ],
        movingPlatforms: [
            { x: 880, y: 500, w: 120, h: 16, vx: 85, vy: 0, minX: 860, maxX: 1120, minY: 500, maxY: 500 },
            { x: 1280, y: 440, w: 120, h: 16, vx: -85, vy: 0, minX: 1260, maxX: 1540, minY: 440, maxY: 440 }
        ],
        crumblingPlatforms: [
            { id: 'ab_crumb_1', x: 1140, y: 340, w: 110, h: 16 },
            { id: 'ab_crumb_2', x: 2300, y: 480, w: 110, h: 16 }
        ],
        invisiblePlatforms: [
            { x: 1960, y: 330, w: 150, h: 16 },
            { x: 2140, y: 250, w: 150, h: 16 }
        ],
        breakableWalls: [
            { id: 'ab_secret_wall', x: 2160, y: 460, w: 28, h: 130, label: 'Abyssal Seal Wall (Shadow/Void Breakable)' }
        ],
        walls: [
            { x: -30, y: 0, w: 30, h: 800 },
            { x: 3500, y: 0, w: 30, h: 800 }
        ],
        hazards: [
            { x: 860, y: 730, w: 700, h: 50, dmg: 24, type: 'void', label: 'Bottomless Void Tide' },
            { x: 2280, y: 730, w: 160, h: 50, dmg: 24, type: 'void', label: 'Void Chasm' }
        ],
        mechanisms: [
            {
                id: 'ab_void_scale',
                type: 'puzzle_node',
                puzzleType: 'sequence',
                puzzleTitle: 'Abyssal Creation Lock',
                x: 1760, y: 392,
                flag: 'abyss_truth_unlocked',
                rewardShards: 120,
                rewardItem: 'art_void_anchor',
                label: 'Creation Seal (Reward: Twilight Anchor)'
            }
        ],
        interactables: [
            { id: 'portal_ab_uk', type: 'passage', x: 55, y: 520, targetRegion: 'underground_kingdom', targetX: 2980, label: 'Climb: Underground Kingdom' },
            { id: 'shrine_ab', type: 'shrine', x: 460, y: 536, label: 'Abyssal Bench (Heal & Autosave)' },
            { id: 'ab_sdash_shrine', type: 'ability_shrine', x: 700, y: 320, ability: 'shadow_dash', label: 'Void Basin: Unlock Shadow Dash (Phase Through Enemies & Lasers)' },
            { id: 'portal_ab_core', type: 'passage', x: 3420, y: 520, targetRegion: 'heart_of_sun', targetX: 240, requiresBoss: 'abyssal_monarch', label: 'Abyssal Stair: Heart of the Sun' }
        ],
        npcs: [],
        chests: [
            { id: 'chest_ab_1', x: 2200, y: 215, items: ['shadow_core', 'greater_potion', 'relic_box'], shards: 130, isSecret: true },
            { id: 'chest_ab_2', x: 2220, y: 555, items: ['dawn_core_amulet', 'solar_vial'], shards: 120, isSecret: true }
        ],
        enemies: [
            { type: 'abyss_crawler', x: 560, y: 530 },
            { type: 'void_harbinger', x: 1680, y: 500 },
            { type: 'void_vessel', x: 1960, y: 520 },
            { type: 'abyss_crawler', x: 2140, y: 530 }
        ],
        miniBosses: [
            { bossId: 'void_seraph', triggerX: 1660, arenaMinX: 1560, arenaMaxX: 2220, spawnX: 2020, spawnY: 460 }
        ],
        bossTrigger: { bossId: 'abyssal_monarch', triggerX: 2660, arenaMinX: 2540, arenaMaxX: 3340, spawnX: 3120, spawnY: 460 }
    }
};

if (LD.REGIONS) {
    Object.assign(LD.REGIONS, LD.WORLD_EXPANSION);
}
