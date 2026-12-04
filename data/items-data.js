window.LD = window.LD || {};

LD.RARITIES = {
    common:    { label: 'Common',    color: '#d5d9e6', mult: 1.0, sell: 10 },
    uncommon:  { label: 'Uncommon',  color: '#54d68c', mult: 1.2, sell: 22 },
    rare:      { label: 'Rare',      color: '#5aa9ff', mult: 1.45, sell: 45 },
    epic:      { label: 'Epic',      color: '#c07bff', mult: 1.75, sell: 85 },
    legendary: { label: 'Legendary', color: '#ffbe42', mult: 2.2, sell: 160 }
};

LD.WEAPON_TYPES = {
    sword:      { name: 'Sword',         speed: 0.30, heavyTime: 0.55, range: 64,  stam: 12, knock: 160, style: 'slash',      special: 'Whirlwind Arc' },
    greatsword: { name: 'Greatsword',    speed: 0.52, heavyTime: 0.80, range: 86,  stam: 22, knock: 280, style: 'slam',       special: 'Sundering Cleave' },
    axe:        { name: 'Axe',           speed: 0.44, heavyTime: 0.68, range: 70,  stam: 18, knock: 230, style: 'cleave',     special: 'Executioner Chop' },
    dagger:     { name: 'Dagger',        speed: 0.18, heavyTime: 0.36, range: 46,  stam: 7,  knock: 90,  style: 'flurry',     special: 'Twin Shadow Cut' },
    spear:      { name: 'Spear',         speed: 0.36, heavyTime: 0.60, range: 98,  stam: 14, knock: 180, style: 'thrust',     special: 'Piercing Lunge' },
    bow:        { name: 'Bow',           speed: 0.34, heavyTime: 0.62, range: 440, stam: 11, knock: 120, style: 'projectile', special: 'Solar Volley' },
    staff:      { name: 'Magical Staff', speed: 0.40, heavyTime: 0.65, range: 380, stam: 14, knock: 140, style: 'orb',        special: 'Astral Nova' }
};

LD.ITEMS = {
    // === WEAPONS ===
    rustblade: {
        id: 'rustblade', name: 'Wanderer Rustblade', type: 'equipment', slot: 'weapon', weaponCat: 'sword',
        rarity: 'common', stats: { atk: 12, crit: 5 },
        desc: 'A weathered iron sword carried across the Forgotten Lands.'
    },
    iron_greatsword: {
        id: 'iron_greatsword', name: 'Asterion Claymore', type: 'equipment', slot: 'weapon', weaponCat: 'greatsword',
        rarity: 'uncommon', stats: { atk: 24, def: 2, crit: 4 },
        desc: 'Heavy twin-edged blade forged by outer-wall sentinels.'
    },
    ash_hatchet: {
        id: 'ash_hatchet', name: 'Cinder Cleaver', type: 'equipment', slot: 'weapon', weaponCat: 'axe',
        rarity: 'uncommon', stats: { atk: 20, crit: 8 },
        desc: 'Balanced iron axe stained with ash from the eastern wastes.'
    },
    night_fang: {
        id: 'night_fang', name: 'Vesper Fang', type: 'equipment', slot: 'weapon', weaponCat: 'dagger',
        rarity: 'rare', stats: { atk: 15, crit: 20, spd: 20 },
        desc: 'Twin-edged obsidian dagger built for swift lethal strikes.'
    },
    sun_lance: {
        id: 'sun_lance', name: 'Helios Pike', type: 'equipment', slot: 'weapon', weaponCat: 'spear',
        rarity: 'rare', stats: { atk: 21, crit: 10 },
        desc: 'Long bronze spear tipped with resonant solar glass.'
    },
    dune_bow: {
        id: 'dune_bow', name: 'Sirocco Recurve', type: 'equipment', slot: 'weapon', weaponCat: 'bow',
        rarity: 'uncommon', stats: { atk: 17, crit: 14 },
        desc: 'Horn-laminated desert bow firing high-velocity bolts.'
    },
    crystal_staff: {
        id: 'crystal_staff', name: 'Resonant Scepter', type: 'equipment', slot: 'weapon', weaponCat: 'staff',
        rarity: 'rare', stats: { atk: 19, solarMax: 25, crit: 10 },
        desc: 'Channels solar energy into focused arcane spheres.'
    },
    argos_greatblade: {
        id: 'argos_greatblade', name: 'Corebreaker of Asterion', type: 'equipment', slot: 'weapon', weaponCat: 'greatsword',
        rarity: 'legendary', stats: { atk: 42, def: 6, crit: 12 }, uniqueEffect: 'lifesteal_solar',
        desc: 'Argos\'s monumental blade. Restores 4 Solar Energy on every hit.',
        lore: 'Forged for the First Warden when the Sky-Furnace was sealed. Even stone remembers its oath.'
    },
    solara_flarebow: {
        id: 'solara_flarebow', name: 'Dawnfeather Longbow', type: 'equipment', slot: 'weapon', weaponCat: 'bow',
        rarity: 'legendary', stats: { atk: 36, crit: 24, spd: 18 }, uniqueEffect: 'burn_arrows',
        desc: 'Fires blazing solar arrows that ignite targets.',
        lore: 'Plucked from Solara\'s uncorrupted crown before the Third Flare fractured the sky.'
    },
    nyx_voidstaff: {
        id: 'nyx_voidstaff', name: 'Eclipse Conduit', type: 'equipment', slot: 'weapon', weaponCat: 'staff',
        rarity: 'legendary', stats: { atk: 38, solarMax: 45, crit: 18 }, uniqueEffect: 'void_drain',
        desc: 'Fires shadow-solar bolts that siphon Health on critical hits.',
        lore: 'In the depths below Asterion, darkness was never the enemy of light—only its shelter.'
    },

    // === ARMOR & ACCESSORIES ===
    traveler_hood: {
        id: 'traveler_hood', name: 'Traveler Hood', type: 'equipment', slot: 'helmet',
        rarity: 'common', stats: { def: 2, hpMax: 10 }, desc: 'Woven cloak hood offering modest shelter.'
    },
    sentinel_helm: {
        id: 'sentinel_helm', name: 'Sentinel Visor', type: 'equipment', slot: 'helmet',
        rarity: 'rare', stats: { def: 6, hpMax: 30 }, desc: 'Engraved bronze helm worn by ruin guardians.'
    },
    traveler_coat: {
        id: 'traveler_coat', name: 'Ashen Brigandine', type: 'equipment', slot: 'chest',
        rarity: 'common', stats: { def: 4, hpMax: 20 }, desc: 'Stitched leather reinforced against claws.'
    },
    solar_cuirass: {
        id: 'solar_cuirass', name: 'Aegis of the First Dawn', type: 'equipment', slot: 'chest',
        rarity: 'epic', stats: { def: 12, hpMax: 65, solarMax: 20 }, desc: 'Plating etched with ancient sun-containment runes.'
    },
    shadow_mantle: {
        id: 'shadow_mantle', name: 'Mantle of the Deep', type: 'equipment', slot: 'chest',
        rarity: 'legendary', stats: { def: 15, hpMax: 80, crit: 12, spd: 20 }, uniqueEffect: 'shadow_evade',
        desc: 'Woven from Nyx\'s condensed twilight. Boosts dodge efficiency and speed.',
        lore: 'Even the Sun\'s watchful eyes cannot pierce a cloak spun beneath the world.'
    },
    leather_grips: {
        id: 'leather_grips', name: 'Scout Grips', type: 'equipment', slot: 'gloves',
        rarity: 'common', stats: { atk: 2, crit: 3 }, desc: 'Supple gloves that steady weapon swings.'
    },
    spark_gauntlets: {
        id: 'spark_gauntlets', name: 'Resonator Gauntlets', type: 'equipment', slot: 'gloves',
        rarity: 'rare', stats: { atk: 6, crit: 8, stamMax: 15 }, desc: 'Conducts Solar Energy directly into strikes.'
    },
    worn_boots: {
        id: 'worn_boots', name: 'Pathfinder Boots', type: 'equipment', slot: 'boots',
        rarity: 'common', stats: { spd: 15, def: 1 }, desc: 'Light boots made for ruined roads.'
    },
    windstep_greaves: {
        id: 'windstep_greaves', name: 'Gale-Strider Greaves', type: 'equipment', slot: 'boots',
        rarity: 'epic', stats: { spd: 40, def: 5, stamMax: 20 }, desc: 'Feather-light bronze greaves tuned for rapid dashes.'
    },
    amber_charm: {
        id: 'amber_charm', name: 'Sun-Glass Pendant', type: 'equipment', slot: 'amulet',
        rarity: 'uncommon', stats: { solarMax: 25, hpMax: 15 }, desc: 'Warm amber shard that hums near ancient ruins.'
    },
    dawn_core_amulet: {
        id: 'dawn_core_amulet', name: 'Heart of the Architect', type: 'equipment', slot: 'amulet',
        rarity: 'legendary', stats: { atk: 10, def: 8, solarMax: 50, hpMax: 50 }, uniqueEffect: 'solar_regen',
        desc: 'Continuously regenerates Solar Energy over time.',
        lore: 'A miniature replica of the Sun\'s lattice—proving the star above was built, not born.'
    },
    iron_band: {
        id: 'iron_band', name: 'Survivor Signet', type: 'equipment', slot: 'ring',
        rarity: 'common', stats: { atk: 2, def: 2 }, desc: 'Simple band stamped with the City of Last Light.'
    },
    crimson_loop: {
        id: 'crimson_loop', name: 'Flarecrest Ring', type: 'equipment', slot: 'ring',
        rarity: 'rare', stats: { crit: 12, atk: 5 }, desc: 'Sharpens focus when the sky turns crimson.'
    },

    // === CONSUMABLES ===
    healing_potion: {
        id: 'healing_potion', name: 'Solar Tonic', type: 'consumable', rarity: 'common',
        stackable: true, effect: { hp: 55 }, desc: 'Restores 55 Health immediately.'
    },
    greater_potion: {
        id: 'greater_potion', name: 'Elixir of Dawn', type: 'consumable', rarity: 'rare',
        stackable: true, effect: { hp: 120, stam: 50 }, desc: 'Restores 120 Health and 50 Stamina.'
    },
    solar_vial: {
        id: 'solar_vial', name: 'Condensed Sun-Vial', type: 'consumable', rarity: 'uncommon',
        stackable: true, effect: { solar: 50 }, desc: 'Restores 50 Solar Energy.'
    },

    // === CRAFTING MATERIALS ===
    asterion_stone: {
        id: 'asterion_stone', name: 'Asterion Core Fragment', type: 'material', rarity: 'rare',
        stackable: true, desc: 'Dense enchanted stone from Argos\'s chassis. Used to upgrade gear or HQ.'
    },
    phoenix_ash: {
        id: 'phoenix_ash', name: 'Radiant Phoenix Ash', type: 'material', rarity: 'epic',
        stackable: true, desc: 'Warm crystalline embers left by Solara\'s solar aura.'
    },
    shadow_core: {
        id: 'shadow_core', name: 'Condensed Void Tear', type: 'material', rarity: 'epic',
        stackable: true, desc: 'A calm droplet of lightless matter from Nyx\'s domain.'
    },
    ancient_gear: {
        id: 'ancient_gear', name: 'Ancient Mechanism Coil', type: 'material', rarity: 'uncommon',
        stackable: true, desc: 'Precision brass-solar coil salvaged from ruins and machines.'
    },

    // === QUEST ITEMS & DOCUMENTS ===
    control_matrix: {
        id: 'control_matrix', name: 'Asterion Override Key', type: 'quest', rarity: 'rare',
        stackable: false, desc: 'An ancient cipher capable of severing control locks on guardian constructs.'
    },
    sun_cipher: {
        id: 'sun_cipher', name: 'Architects\' Containment Cipher', type: 'quest', rarity: 'legendary',
        stackable: false, desc: 'Reveals the true design of the Artificial Sun—a colossal prison for the First Devourer.'
    },
    evac_beacon: {
        id: 'evac_beacon', name: 'Ark Transit Beacon', type: 'quest', rarity: 'epic',
        stackable: false, desc: 'Coordinates deep-earth shelter evacuation for the City of the Last Light.'
    },
    doc_sun_birth: {
        id: 'doc_sun_birth', name: 'Log 01: The Forged Star', type: 'document', rarity: 'uncommon',
        stackable: false, desc: 'Ancient tablet detailing how the First Civilization built a stellar cage.'
    },
    doc_prisoner: {
        id: 'doc_prisoner', name: 'Log 07: What Sleeps Inside', type: 'document', rarity: 'rare',
        stackable: false, desc: 'Warning etched in obsidian: the crimson flares are not decay—they are claws.'
    }
};
