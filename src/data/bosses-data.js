window.LD = window.LD || {};

/* 15 Major Bosses + 10 Optional Mini-Bosses */
LD.BOSS_CATALOGUE = {
    // === 15 MAJOR BOSSES ===
    argos: {
        id: 'argos', name: 'ARGOS — THE LAST GUARDIAN', isMini: false,
        w: 96, h: 112, hp: 460, xp: 220, shards: 140, baseSprite: 'argos', tint: '#94a3b8',
        intro: 'Ancient Stone Warden of Asterion, chest core burning behind weathered shields.',
        rewardArtifact: null,
        acts: [
            { label: 'Remind Argos of the Kingdom of Asterion\'s oath', mercy: 35, reply: '"Asterion... I remember golden banners... why am I striking you?"' },
            { label: 'Channel your Solar Resonator gently toward his chest core', mercy: 40, reply: '"That warmth... it loosens the Architect control lock!"' },
            { label: 'Promise not to harm the innocent on this world', mercy: 35, reply: '"You speak like the Wardens of old... I do not wish to fight."' }
        ]
    },
    forgotten_king: {
        id: 'forgotten_king', name: 'THE FORGOTTEN KING', isMini: false,
        w: 102, h: 118, hp: 540, xp: 260, shards: 170, baseSprite: 'argos', tint: '#facc15',
        intro: 'Crowned sovereign of the Forgotten Kingdom; summons spectral blades across a shifting throne.',
        rewardArtifact: 'art_royal_signet', summonType: 'ruin_crawler',
        acts: [
            { label: 'Bow before the ruined throne in respect', mercy: 35, reply: '"After ten centuries... someone still remembers courtesy."' },
            { label: 'Show him the surviving people of Aetheris still live', mercy: 40, reply: '"My kingdom did not fade in vain...?"' },
            { label: 'Ask his blessing to heal the dying Sun', mercy: 35, reply: '"Take my signet, wanderer. Protect what I could not."' }
        ]
    },
    overgrown_behemoth: {
        id: 'overgrown_behemoth', name: 'BLIGHTROOT SOVEREIGN', isMini: false,
        w: 108, h: 114, hp: 580, xp: 280, shards: 185, baseSprite: 'solaris_vessel', tint: '#22c55e',
        intro: 'Ancient forest titan tangled in solar-warped vines and spore canopies.',
        rewardArtifact: 'art_gale_cloak', summonType: 'thorn_sprout',
        acts: [
            { label: 'Absorb the toxic solar spores with your Resonator', mercy: 38, reply: 'The Sovereign\'s furious tremors settle into a slow sigh.' },
            { label: 'Play Pip\'s gentle woodland hum', mercy: 36, reply: 'Green blossoms unfold across its bark armor!' },
            { label: 'Promise to shield the forest from the flares', mercy: 36, reply: 'The ancient roots retract peacefully into the earth.' }
        ]
    },
    crystal_guardian: {
        id: 'crystal_guardian', name: 'THE CRYSTAL GUARDIAN', isMini: false,
        w: 104, h: 116, hp: 620, xp: 300, shards: 200, baseSprite: 'argos', tint: '#38bdf8',
        intro: 'Colossal prism sentinel firing refracted beams and raising crystal spike armor.',
        rewardArtifact: 'art_crystal_soul',
        acts: [
            { label: 'Match the cavern\'s natural crystal frequency', mercy: 36, reply: 'Its jagged crystal carapace hums in peaceful resonance!' },
            { label: 'Refract light softly instead of shattering it', mercy: 38, reply: 'The Guardian lowers its prism fists.' },
            { label: 'Kneel beside the glowing geode altar', mercy: 36, reply: 'Light flows calmly through the cavern without violence.' }
        ]
    },
    archive_curator: {
        id: 'archive_curator', name: 'ARCHIVIST VEYRA', isMini: false,
        w: 96, h: 112, hp: 650, xp: 320, shards: 210, baseSprite: 'nyx', tint: '#2dd4bf',
        intro: 'Keeper of the Sunken Archives; weaves teleports, mirror illusions, and arcane seals.',
        rewardArtifact: 'art_sunken_tome', summonType: 'ink_mimic',
        acts: [
            { label: 'Ask to preserve the forgotten books rather than burn them', mercy: 38, reply: '"You value knowledge over conquest? Rare indeed..."' },
            { label: 'Present an Architect Log you discovered', mercy: 36, reply: '"So the surface still remembers the Forged Star..."' },
            { label: 'Vow to record the true history of Aetheris', mercy: 36, reply: 'Veyra closes her floating grimoires and steps aside.' }
        ]
    },
    solara: {
        id: 'solara', name: 'SOLARA — THE SUN PHOENIX', isMini: false,
        w: 104, h: 104, hp: 680, xp: 340, shards: 220, baseSprite: 'solara', tint: '#fb923c',
        intro: 'Keeper of Solar Balance, driven mad by unstable crimson flares.',
        rewardArtifact: 'art_phoenix_heart',
        acts: [
            { label: 'Absorb the painful unstable flares around her wings', mercy: 36, reply: 'Solara cries softly—her burning feathers cool for a moment!' },
            { label: 'Hum the Sanctuary Melody from the Desert Prism', mercy: 38, reply: 'She folds one wing, listening in wonder to the ancient song.' },
            { label: 'Vow to restore the balance of light together', mercy: 36, reply: 'Solara lowers her gaze peacefully, no longer wishing to defend!' }
        ]
    },
    ash_warlord: {
        id: 'ash_warlord', name: 'VAELKOR — ASH WARLORD', isMini: false,
        w: 100, h: 116, hp: 720, xp: 360, shards: 235, baseSprite: 'argos', tint: '#ef4444',
        intro: 'Undefeated commander of the Ashen War; strikes with blazing dashes and cinder shockwaves.',
        rewardArtifact: 'art_ember_boots',
        acts: [
            { label: 'Remind Vaelkor the war ended generations ago', mercy: 36, reply: '"Ended...? Then why does the ash still fall?"' },
            { label: 'Parry cleanly without striking back', mercy: 38, reply: '"Skillful... yet you hold your blade. Who taught you such restraint?"' },
            { label: 'Tell him survivors still need protection in the Citadel', mercy: 36, reply: 'Vaelkor drives his greatsword into the ash and stands down.' }
        ]
    },
    clockwork_titan: {
        id: 'clockwork_titan', name: 'THE CLOCKWORK TITAN', isMini: false,
        w: 116, h: 124, hp: 780, xp: 390, shards: 260, baseSprite: 'solaris_vessel', tint: '#d97706',
        intro: 'Enormous brass automaton powered by rotating gears and summoning mechanical drones.',
        rewardArtifact: 'art_clockwork_gyro', summonType: 'clockwork_spider',
        acts: [
            { label: 'Transmit maintenance shutdown pulse with Resonator', mercy: 35, reply: 'TITAN LOGIC: Diagnostic interrupt acknowledged...' },
            { label: 'Synchronize with the chamber\'s rotating gears', mercy: 38, reply: 'Its roaring pistons slow to a gentle rhythmic tick.' },
            { label: 'Show it your Storm Pendant / Resonator harmony', mercy: 37, reply: 'STANDBY MODE ENGAGED. Passage granted.' }
        ]
    },
    frost_matriarch: {
        id: 'frost_matriarch', name: 'GLACIERA — FROZEN MATRIARCH', isMini: false,
        w: 102, h: 114, hp: 810, xp: 410, shards: 270, baseSprite: 'solara', tint: '#bae6fd',
        intro: 'Sovereign of the Frozen Cathedral; rains icicles across slick glacial floors.',
        rewardArtifact: 'art_frost_sigil', summonType: 'frost_wisp',
        acts: [
            { label: 'Warm the frozen altar gently without melting it', mercy: 36, reply: '"Gentle warmth... unlike the scorching sky outside."' },
            { label: 'Listen to the cathedral\'s icy choir echo', mercy: 38, reply: 'The blizzard slows into drifting silver snow.' },
            { label: 'Promise to keep her sanctuary undisturbed', mercy: 36, reply: 'Glaciera lowers her frost staff in quiet peace.' }
        ]
    },
    nyx: {
        id: 'nyx', name: 'NYX — THE DEVOURER OF LIGHT', isMini: false,
        w: 96, h: 112, hp: 840, xp: 430, shards: 280, baseSprite: 'nyx', tint: '#a855f7',
        intro: 'Enigmatic shadow entity guarding the true purpose of the Artificial Sun.',
        rewardArtifact: 'art_shadow_core',
        acts: [
            { label: 'Acknowledge that darkness shelters life from blinding flares', mercy: 36, reply: '"Few surface-dwellers ever understood what shadows protect..."' },
            { label: 'Ask Nyx about the Architects\' secret inside the Sun', mercy: 38, reply: '"You seek truth rather than slaughter? Perhaps you can be trusted."' },
            { label: 'Lower your weapon completely in trust', mercy: 36, reply: 'Nyx dissipates her illusions and ceases her defense!' }
        ]
    },
    hollow_executioner: {
        id: 'hollow_executioner', name: 'THE HOLLOW EXECUTIONER', isMini: false,
        w: 92, h: 112, hp: 880, xp: 460, shards: 300, baseSprite: 'nyx', tint: '#f43f5e',
        intro: 'Lightning-fast masked duelist patrolling the rooftops of the Shattered City.',
        rewardArtifact: 'art_blood_moon',
        acts: [
            { label: 'Match her stance and refuse to draw first blood', mercy: 35, reply: '"An interesting duel—your eyes hold no malice."' },
            { label: 'Tell her Commander Mira is evacuating the citizens', mercy: 40, reply: '"The Citadel still stands? Then my watch has purpose again."' },
            { label: 'Offer a respectful warrior\'s salute', mercy: 35, reply: 'She sheathes her crimson blade and vanishes in peace.' }
        ]
    },
    solar_architect: {
        id: 'solar_architect', name: 'THE SOLAR ARCHITECT', isMini: false,
        w: 104, h: 118, hp: 920, xp: 490, shards: 320, baseSprite: 'solaris_vessel', tint: '#facc15',
        intro: 'Immortalized mind of the Observatory; commands sweeping laser grids and solar machinery.',
        rewardArtifact: 'art_solar_emblem',
        acts: [
            { label: 'Prove you repaired Sector-09 Lab systems', mercy: 36, reply: '"A fellow engineer... you fixed what we left behind."' },
            { label: 'Present the Architects\' Containment Cipher', mercy: 38, reply: '"Then you already know why the Sun was built."' },
            { label: 'Vow to save both the planet and its captives', mercy: 36, reply: 'The Architect powers down the Observatory defenses.' }
        ]
    },
    abyssal_monarch: {
        id: 'abyssal_monarch', name: 'THE ABYSSAL MONARCH', isMini: false,
        w: 112, h: 122, hp: 980, xp: 530, shards: 350, baseSprite: 'nyx', tint: '#4c1d95',
        intro: 'Ancient sovereign of the Abyss; bends darkness, gravity, and void waves.',
        rewardArtifact: 'art_void_heart', summonType: 'abyss_crawler',
        acts: [
            { label: 'Illuminate the Abyss gently with Starlight', mercy: 35, reply: '"Not blinding fire... a quiet lantern. Curious."' },
            { label: 'Hear the Abyss\'s memory of the world\'s creation', mercy: 40, reply: '"Before the Architects built their Sun, void and light were kin."' },
            { label: 'Stand fearless yet peaceful before the throne', mercy: 35, reply: 'The Monarch lowers the Abyssal crown in respect.' }
        ]
    },
    solaris_vessel: {
        id: 'solaris_vessel', name: 'SOLARIS CONTAINMENT VESSEL', isMini: false,
        w: 108, h: 118, hp: 1050, xp: 580, shards: 380, baseSprite: 'solaris_vessel', tint: '#f59e0b',
        intro: 'Final automated guardian of the Sun\'s Containment Console.',
        rewardArtifact: 'art_sanctuary_seal',
        acts: [
            { label: 'Transmit peaceful Architect Authorization via Resonator', mercy: 35, reply: 'VESSEL AUDIO: Non-hostile Resonator signature verified...' },
            { label: 'Synchronize with all beings you spared along the way', mercy: 40, reply: 'VESSEL CORE: Empathy harmonic exceeds threat threshold...' },
            { label: 'Request access to the Containment Console peacefully', mercy: 35, reply: 'PROTOCOL OVERRIDE: Defense routines halted. Console unlocked.' }
        ]
    },
    first_light: {
        id: 'first_light', name: 'THE FIRST LIGHT (APEX)', isMini: false,
        w: 116, h: 124, hp: 1280, xp: 750, shards: 500, baseSprite: 'solara', tint: '#fffbeb',
        intro: 'Primordial entity at the dawn of creation; weaves relentless multi-pattern celestial barrages.',
        rewardArtifact: 'art_first_dawn_crest',
        acts: [
            { label: 'Reflect its radiance gently instead of fighting', mercy: 34, reply: 'The First Light pauses—amazed a mortal can bear its brilliance softly.' },
            { label: 'Sing the combined song of Asterion, Aetheris, and the Deep', mercy: 36, reply: 'Golden rings chime across the Sanctuary in harmony.' },
            { label: 'Ask it to bless a peaceful New Dawn', mercy: 36, reply: 'THE FIRST LIGHT SMILES: "Then carry my crest into tomorrow."' }
        ]
    },

    // === 10 OPTIONAL MINI-BOSSES ===
    moss_alpha: {
        id: 'moss_alpha', name: 'VERDANT ALPHA (MINI-BOSS)', isMini: true,
        w: 78, h: 84, hp: 280, xp: 120, shards: 80, baseSprite: 'argos', tint: '#22c55e',
        intro: 'Territorial alpha beast guarding a hidden cache on Aetheris.',
        rewardArtifact: 'art_lodestone',
        acts: [
            { label: 'Offer fresh moss & step back', mercy: 55, reply: 'The Alpha sniffs peacefully and lets out a low purr.' },
            { label: 'Resonate gently with Pip\'s frequency', mercy: 60, reply: 'It nudges the chest toward you and wanders off.' }
        ]
    },
    royal_thornguard: {
        id: 'royal_thornguard', name: 'ROYAL THORNGUARD (MINI-BOSS)', isMini: true,
        w: 82, h: 90, hp: 420, xp: 170, shards: 110, baseSprite: 'argos', tint: '#10b981',
        intro: 'Armored botanical knight defending the Royal Gardens\' treasury.',
        rewardArtifact: 'art_thorn_crown',
        acts: [
            { label: 'Salute the royal crest on its shield', mercy: 55, reply: 'The Thornguard lowers its halberd in courtly salute.' },
            { label: 'Promise not to trample the royal blooms', mercy: 60, reply: 'It steps aside, unlocking the garden vault.' }
        ]
    },
    prism_colossus: {
        id: 'prism_colossus', name: 'PRISM COLOSSUS (MINI-BOSS)', isMini: true,
        w: 86, h: 94, hp: 380, xp: 160, shards: 105, baseSprite: 'solaris_vessel', tint: '#38bdf8',
        intro: 'Living crystal pillar blocking the deeper parkour shaft.',
        rewardArtifact: 'art_mirror_shard',
        acts: [
            { label: 'Hum in key with its resonant core', mercy: 55, reply: 'The colossus sparkles warmly and stops firing.' },
            { label: 'Let your Resonator light pass peacefully through it', mercy: 60, reply: 'It separates into harmless floating crystals.' }
        ]
    },
    ink_wraith: {
        id: 'ink_wraith', name: 'SUNKEN INK WRAITH (MINI-BOSS)', isMini: true,
        w: 80, h: 92, hp: 400, xp: 165, shards: 105, baseSprite: 'nyx', tint: '#6366f1',
        intro: 'Swirling shadow born of forbidden Archive manuscripts.',
        rewardArtifact: 'art_echo_bell',
        acts: [
            { label: 'Read the comforting verse aloud', mercy: 55, reply: 'The wraith\'s chaotic ink settles into calm calligraphy.' },
            { label: 'Ring a gentle chime on your Resonator', mercy: 60, reply: 'It gifts you the Echo Bell and fades into the shelves.' }
        ]
    },
    cinder_hound_lord: {
        id: 'cinder_hound_lord', name: 'CINDER PACKMASTER (MINI-BOSS)', isMini: true,
        w: 84, h: 80, hp: 440, xp: 180, shards: 120, baseSprite: 'argos', tint: '#fb923c',
        intro: 'Blazing pack alpha stalking the Ashen Kingdom\'s western bridge.',
        rewardArtifact: 'art_vampiric_fang',
        acts: [
            { label: 'Cool its scorched mane with Energy Absorption', mercy: 55, reply: 'The Packmaster shakes off the ash gratefully.' },
            { label: 'Speak calmly without raising your weapon', mercy: 60, reply: 'It lets you pass across the bridge.' }
        ]
    },
    gear_warden: {
        id: 'gear_warden', name: 'BRASS AUTOMATON MK-IV (MINI-BOSS)', isMini: true,
        w: 86, h: 94, hp: 470, xp: 195, shards: 130, baseSprite: 'solaris_vessel', tint: '#fbbf24',
        intro: 'Precision clockwork enforcer guarding the piston parkour shaft.',
        rewardArtifact: 'art_bouncer_core',
        acts: [
            { label: 'Align your Resonator to its clockwork tick', mercy: 55, reply: 'MK-IV: Harmony achieved. Safety lock disengaged.' },
            { label: 'Present an Ancient Mechanism Coil', mercy: 60, reply: 'It accepts the spare part and powers down peacefully.' }
        ]
    },
    glacial_knight: {
        id: 'glacial_knight', name: 'RIME SENTINEL (MINI-BOSS)', isMini: true,
        w: 82, h: 94, hp: 490, xp: 205, shards: 135, baseSprite: 'argos', tint: '#7dd3fc',
        intro: 'Frozen templar standing guard over the Cathedral belltower.',
        rewardArtifact: 'art_titan_plating',
        acts: [
            { label: 'Honor the fallen knights of the Cathedral', mercy: 55, reply: 'Frost falls from its visor as it nods slowly.' },
            { label: 'Share a spark of warm solar light', mercy: 60, reply: 'The Rime Sentinel kneels and clears the vault.' }
        ]
    },
    rooftop_duelist: {
        id: 'rooftop_duelist', name: 'SKYLINE DUELIST (MINI-BOSS)', isMini: true,
        w: 78, h: 92, hp: 520, xp: 220, shards: 145, baseSprite: 'nyx', tint: '#fb7185',
        intro: 'Acrobatic rogue atop the highest Shattered City spire.',
        rewardArtifact: 'art_storm_pendant',
        acts: [
            { label: 'Compliment their rooftop agility', mercy: 55, reply: '"Hah! At least someone appreciates style at the end of the world."' },
            { label: 'Toss a spare Solar Vial as a truce', mercy: 60, reply: '"Fair trade, runner. Take this Storm Pendant and fly."' }
        ]
    },
    last_astronomer: {
        id: 'last_astronomer', name: 'THE LAST ASTRONOMER (MINI-BOSS)', isMini: true,
        w: 84, h: 96, hp: 560, xp: 250, shards: 165, baseSprite: 'nyx', tint: '#38bdf8',
        intro: 'Celestial sage wielding gravity wells and star-shards; knows the truth of the cosmos.',
        rewardArtifact: 'art_gravity_shard',
        acts: [
            { label: 'Ask what the stars revealed in the Observatory', mercy: 55, reply: '"You seek understanding before the Sun breaks... listen closely."' },
            { label: 'Show your recovered Architect Logs', mercy: 60, reply: '"Take my Gravity Shard. Walk the ceilings of the Core."' }
        ]
    },
    void_seraph: {
        id: 'void_seraph', name: 'ABYSSAL SERAPH (MINI-BOSS)', isMini: true,
        w: 88, h: 98, hp: 600, xp: 270, shards: 180, baseSprite: 'solara', tint: '#7c3aed',
        intro: 'Six-winged void guardian guarding the Time Fragment in the Abyss.',
        rewardArtifact: 'art_time_fragment',
        acts: [
            { label: 'Stand calm amidst the void storm', mercy: 55, reply: 'The Seraph\'s six wings slow in silent wonder.' },
            { label: 'Channel Nyx\'s peaceful shadow frequency', mercy: 60, reply: 'It bestows the Time Fragment and bows into shadow.' }
        ]
    },
    last_priest: {
        id: 'last_priest', name: 'THE LAST PRIEST', isMini: false,
        w: 108, h: 120, hp: 2100, xp: 920, shards: 1000, baseSprite: 'nyx', tint: '#c4b5fd',
        intro: 'The final keeper of the Votive Seal. They have mistaken an endless watch for an answer.',
        rewardArtifact: 'art_first_vow',
        acts: [
            { label: 'Ask what the prisoner said before the seal closed', mercy: 34, reply: '"It asked us to remember that it had a name. We wrote a number instead."' },
            { label: 'Tell them the roots and archives kept the forgotten names', mercy: 36, reply: '"Then the kingdom did not lose everyone. Someone carried them forward."' },
            { label: 'Offer to carry the Votive Seal with both histories intact', mercy: 36, reply: '"Light and shadow, witness and prisoner. You understand why the hinge must stay open."' }
        ]
    }
};
