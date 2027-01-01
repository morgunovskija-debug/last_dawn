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
        desc: 'A weathered iron sword salvaged from the Solar Lab locker.'
    },
    slime_sabre: {
        id: 'slime_sabre', name: 'Gel-Tempered Sabre', type: 'equipment', slot: 'weapon', weaponCat: 'sword',
        rarity: 'uncommon', stats: { atk: 19, crit: 10 },
        desc: 'A glowing emerald blade forged from Pip\'s condensed bio-gel.'
    },
    drone_bow: {
        id: 'drone_bow', name: 'Scout Pulse Carbine', type: 'equipment', slot: 'weapon', weaponCat: 'bow',
        rarity: 'uncommon', stats: { atk: 18, crit: 14, spd: 12 },
        desc: 'Retrofitted brass emitter taken from a downed scout drone.'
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
    prism_halberd: {
        id: 'prism_halberd', name: 'Starlight Halberd', type: 'equipment', slot: 'weapon', weaponCat: 'spear',
        rarity: 'epic', stats: { atk: 32, crit: 16, solarMax: 20 },
        desc: 'Crafted from Aetheris prism crystals and ancient gears.'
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
        id: 'traveler_hood', name: 'Lab Technician Visor', type: 'equipment', slot: 'helmet',
        rarity: 'common', stats: { def: 2, hpMax: 10 }, desc: 'Protective visor worn in Sector-09 Solar Lab.'
    },
    drone_helm: {
        id: 'drone_helm', name: 'Scout Chassis Helm', type: 'equipment', slot: 'helmet',
        rarity: 'uncommon', stats: { def: 4, hpMax: 20, crit: 4 }, desc: 'Salvaged optical casing from Bzz-7.'
    },
    sentinel_helm: {
        id: 'sentinel_helm', name: 'Sentinel Visor', type: 'equipment', slot: 'helmet',
        rarity: 'rare', stats: { def: 6, hpMax: 30 }, desc: 'Engraved bronze helm worn by ruin guardians.'
    },
    traveler_coat: {
        id: 'traveler_coat', name: 'Ashen Brigandine', type: 'equipment', slot: 'chest',
        rarity: 'common', stats: { def: 4, hpMax: 20 }, desc: 'Stitched leather reinforced against solar sparks.'
    },
    moss_vest: {
        id: 'moss_vest', name: 'Bio-Gel Armor Vest', type: 'equipment', slot: 'chest',
        rarity: 'uncommon', stats: { def: 7, hpMax: 35 }, desc: 'Resilient moss-weave plate harvested from slime gel.'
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
        rarity: 'common', stats: { spd: 15, def: 1 }, desc: 'Light boots made for alien trails and ruins.'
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

    // === ARTIFACTS (Equippable in Artifact 1 & Artifact 2 slots!) ===
    art_pacifist_halo: {
        id: 'art_pacifist_halo', name: 'Halo of Gentle Light', type: 'artifact',
        rarity: 'epic', stats: { hpMax: 30, def: 5 }, uniqueEffect: 'mercy_boost',
        desc: 'Artifact: +35% Mercy gained when Talking, and gently heals you when pacifist.',
        lore: 'Crafted by diplomats of Aetheris who believed even stars listen to kindness.'
    },
    art_chrono_prism: {
        id: 'art_chrono_prism', name: 'Chrono-Resonance Prism', type: 'artifact',
        rarity: 'rare', stats: { solarMax: 30, spd: 20 }, uniqueEffect: 'chrono_xp',
        desc: 'Artifact: +20% XP gain and faster dodge recovery.',
        lore: 'Refracts 7 days of dying starlight into crystalline clarity.'
    },
    art_solar_heart: {
        id: 'art_solar_heart', name: 'Miniature Solar Heart', type: 'artifact',
        rarity: 'legendary', stats: { hpMax: 45, solarMax: 40, atk: 6 }, uniqueEffect: 'solar_regen',
        desc: 'Artifact: Continuously restores Solar Energy and empowers Resonator abilities.',
        lore: 'A flawless spark salvaged from the Heart of the Sun.'
    },
    art_echo_stone: {
        id: 'art_echo_stone', name: 'Aetheris Echo Stone', type: 'artifact',
        rarity: 'rare', stats: { crit: 15, atk: 6 }, uniqueEffect: 'echo_strike',
        desc: 'Artifact: Critical hits restore +6 Solar Energy and echo with light.',
        lore: 'Hums in harmony with the crystalline caves beneath Aetheris.'
    },
    art_aether_compass: {
        id: 'art_aether_compass', name: 'Wayfinder Compass', type: 'artifact',
        rarity: 'uncommon', stats: { spd: 30, stamMax: 20 }, uniqueEffect: 'treasure_luck',
        desc: 'Artifact: +30 Speed, +20 Stamina, and better odds inside Loot Boxes.',
        lore: 'Its needle ignores magnetic north and points straight toward forgotten caches.'
    },
    art_void_anchor: {
        id: 'art_void_anchor', name: 'Twilight Anchor', type: 'artifact',
        rarity: 'epic', stats: { def: 10, hpMax: 40 }, uniqueEffect: 'shadow_evade',
        desc: 'Artifact: Extends dodge invulnerability and shields against harsh flares.',
        lore: 'Forged from Nyx\'s calm darkness to steady wanderers in solar storms.'
    },

    // === LOOT BOXES ===
    supply_crate: {
        id: 'supply_crate', name: 'Solar Supply Crate', type: 'lootbox', rarity: 'uncommon',
        stackable: true, desc: 'Open to roll gear, crafting parts, potions, or a rare Artifact!'
    },
    relic_box: {
        id: 'relic_box', name: 'Ancient Relic Loot Box', type: 'lootbox', rarity: 'epic',
        stackable: true, desc: 'Encrypted Architect cache containing Rare/Epic gear or Artifacts!'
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
    thorn_greaves: {
        id: 'thorn_greaves', name: 'Briarwalker Greaves', type: 'boots', rarity: 'rare',
        stats: { def: 6, spd: 26, crit: 4 }, desc: 'Woven sanctuary boots from the Overgrown Wilds.'
    },

    // === CRAFTING MATERIALS ===
    slime_gel: {
        id: 'slime_gel', name: 'Luminous Bio-Gel', type: 'material', rarity: 'common',
        stackable: true, desc: 'Springy luminescent gel used for tonics and bio-weave armor.'
    },
    drone_capacitor: {
        id: 'drone_capacitor', name: 'Brass Capacitor', type: 'material', rarity: 'uncommon',
        stackable: true, desc: 'Compact power cell salvaged from lab relays or scout drones.'
    },
    prism_crystal: {
        id: 'prism_crystal', name: 'Aether Prism Shard', type: 'material', rarity: 'rare',
        stackable: true, desc: 'Refractive alien crystal essential for crafting Artifacts.'
    },
    star_dust: {
        id: 'star_dust', name: 'Condensed Star-Dust', type: 'material', rarity: 'rare',
        stackable: true, desc: 'Sparkling solar residue left by resolved puzzles and flares.'
    },
    asterion_stone: {
        id: 'asterion_stone', name: 'Asterion Core Fragment', type: 'material', rarity: 'rare',
        stackable: true, desc: 'Dense enchanted stone from Argos\'s chassis. Used to craft Artifacts & gear.'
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
    doc_lab_warning: {
        id: 'doc_lab_warning', name: 'Lab Memo: 7-Day Collapse', type: 'document', rarity: 'uncommon',
        stackable: false, desc: 'SECTOR-09, last shift. The alarm says the shell will fail in seven days. It does not say what happens after.\n\nI asked the model to run without the Architect assumptions. The result was not an explosion. It was a door opening. Someone has been answering the test pings from inside the sun.'
    },
    doc_sun_birth: {
        id: 'doc_sun_birth', name: 'Log 01: The Forged Star', type: 'document', rarity: 'uncommon',
        stackable: false, desc: 'Mara Veyra, first winter of the Orrery. We called it a star because the council would not build a prison for a voice.\n\nIt answered the first signal with the names of everyone in the room. Architect Soryn wanted to shut the machine down. I told him we could teach the light to sleep. That was the first lie we made together.'
    },
    doc_prisoner: {
        id: 'doc_prisoner', name: 'Log 07: What Sleeps Inside', type: 'document', rarity: 'rare',
        stackable: false, desc: 'The red flares are not claws. They are knuckles against a locked door.\n\nNyx is not the shadow cast by the prisoner. Nyx is the shadow that kept the prisoner from seeing us. When we fed the engine more light, we burned away its cover. Stop calling the dark our enemy.'
    },
    doc_rootledger: {
        id: 'doc_rootledger', name: 'Root Ledger: Names Beneath the Green', type: 'document', rarity: 'rare',
        stackable: false, desc: 'The canopy grew over the western stair in one night. We cut it back and found the old names still scratched into the roots: every keeper, every child, every person the court had ordered forgotten.\n\nThe forest was not reclaiming the kingdom. It was keeping the census.'
    },
    doc_priest_vigil: {
        id: 'doc_priest_vigil', name: 'Vigil of the Last Priest', type: 'document', rarity: 'legendary',
        stackable: false, desc: 'I hid the Votive Seal where the road narrows to a single leap. The seal is not a key for a lock. It is proof that someone came here, heard both sides, and chose to carry the cost.\n\nIf you have reached this nave, do not mistake my trial for a command to kill me. I have guarded the hinge for so long that I no longer know which side I am standing on.'
    },
    doc_archive_song: {
        id: 'doc_archive_song', name: 'Scribe Oren: The Names We Kept', type: 'document', rarity: 'rare',
        stackable: false, desc: 'A name is a small room a person can return to. The King ordered the Archive to preserve every name spoken beneath the red sky; he feared the prison would learn to wear our voices.\n\nWe copied the names anyway. Then the books began answering in voices of their own.'
    },
    doc_queen_letter: {
        id: 'doc_queen_letter', name: 'A Letter Never Sent to the King', type: 'document', rarity: 'rare',
        stackable: false, desc: 'You made peace with the dark and let the court call it treason. I understand why. The shadow asked only that we stop feeding the star with our dead.\n\nIf the people forget you, let the gardens remember: you chose a smaller, harder dawn over a beautiful lie.'
    },
    doc_mira_ledger: {
        id: 'doc_mira_ledger', name: 'Mira - Evacuation Ledger', type: 'document', rarity: 'uncommon',
        stackable: false, desc: 'South shelter: forty beds, fifty-three names. North lift: jammed again. The raiders took the batteries, but they left the medics alone.\n\nI keep writing down who made room for whom. When the sky goes red, people tell stories about kings. I want the next story to remember the ones who held the stairs.'
    },
    doc_architect_last_shift: {
        id: 'doc_architect_last_shift', name: 'Architect: Last Shift', type: 'document', rarity: 'legendary',
        stackable: false, desc: 'Soryn, final watch. The seal will not accept an override from its maker. We built it to answer a witness, not an owner.\n\nMara says the First Light is afraid. The King says fear does not excuse a cage. Nyx says the cage is already teaching the prisoner to hate us. I have no equation for a choice that belongs to all three.'
    }
};

LD.RECIPES = [
    { id: 'rec_potion',      output: 'healing_potion',  qty: 2, shards: 12, mats: { slime_gel: 1 } },
    { id: 'rec_greater',     output: 'greater_potion',  qty: 1, shards: 28, mats: { slime_gel: 1, star_dust: 1 } },
    { id: 'rec_solar_vial',  output: 'solar_vial',      qty: 1, shards: 18, mats: { star_dust: 1 } },
    { id: 'rec_crate',       output: 'supply_crate',    qty: 1, shards: 35, mats: { ancient_gear: 1, drone_capacitor: 1 } },
    { id: 'rec_moss_vest',   output: 'moss_vest',       qty: 1, shards: 30, mats: { slime_gel: 2 } },
    { id: 'rec_prism_halberd',output:'prism_halberd',   qty: 1, shards: 75, mats: { prism_crystal: 2, ancient_gear: 2 } },
    { id: 'rec_solar_cuirass',output:'solar_cuirass',   qty: 1, shards: 90, mats: { asterion_stone: 1, star_dust: 2 } },
    { id: 'rec_art_compass', output: 'art_aether_compass', qty: 1, shards: 45, mats: { ancient_gear: 1, prism_crystal: 1 } },
    { id: 'rec_art_echo',    output: 'art_echo_stone',  qty: 1, shards: 55, mats: { prism_crystal: 2, star_dust: 1 } },
    { id: 'rec_art_chrono',  output: 'art_chrono_prism',qty: 1, shards: 70, mats: { prism_crystal: 2, drone_capacitor: 1 } },
    { id: 'rec_art_halo',    output: 'art_pacifist_halo',qty: 1, shards: 65, mats: { star_dust: 2, slime_gel: 1 } },
    { id: 'rec_art_void',    output: 'art_void_anchor', qty: 1, shards: 95, mats: { shadow_core: 1, asterion_stone: 1 } },
    { id: 'rec_art_heart',   output: 'art_solar_heart', qty: 1, shards: 130, mats: { phoenix_ash: 1, prism_crystal: 2, star_dust: 2 } },
    { id: 'rec_art_lode',    output: 'art_lodestone',   qty: 1, shards: 40, mats: { ancient_gear: 2 } },
    { id: 'rec_art_ember',   output: 'art_ember_boots', qty: 1, shards: 75, mats: { phoenix_ash: 1, ancient_gear: 1 } },
    { id: 'rec_art_mirror',  output: 'art_mirror_shard',qty: 1, shards: 80, mats: { prism_crystal: 2, star_dust: 1 } },
    { id: 'rec_art_lantern', output: 'art_starlight_lantern', qty: 1, shards: 95, mats: { star_dust: 2, shadow_core: 1 } }
];
