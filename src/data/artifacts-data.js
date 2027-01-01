window.LD = window.LD || {};

/* 32 Unique Magical Artifacts + Upgrade Tiers + Synergy Combinations */
LD.ARTIFACTS_DATA = {
    art_phoenix_heart: {
        id: 'art_phoenix_heart', name: 'Heart of the Phoenix', type: 'artifact', rarity: 'legendary',
        active: false, upgradable: true, maxTier: 3, stats: { hpMax: 30, atk: 5 },
        uniqueEffect: 'phoenix_jump', color: '#fb923c',
        desc: 'Grants an additional Air Jump and triggers a fiery explosion on landing (radius & damage scale with Tier).',
        lore: 'A living ember from Solara\'s crown that refuses to let its bearer fall.'
    },
    art_shadow_core: {
        id: 'art_shadow_core', name: 'Shadow Core', type: 'artifact', rarity: 'epic',
        active: true, cooldown: 7, solarCost: 12, upgradable: true, maxTier: 3, stats: { spd: 18 },
        uniqueEffect: 'shadow_phase', color: '#a855f7',
        desc: 'Active [G]: Dissolve into shadow for 1.6s, phasing safely through enemies, lasers, and shadow barriers.',
        lore: 'Condensed darkness from the Abyss—solid to walls, invisible to blades.'
    },
    art_gravity_shard: {
        id: 'art_gravity_shard', name: 'Gravity Shard', type: 'artifact', rarity: 'epic',
        active: true, cooldown: 8, solarCost: 16, upgradable: true, maxTier: 3, stats: { solarMax: 20 },
        uniqueEffect: 'gravity_flip', color: '#38bdf8',
        desc: 'Active [G]: Temporarily reverse gravity for 3.2s to reach ceiling routes and evade ground attacks.',
        lore: 'Broken from the Last Astronomer\'s astrolabe; weight bends to its shimmer.'
    },
    art_storm_pendant: {
        id: 'art_storm_pendant', name: 'Storm Pendant', type: 'artifact', rarity: 'rare',
        active: false, upgradable: true, maxTier: 3, stats: { spd: 20, crit: 6 },
        uniqueEffect: 'lightning_dash', color: '#fde047',
        desc: 'Transforms Dodge/Dash into a Lightning Dash that shocks enemies along your path and powers relays.',
        lore: 'Forged inside the Clockwork Depths to channel storm arcs through brass armor.'
    },
    art_time_fragment: {
        id: 'art_time_fragment', name: 'Time Fragment', type: 'artifact', rarity: 'legendary',
        active: true, cooldown: 11, solarCost: 22, upgradable: true, maxTier: 3, stats: { solarMax: 25 },
        uniqueEffect: 'time_slow', color: '#67e8f9',
        desc: 'Active [G]: Slows nearby enemies, projectiles, and moving hazards by 65% for 4.2s.',
        lore: 'A splinter of frozen seconds rescued from the Sunken Archives.'
    },
    art_void_heart: {
        id: 'art_void_heart', name: 'Void Heart', type: 'artifact', rarity: 'legendary',
        active: true, cooldown: 7, solarCost: 18, upgradable: true, maxTier: 3, stats: { atk: 8, hpMax: 35 },
        uniqueEffect: 'void_pulse', color: '#7c3aed',
        desc: 'Active [G]: Unleashes an Abyssal Nova that shatters Void Walls & reveals hidden Abyssal gates.',
        lore: 'Beats only in total silence. The Monarch of the Deep once wore it.'
    },
    art_solar_emblem: {
        id: 'art_solar_emblem', name: 'Solar Emblem', type: 'artifact', rarity: 'rare',
        active: true, cooldown: 3.5, solarCost: 10, upgradable: true, maxTier: 3, stats: { solarMax: 25, atk: 4 },
        uniqueEffect: 'solar_lance', color: '#facc15',
        desc: 'Charges Solar faster outdoors and Active [G] fires a piercing Solar Lance that activates sun locks.',
        lore: 'Standard crest of the Observatory Wardens.'
    },
    art_crystal_soul: {
        id: 'art_crystal_soul', name: 'Crystal Soul', type: 'artifact', rarity: 'epic',
        active: true, cooldown: 4.5, solarCost: 12, upgradable: true, maxTier: 3, stats: { def: 6 },
        uniqueEffect: 'crystal_platform', color: '#60a5fa',
        desc: 'Active [G]: Conjures a solid temporary Crystal Platform beneath you and reflects projectiles when parrying.',
        lore: 'Grown in the heart of Crystal Caverns where light turns solid.'
    },
    art_blood_moon: {
        id: 'art_blood_moon', name: 'Blood Moon Relic', type: 'artifact', rarity: 'epic',
        active: false, upgradable: true, maxTier: 3, stats: { atk: 10, crit: 10 },
        uniqueEffect: 'blood_counter', color: '#f43f5e',
        desc: '+35% Attack & Magic power below 50% HP, and triggers a Crimson Counter-Slash on timed Dodge/Parry.',
        lore: 'Stained with the first red flare that split the sky.'
    },
    art_echo_bell: {
        id: 'art_echo_bell', name: 'Echo Bell', type: 'artifact', rarity: 'rare',
        active: true, cooldown: 5, solarCost: 8, upgradable: true, maxTier: 3, stats: { solarMax: 15 },
        uniqueEffect: 'echo_reveal', color: '#a5f3fc',
        desc: 'Active [G]: Rings a resonant chime that reveals invisible platforms, secret walls, and echoes past memories.',
        lore: 'Its silver tongue remembers every footstep ever taken in Asterion.'
    },
    art_pacifist_halo: {
        id: 'art_pacifist_halo', name: 'Halo of Gentle Light', type: 'artifact', rarity: 'epic',
        active: false, upgradable: true, maxTier: 3, stats: { hpMax: 30, def: 5 },
        uniqueEffect: 'mercy_boost', color: '#86efac',
        desc: '+35% Mercy gained when Talking, and gently restores HP when walking peacefully.',
        lore: 'Crafted by diplomats of Aetheris who believed even stars listen to kindness.'
    },
    art_chrono_prism: {
        id: 'art_chrono_prism', name: 'Chrono-Resonance Prism', type: 'artifact', rarity: 'rare',
        active: false, upgradable: true, maxTier: 3, stats: { solarMax: 30, spd: 20 },
        uniqueEffect: 'chrono_xp', color: '#38bdf8',
        desc: '+20% XP gain and reduces Dash cooldown by 25%.',
        lore: 'Refracts 7 days of dying starlight into crystalline clarity.'
    },
    art_solar_heart: {
        id: 'art_solar_heart', name: 'Miniature Solar Heart', type: 'artifact', rarity: 'legendary',
        active: false, upgradable: true, maxTier: 3, stats: { hpMax: 45, solarMax: 40, atk: 6 },
        uniqueEffect: 'solar_regen', color: '#f59e0b',
        desc: 'Continuously restores Solar Energy and empowers all Resonator abilities (+20% DMG).',
        lore: 'A flawless spark salvaged from the Heart of the Sun.'
    },
    art_echo_stone: {
        id: 'art_echo_stone', name: 'Aetheris Echo Stone', type: 'artifact', rarity: 'rare',
        active: false, stats: { crit: 15, atk: 6 },
        uniqueEffect: 'echo_strike', color: '#c084fc',
        desc: 'Critical hits restore +6 Solar Energy and echo with bonus light.',
        lore: 'Hums in harmony with the crystalline caves beneath Aetheris.'
    },
    art_aether_compass: {
        id: 'art_aether_compass', name: 'Wayfinder Compass', type: 'artifact', rarity: 'uncommon',
        active: false, stats: { spd: 30, stamMax: 20 },
        uniqueEffect: 'treasure_luck', color: '#fbbf24',
        desc: '+30 Speed, +20 Stamina, and improves rare Loot Box & Chest drops.',
        lore: 'Points straight toward forgotten caches.'
    },
    art_void_anchor: {
        id: 'art_void_anchor', name: 'Twilight Anchor', type: 'artifact', rarity: 'epic',
        active: false, stats: { def: 10, hpMax: 40 },
        uniqueEffect: 'shadow_evade', color: '#6366f1',
        desc: 'Extends dodge invulnerability frames and reduces knockback taken.',
        lore: 'Forged from Nyx\'s calm darkness.'
    },
    art_gale_cloak: {
        id: 'art_gale_cloak', name: 'Galeweaver Cloak', type: 'artifact', rarity: 'rare',
        active: false, stats: { spd: 24, stamMax: 25 },
        uniqueEffect: 'wall_climb', color: '#4ade80',
        desc: 'Allows agile Wall Climbing (hold Jump/Up on walls) and boosts aerial control.',
        lore: 'Woven from sky-vines of the Overgrown Wilds.'
    },
    art_frost_sigil: {
        id: 'art_frost_sigil', name: 'Frostbite Sigil', type: 'artifact', rarity: 'rare',
        active: false, stats: { def: 7, crit: 8 },
        uniqueEffect: 'ice_grip', color: '#bae6fd',
        desc: 'Grants perfect traction on icy surfaces in Frozen Cathedral and chills struck enemies.',
        lore: 'Carved from eternal cathedral rime.'
    },
    art_clockwork_gyro: {
        id: 'art_clockwork_gyro', name: 'Clockwork Gyro', type: 'artifact', rarity: 'rare',
        active: false, stats: { spd: 15, def: 4 },
        uniqueEffect: 'hover_glide', color: '#d97706',
        desc: 'Hold Jump while falling to deploy a gentle brass glide-stabilizer.',
        lore: 'A self-balancing gyroscope from the Clockwork Depths.'
    },
    art_thorn_crown: {
        id: 'art_thorn_crown', name: 'Briar Sovereign Crown', type: 'artifact', rarity: 'uncommon',
        active: false, stats: { atk: 5, def: 6 },
        uniqueEffect: 'thorn_ward', color: '#22c55e',
        desc: 'Immunity to thorny bramble hazards and reflects 25% melee damage back to attackers.',
        lore: 'Entwined thorns from the Royal Gardens.'
    },
    art_bouncer_core: {
        id: 'art_bouncer_core', name: 'Kinetic Spring Core', type: 'artifact', rarity: 'uncommon',
        active: false, stats: { spd: 18, atk: 4 },
        uniqueEffect: 'pogo_master', color: '#38bdf8',
        desc: 'Supercharges downward Pogo Strikes (+35% bounce height & refreshes Air Jump).',
        lore: 'Recovered from Clockwork Piston vaults.'
    },
    art_lodestone: {
        id: 'art_lodestone', name: 'Astral Lodestone', type: 'artifact', rarity: 'common',
        active: false, stats: { stamMax: 15 },
        uniqueEffect: 'loot_magnet', color: '#facc15',
        desc: 'Magnetically pulls distant Solar Shards & loot drops across the room.',
        lore: 'A humming shard of magnetized star-iron.'
    },
    art_sunken_tome: {
        id: 'art_sunken_tome', name: 'Sunken Arcanum', type: 'artifact', rarity: 'epic',
        active: false, stats: { solarMax: 45, atk: 7 },
        uniqueEffect: 'quick_cooldown', color: '#818cf8',
        desc: 'Reduces all Active Artifact cooldowns by 30% and boosts ranged/magic damage.',
        lore: 'Waterproof parchment salvaged from the Sunken Archives.'
    },
    art_titan_plating: {
        id: 'art_titan_plating', name: 'Titan Bastion Core', type: 'artifact', rarity: 'epic',
        active: false, stats: { def: 14, hpMax: 60 },
        uniqueEffect: 'charged_poise', color: '#94a3b8',
        desc: 'Grants knockback immunity while charging Heavy Attacks and increases Heavy damage by +25%.',
        lore: 'Plate-core from the Clockwork Titan.'
    },
    art_astral_eye: {
        id: 'art_astral_eye', name: 'Eye of the Astronomer', type: 'artifact', rarity: 'rare',
        active: false, stats: { crit: 14, solarMax: 20 },
        uniqueEffect: 'secret_sense', color: '#c084fc',
        desc: 'Highlights nearby breakable secret walls and hidden chests with a violet beacon.',
        lore: 'Nothing beneath the dome escapes its lens.'
    },
    art_ember_boots: {
        id: 'art_ember_boots', name: 'Cinderstep Spurs', type: 'artifact', rarity: 'uncommon',
        active: false, stats: { spd: 28, atk: 4 },
        uniqueEffect: 'dash_burn', color: '#fb7185',
        desc: 'Dashing leaves scorching solar embers that ignite pursuing foes.',
        lore: 'Forged in the Ashen Kingdom\'s ruins.'
    },
    art_mirror_shard: {
        id: 'art_mirror_shard', name: 'Reflective Prism Shard', type: 'artifact', rarity: 'rare',
        active: false, stats: { def: 8, solarMax: 15 },
        uniqueEffect: 'block_reflect', color: '#e0f2fe',
        desc: 'Blocking or Parrying deflects enemy projectiles right back at them.',
        lore: 'Polished glass from the Solar Observatory.'
    },
    art_sanctuary_seal: {
        id: 'art_sanctuary_seal', name: 'Sanctuary Oath Seal', type: 'artifact', rarity: 'legendary',
        active: false, stats: { hpMax: 50, def: 8 },
        uniqueEffect: 'second_wind', color: '#fde047',
        desc: 'Survive a fatal blow once per region with 30% HP and a golden shockwave.',
        lore: 'A promise sealed before the First Dawn.'
    },
    art_starlight_lantern: {
        id: 'art_starlight_lantern', name: 'Starlight Lantern', type: 'artifact', rarity: 'rare',
        active: false, stats: { crit: 16, solarMax: 25 },
        uniqueEffect: 'abyss_light', color: '#fef08a',
        desc: 'Pierces Abyssal darkness, reveals shadow ambushes, and boosts Crit damage.',
        lore: 'Burns steadily even where air itself grows cold.'
    },
    art_vampiric_fang: {
        id: 'art_vampiric_fang', name: 'Crimson Fang Charm', type: 'artifact', rarity: 'rare',
        active: false, stats: { atk: 8, crit: 8 },
        uniqueEffect: 'kill_siphon', color: '#e11d48',
        desc: 'Restores +12 HP on every enemy defeat or +8 HP on timed Parry.',
        lore: 'Taken from apex beasts of the Shattered City.'
    },
    art_royal_signet: {
        id: 'art_royal_signet', name: 'Signet of Asterion Kings', type: 'artifact', rarity: 'legendary',
        active: false, stats: { atk: 12, def: 10, hpMax: 45 },
        uniqueEffect: 'royal_aura', color: '#facc15',
        desc: 'Summons spectral guardian blades around you during combo finishers.',
        lore: 'Worn by the Forgotten King before the sky fractured.'
    },
    art_first_dawn_crest: {
        id: 'art_first_dawn_crest', name: 'Crest of the First Light', type: 'artifact', rarity: 'legendary',
        active: true, cooldown: 9, solarCost: 24, upgradable: true, maxTier: 3, stats: { atk: 15, solarMax: 50, crit: 12 },
        uniqueEffect: 'dawn_cataclysm', color: '#fffbeb',
        desc: 'Active [G]: Calls down a blinding pillar of First Light that smites all nearby foes and purifies hazards.',
        lore: 'Awarded only to those who overcome the First Light itself.'
    },
    art_first_vow: {
        id: 'art_first_vow', name: 'The Votive Seal', type: 'artifact', rarity: 'legendary',
        active: true, cooldown: 12, solarCost: 24, upgradable: true, maxTier: 3, stats: { hpMax: 35, def: 8, solarMax: 15 },
        uniqueEffect: 'votive_ward', color: '#c4b5fd',
        desc: 'Active [G]: Rings a quiet ward that clears nearby hostile shots, steadies you against harm, and restores a little health.',
        lore: 'Not a key, but proof that someone listened before choosing. The final console recognizes its bearer as a witness.'
    }
};

/* Special Artifact Combination Synergies */
LD.ARTIFACT_SYNERGIES = [
    { id: 'syn_supernova',   name: 'Solar Supernova',     req: ['art_phoenix_heart', 'art_solar_emblem'],   desc: 'Air jump explosions & Solar Lances deal +35% damage.' },
    { id: 'syn_phantom',     name: 'Abyssal Phantom',     req: ['art_shadow_core', 'art_void_heart'],       desc: 'Shadow Phase cooldown -30% & releases void sparks.' },
    { id: 'syn_rift',        name: 'Celestial Rift',      req: ['art_gravity_shard', 'art_time_fragment'],  desc: '+25 Max Solar & Time Slow lasts 1.5s longer.' },
    { id: 'syn_illusionist', name: 'Crystal Resonator',   req: ['art_crystal_soul', 'art_echo_bell'],       desc: 'Crystal Platforms restore +4 Solar/s while standing on them.' },
    { id: 'syn_tempest',     name: 'Tempest Fury',        req: ['art_storm_pendant', 'art_blood_moon'],     desc: 'Lightning Dash always triggers a critical shock.' },
    { id: 'syn_mercy',       name: 'Voice of Mercy',      req: ['art_pacifist_halo', 'art_echo_bell'],      desc: 'Talking to enemies & bosses grants +50% extra Mercy!' },
    { id: 'syn_skywarden',   name: 'Skyward Acrobat',     req: ['art_gale_cloak', 'art_bouncer_core'],      desc: 'Wall Jumps & Pogo Bounces grant +15% Attack Speed.' },
    { id: 'syn_architect',   name: 'Architect Ascendant', req: ['art_solar_heart', 'art_first_dawn_crest'], desc: 'All Resonator & Active Artifact costs halved!' }
];

// Merge all artifacts cleanly into LD.ITEMS once items-data.js has loaded
if (LD.ITEMS) {
    Object.assign(LD.ITEMS, LD.ARTIFACTS_DATA);
}
