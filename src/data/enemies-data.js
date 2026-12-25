window.LD = window.LD || {};

/* 52 Unique Enemy Archetypes Across 16 Regions */
LD.ENEMY_CATALOGUE = {
    // --- Opening Companion Duo ---
    pip_slime: {
        name: 'Pip (Moss Slime)', w: 36, h: 32, hp: 28, dmg: 4, spd: 55, detect: 240, xp: 20, shards: [12, 18],
        loot: ['slime_sabre', 'moss_vest'], behavior: 'timid', isStarterDuo: true, tint: '#4ade80', baseSprite: 'pip_slime',
        acts: [
            { label: 'Smile and offer a warm greeting', mercy: 60, reply: '*Bloop!* Y-you aren\'t going to squish me?!' },
            { label: 'Hum softly with the Solar Resonator', mercy: 100, reply: '*Happy wiggle!* That song feels like warm sunshine! Can I come with you?' }
        ]
    },
    stray_drone: {
        name: 'Bzz-7 (Scout Drone)', w: 36, h: 36, hp: 32, dmg: 5, spd: 75, detect: 260, xp: 24, shards: [15, 22],
        loot: ['drone_bow', 'drone_helm'], behavior: 'timid', isStarterDuo: true, tint: '#fbbf24', baseSprite: 'stray_drone',
        acts: [
            { label: 'Wave peacefully and lower your weapon', mercy: 55, reply: '*BEEP?* Threat level dropping... You are not a raider!' },
            { label: 'Sync your Solar Resonator frequency', mercy: 100, reply: '*CHIME!* Resonator recognized! Ally protocol ready—let me join you!' }
        ]
    },

    // --- Forgotten Kingdom & Overgrown Wilds (1-10) ---
    corrupted_wolf:   { name: 'Corrupted Hound',     w: 36, h: 32, hp: 50,  dmg: 11, spd: 145, detect: 320, xp: 24, shards: [10, 18], loot: ['healing_potion', 'slime_gel'], behavior: 'melee', tint: '#fb7185', baseSprite: 'corrupted_wolf' },
    ancient_sentinel: { name: 'Ancient Sentinel',    w: 40, h: 48, hp: 90,  dmg: 16, spd: 95,  detect: 360, xp: 40, shards: [16, 25], loot: ['ancient_gear', 'sentinel_helm'], behavior: 'shield_melee', tint: '#94a3b8', baseSprite: 'ancient_sentinel' },
    ruin_crawler:     { name: 'Ruin Skitterer',      w: 32, h: 28, hp: 40,  dmg: 9,  spd: 175, detect: 300, xp: 20, shards: [10, 16], loot: ['ancient_gear', 'healing_potion'], behavior: 'skitter', tint: '#cbd5e1', baseSprite: 'corrupted_wolf' },
    stone_archer:     { name: 'Asterion Crossbowman',w: 38, h: 46, hp: 72,  dmg: 14, spd: 85,  detect: 420, xp: 34, shards: [14, 22], loot: ['dune_bow', 'ancient_gear'], behavior: 'ranged_ground', tint: '#a8a29e', baseSprite: 'ash_raider' },
    thorn_sprout:     { name: 'Bramble Snapper',     w: 34, h: 36, hp: 58,  dmg: 12, spd: 65,  detect: 300, xp: 26, shards: [12, 18], loot: ['slime_gel', 'healing_potion'], behavior: 'ambush', tint: '#22c55e', baseSprite: 'pip_slime' },
    vine_stalker:     { name: 'Briar Stalker',       w: 42, h: 48, hp: 95,  dmg: 17, spd: 135, detect: 360, xp: 44, shards: [18, 26], loot: ['slime_gel', 'supply_crate'], behavior: 'melee', tint: '#15803d', baseSprite: 'shadow_lurker' },
    spore_drifter:    { name: 'Spore Drifter',       w: 34, h: 34, hp: 62,  dmg: 13, spd: 95,  detect: 380, xp: 32, shards: [14, 22], loot: ['slime_gel', 'solar_vial'], behavior: 'exploder', tint: '#86efac', baseSprite: 'solar_wisp' },
    canopy_hornet:    { name: 'Canopy Lancer',       w: 34, h: 32, hp: 54,  dmg: 14, spd: 170, detect: 400, xp: 30, shards: [12, 20], loot: ['slime_gel', 'ancient_gear'], behavior: 'swooper', tint: '#a3e635', baseSprite: 'solar_wisp' },
    moss_golem:       { name: 'Overgrown Bulwark',   w: 50, h: 56, hp: 160, dmg: 22, spd: 72,  detect: 340, xp: 70, shards: [26, 38], loot: ['asterion_stone', 'moss_vest'], behavior: 'heavy_armor', tint: '#166534', baseSprite: 'elite_warden' },
    wild_shaman:      { name: 'Rootcaller Shaman',   w: 40, h: 50, hp: 105, dmg: 16, spd: 80,  detect: 420, xp: 56, shards: [22, 34], loot: ['prism_crystal', 'greater_potion'], behavior: 'summoner', summonType: 'thorn_sprout', tint: '#4ade80', baseSprite: 'void_harbinger' },

    // --- Crystal Caverns & Sunken Archives (11-20) ---
    crystal_mite:     { name: 'Prism Scuttler',      w: 32, h: 28, hp: 68,  dmg: 15, spd: 165, detect: 340, xp: 34, shards: [16, 24], loot: ['prism_crystal'], behavior: 'skitter', tint: '#38bdf8', baseSprite: 'corrupted_wolf' },
    geode_shell:      { name: 'Geode Shellback',     w: 42, h: 40, hp: 125, dmg: 18, spd: 80,  detect: 340, xp: 52, shards: [20, 30], loot: ['prism_crystal', 'sentinel_helm'], behavior: 'shield_melee', tint: '#60a5fa', baseSprite: 'ancient_sentinel' },
    shard_caster:     { name: 'Crystal Arcanist',    w: 38, h: 44, hp: 92,  dmg: 18, spd: 100, detect: 440, xp: 48, shards: [20, 30], loot: ['prism_crystal', 'crystal_staff'], behavior: 'ranged_fly', tint: '#7dd3fc', baseSprite: 'solar_wisp' },
    prism_bomber:     { name: 'Volatile Geode',      w: 36, h: 36, hp: 78,  dmg: 22, spd: 115, detect: 360, xp: 42, shards: [18, 28], loot: ['prism_crystal', 'star_dust'], behavior: 'exploder', tint: '#38bdf8', baseSprite: 'solar_wisp' },
    cavern_wyrm:      { name: 'Amethyst Stalker',    w: 44, h: 44, hp: 135, dmg: 21, spd: 150, detect: 380, xp: 62, shards: [24, 36], loot: ['prism_crystal', 'night_fang'], behavior: 'teleporter', tint: '#a855f7', baseSprite: 'shadow_lurker' },
    sunken_scribe:    { name: 'Drowned Archivist',   w: 38, h: 48, hp: 110, dmg: 19, spd: 90,  detect: 420, xp: 54, shards: [22, 34], loot: ['solar_vial', 'prism_crystal'], behavior: 'ranged_ground', tint: '#2dd4bf', baseSprite: 'void_harbinger' },
    ink_mimic:        { name: 'Living Grimoire',     w: 36, h: 38, hp: 96,  dmg: 20, spd: 145, detect: 380, xp: 48, shards: [20, 32], loot: ['star_dust', 'supply_crate'], behavior: 'swooper', tint: '#818cf8', baseSprite: 'stray_drone' },
    abyssal_tide_mage:{ name: 'Sunken Spellweaver',  w: 44, h: 52, hp: 145, dmg: 22, spd: 95,  detect: 450, xp: 74, shards: [28, 42], loot: ['prism_crystal', 'greater_potion'], behavior: 'summoner', summonType: 'ink_mimic', tint: '#38bdf8', baseSprite: 'void_harbinger' },
    rune_warden:      { name: 'Library Glyph-Guard', w: 48, h: 56, hp: 185, dmg: 25, spd: 100, detect: 380, xp: 88, shards: [34, 48], loot: ['ancient_gear', 'spark_gauntlets'], behavior: 'elite', tint: '#6366f1', baseSprite: 'elite_warden' },
    echo_phantom:     { name: 'Archive Echo Phantom',w: 40, h: 48, hp: 120, dmg: 21, spd: 140, detect: 420, xp: 64, shards: [24, 38], loot: ['star_dust', 'shadow_core'], behavior: 'teleporter', tint: '#a5f3fc', baseSprite: 'shadow_lurker' },

    // --- Ashen Kingdom & Clockwork Depths (21-32) ---
    solar_wisp:       { name: 'Solar Flare Wisp',    w: 34, h: 34, hp: 70,  dmg: 15, spd: 120, detect: 420, xp: 38, shards: [16, 24], loot: ['solar_vial', 'star_dust'], behavior: 'ranged_fly', tint: '#facc15', baseSprite: 'solar_wisp' },
    ash_raider:       { name: 'Ash Faction Raider',  w: 38, h: 48, hp: 120, dmg: 20, spd: 135, detect: 400, xp: 56, shards: [22, 34], loot: ['ash_hatchet', 'healing_potion'], behavior: 'melee', tint: '#f97316', baseSprite: 'ash_raider' },
    cinder_hound:     { name: 'Cinder Mastiff',      w: 38, h: 34, hp: 98,  dmg: 19, spd: 180, detect: 380, xp: 48, shards: [18, 28], loot: ['phoenix_ash', 'healing_potion'], behavior: 'skitter', tint: '#ef4444', baseSprite: 'corrupted_wolf' },
    pyre_zealot:      { name: 'Ashen Pyromancer',    w: 40, h: 50, hp: 132, dmg: 23, spd: 105, detect: 450, xp: 68, shards: [26, 38], loot: ['phoenix_ash', 'crimson_loop'], behavior: 'ranged_heavy', tint: '#fb923c', baseSprite: 'void_harbinger' },
    slag_brute:       { name: 'Molten Slag Brute',   w: 52, h: 58, hp: 230, dmg: 29, spd: 82,  detect: 360, xp: 105,shards: [38, 56], loot: ['asterion_stone', 'greater_potion'], behavior: 'heavy_armor', tint: '#ea580c', baseSprite: 'solar_titan' },
    flare_kamikaze:   { name: 'Unstable Flare Core', w: 34, h: 34, hp: 85,  dmg: 26, spd: 145, detect: 400, xp: 52, shards: [20, 32], loot: ['star_dust', 'solar_vial'], behavior: 'exploder', tint: '#fde047', baseSprite: 'solar_wisp' },
    clockwork_spider: { name: 'Brass Gear-Crawler',  w: 36, h: 32, hp: 108, dmg: 19, spd: 155, detect: 360, xp: 54, shards: [22, 34], loot: ['ancient_gear', 'drone_capacitor'], behavior: 'skitter', tint: '#d97706', baseSprite: 'corrupted_wolf' },
    piston_automaton: { name: 'Piston Striker',      w: 46, h: 54, hp: 195, dmg: 26, spd: 95,  detect: 380, xp: 92, shards: [34, 50], loot: ['ancient_gear', 'drone_helm'], behavior: 'heavy_armor', tint: '#b45309', baseSprite: 'elite_warden' },
    tesla_turret:     { name: 'Arc-Coil Sentinel',   w: 38, h: 42, hp: 130, dmg: 22, spd: 40,  detect: 460, xp: 64, shards: [26, 38], loot: ['drone_capacitor', 'solar_vial'], behavior: 'ranged_ground', tint: '#fde047', baseSprite: 'stray_drone' },
    gear_summoner:    { name: 'Clockwork Machinist', w: 42, h: 50, hp: 155, dmg: 21, spd: 90,  detect: 440, xp: 82, shards: [30, 44], loot: ['ancient_gear', 'supply_crate'], behavior: 'summoner', summonType: 'clockwork_spider', tint: '#f59e0b', baseSprite: 'ash_raider' },
    pendulum_blade:   { name: 'Gyro-Saw Drone',      w: 38, h: 38, hp: 115, dmg: 24, spd: 175, detect: 420, xp: 66, shards: [24, 36], loot: ['drone_capacitor', 'windstep_greaves'], behavior: 'swooper', tint: '#fbbf24', baseSprite: 'stray_drone' },
    steam_juggernaut: { name: 'Boiler Juggernaut',   w: 54, h: 60, hp: 265, dmg: 31, spd: 78,  detect: 380, xp: 120,shards: [42, 62], loot: ['asterion_stone', 'solar_cuirass'], behavior: 'shield_melee', tint: '#92400e', baseSprite: 'solar_titan' },

    // --- Frozen Cathedral & Royal Gardens (33-41) ---
    frost_wisp:       { name: 'Rime Shard Wisp',     w: 34, h: 34, hp: 110, dmg: 21, spd: 130, detect: 440, xp: 60, shards: [24, 36], loot: ['prism_crystal', 'solar_vial'], behavior: 'ranged_fly', tint: '#bae6fd', baseSprite: 'solar_wisp' },
    ice_skater:       { name: 'Glacial Lancer',      w: 40, h: 48, hp: 150, dmg: 24, spd: 185, detect: 420, xp: 76, shards: [28, 42], loot: ['sun_lance', 'greater_potion'], behavior: 'melee', tint: '#7dd3fc', baseSprite: 'ash_raider' },
    cathedral_cleric: { name: 'Frozen Choir Acolyte',w: 40, h: 50, hp: 140, dmg: 22, spd: 95,  detect: 450, xp: 74, shards: [28, 40], loot: ['greater_potion', 'prism_crystal'], behavior: 'summoner', summonType: 'frost_wisp', tint: '#e0f2fe', baseSprite: 'void_harbinger' },
    permafrost_knight:{ name: 'Permafrost Templar',  w: 50, h: 58, hp: 240, dmg: 29, spd: 92,  detect: 380, xp: 112,shards: [40, 58], loot: ['sentinel_helm', 'greater_potion'], behavior: 'shield_melee', tint: '#38bdf8', baseSprite: 'elite_warden' },
    hail_elemental:   { name: 'Hailstorm Core',      w: 38, h: 38, hp: 125, dmg: 25, spd: 135, detect: 420, xp: 68, shards: [26, 38], loot: ['prism_crystal', 'star_dust'], behavior: 'exploder', tint: '#93c5fd', baseSprite: 'solar_wisp' },
    royal_petal_blade:{ name: 'Royal Rose Dancer',   w: 40, h: 48, hp: 165, dmg: 25, spd: 165, detect: 420, xp: 86, shards: [32, 46], loot: ['night_fang', 'greater_potion'], behavior: 'teleporter', tint: '#fb7185', baseSprite: 'ash_raider' },
    garden_sentinel:  { name: 'Ivory Palace Guard',  w: 46, h: 54, hp: 220, dmg: 27, spd: 105, detect: 400, xp: 104,shards: [38, 54], loot: ['solar_cuirass', 'ancient_gear'], behavior: 'elite', tint: '#fde047', baseSprite: 'ancient_sentinel' },
    thorn_matron:     { name: 'Crown Briar Weaver',  w: 44, h: 52, hp: 175, dmg: 24, spd: 100, detect: 450, xp: 92, shards: [34, 50], loot: ['slime_gel', 'relic_box'], behavior: 'summoner', summonType: 'thorn_sprout', tint: '#10b981', baseSprite: 'void_harbinger' },
    nectar_hornet:    { name: 'Gilded Royal Wasp',   w: 36, h: 34, hp: 130, dmg: 23, spd: 185, detect: 430, xp: 72, shards: [28, 40], loot: ['star_dust', 'greater_potion'], behavior: 'swooper', tint: '#facc15', baseSprite: 'solar_wisp' },

    // --- Underground Kingdom, Shattered City, Solar Observatory, The Abyss, Final Sanctuary (42-52) ---
    shadow_lurker:    { name: 'Shadow Lurker',       w: 38, h: 42, hp: 120, dmg: 20, spd: 160, detect: 390, xp: 58, shards: [22, 34], loot: ['shadow_core', 'prism_crystal'], behavior: 'teleporter', tint: '#7c3aed', baseSprite: 'shadow_lurker' },
    elite_warden:     { name: 'Elite Brass Warden',  w: 48, h: 56, hp: 195, dmg: 26, spd: 108, detect: 400, xp: 96, shards: [36, 52], loot: ['spark_gauntlets', 'greater_potion'], behavior: 'elite', tint: '#f59e0b', baseSprite: 'elite_warden' },
    solar_titan:      { name: 'Solar Titan',         w: 52, h: 58, hp: 250, dmg: 30, spd: 96,  detect: 440, xp: 120,shards: [44, 64], loot: ['phoenix_ash', 'crimson_loop'], behavior: 'ranged_heavy', tint: '#f97316', baseSprite: 'solar_titan' },
    void_harbinger:   { name: 'Void Harbinger',      w: 48, h: 56, hp: 235, dmg: 28, spd: 125, detect: 450, xp: 118,shards: [44, 64], loot: ['shadow_core', 'greater_potion'], behavior: 'ranged_fly', tint: '#a855f7', baseSprite: 'void_harbinger' },
    skyline_assassin: { name: 'Shattered Blade',     w: 38, h: 48, hp: 190, dmg: 28, spd: 190, detect: 440, xp: 98, shards: [36, 54], loot: ['night_fang', 'greater_potion'], behavior: 'teleporter', tint: '#f43f5e', baseSprite: 'ash_raider' },
    city_artillery:   { name: 'Citadel Siege-Bot',   w: 48, h: 52, hp: 245, dmg: 30, spd: 80,  detect: 480, xp: 115,shards: [42, 60], loot: ['drone_capacitor', 'supply_crate'], behavior: 'ranged_heavy', tint: '#64748b', baseSprite: 'elite_warden' },
    prism_turret:     { name: 'Observatory Prism-Eye',w: 38, h: 42, hp: 175, dmg: 27, spd: 90, detect: 500, xp: 96, shards: [36, 52], loot: ['prism_crystal', 'star_dust'], behavior: 'ranged_fly', tint: '#fde047', baseSprite: 'stray_drone' },
    solar_seraph:     { name: 'Helios Construct',    w: 48, h: 56, hp: 270, dmg: 32, spd: 125, detect: 460, xp: 132,shards: [48, 70], loot: ['star_dust', 'solar_cuirass'], behavior: 'elite', tint: '#fef08a', baseSprite: 'ancient_sentinel' },
    abyss_crawler:    { name: 'Abyssal Tendril-Fiend',w: 44, h: 44, hp: 260, dmg: 33, spd: 170, detect: 440, xp: 130,shards: [48, 68], loot: ['shadow_core', 'greater_potion'], behavior: 'skitter', tint: '#4c1d95', baseSprite: 'corrupted_wolf' },
    void_vessel:      { name: 'Hollow Shade Vessel', w: 46, h: 54, hp: 285, dmg: 34, spd: 135, detect: 460, xp: 140,shards: [52, 74], loot: ['shadow_core', 'relic_box'], behavior: 'exploder', tint: '#312e81', baseSprite: 'shadow_lurker' },
    sanctuary_paragon:{ name: 'First Light Paragon', w: 54, h: 62, hp: 340, dmg: 38, spd: 118, detect: 480, xp: 165,shards: [60, 86], loot: ['phoenix_ash', 'greater_potion'], behavior: 'heavy_armor', tint: '#fffbeb', baseSprite: 'solar_titan' }
};
