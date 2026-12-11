window.LD = window.LD || {};

LD.QUESTS = {
    q_lab_escape: {
        id: 'q_lab_escape',
        title: 'Sector-09: Countdown to Collapse',
        category: 'Main',
        desc: 'Repair the 3 systems inside the Abandoned Solar Laboratory and inspect the Main Observatory Terminal.',
        objectives: [
            { id: 'fix_circuit',  text: 'Repair Solar Conduit Grid (Mini-Game)', target: 1 },
            { id: 'fix_freq',     text: 'Calibrate Resonator Wave (Mini-Game)', target: 1 },
            { id: 'fix_seq',      text: 'Restore Backup Ignition Fuses (Mini-Game)', target: 1 },
            { id: 'use_terminal', text: 'Inspect Main Observatory Terminal', target: 1 }
        ],
        rewards: { xp: 120, shards: 60 }
    },
    q_first_contact: {
        id: 'q_first_contact',
        title: 'Voices on a Strange World',
        category: 'Main',
        desc: 'You woke up on Planet Aetheris with 6 days left. Resolve the encounter with Pip and Bzz-7 (Talk [T] to spare & recruit, or defeat them), then solve the Rune Scale Puzzle.',
        objectives: [
            { id: 'meet_duo',  text: 'Resolve Pip & Bzz-7 (Spare or Defeat)', target: 2 },
            { id: 'open_gate', text: 'Solve the Rune Scale Gate Puzzle', target: 1 }
        ],
        rewards: { xp: 140, shards: 75, item: 'supply_crate' }
    },
    q_awakening: {
        id: 'q_awakening',
        title: 'Echoes of the Dying Sun',
        category: 'Main',
        desc: 'Speak with Elder Rowan in the Forgotten Lands, solve the ruins puzzles, and resolve Argos at the Asterion Gate.',
        objectives: [
            { id: 'talk_rowan', text: 'Speak with Elder Rowan', target: 1 },
            { id: 'boss_argos', text: 'Resolve Argos, the Last Guardian', target: 1 }
        ],
        rewards: { xp: 180, shards: 100 }
    },
    q_sun_phoenix: {
        id: 'q_sun_phoenix',
        title: 'Ashes of Balance',
        category: 'Main',
        desc: 'Cross the Ashen Desert, align its Solar Prisms, and resolve Solara, the Sun Phoenix.',
        objectives: [
            { id: 'visit_desert', text: 'Enter the Ashen Desert', target: 1 },
            { id: 'boss_solara',  text: 'Resolve Solara, the Sun Phoenix', target: 1 }
        ],
        rewards: { xp: 240, shards: 140 }
    },
    q_devourer: {
        id: 'q_devourer',
        title: 'Into the Lightless Deep',
        category: 'Main',
        desc: 'Descend into the Underground Kingdom and resolve Nyx before the final days run out.',
        objectives: [
            { id: 'visit_caves', text: 'Enter the Underground Kingdom', target: 1 },
            { id: 'boss_nyx',    text: 'Resolve Nyx, Devourer of Light', target: 1 }
        ],
        rewards: { xp: 320, shards: 180 }
    },
    q_heart_dawn: {
        id: 'q_heart_dawn',
        title: 'The Last Dawn',
        category: 'Main',
        desc: 'Reach the Heart of the Sun before Day 1 ends, overcome or pacify the Solaris Containment Vessel, and decide the planet\'s fate.',
        objectives: [
            { id: 'visit_city',  text: 'Pass through City of the Last Light', target: 1 },
            { id: 'visit_heart', text: 'Enter the Heart of the Sun', target: 1 },
            { id: 'boss_vessel', text: 'Resolve the Solaris Containment Vessel', target: 1 }
        ],
        rewards: { xp: 500, shards: 300 }
    },
    q_evacuation: {
        id: 'q_evacuation',
        title: 'Ark of Last Light',
        category: 'Side',
        desc: 'Commander Mira needs the Citadel Relay restored or raiders cleared so survivors can reach the shelters.',
        objectives: [
            { id: 'slay_city',   text: 'Clear or pacify raiders in City of Last Light', target: 2 },
            { id: 'mira_report', text: 'Report back to Commander Mira', target: 1 }
        ],
        rewards: { xp: 220, shards: 150, item: 'evac_beacon' }
    },
    q_argos_memory: {
        id: 'q_argos_memory',
        title: 'Oath of Asterion',
        category: 'Boss Personal',
        desc: 'Reinforce HQ Defensive Structures to Level 2 to restore Argos\'s full protective aura.',
        objectives: [
            { id: 'upgrade_defenses', text: 'Upgrade HQ Defensive Structures to Lv 2', target: 1 }
        ],
        rewards: { xp: 200, shards: 100, trust: { argos: 25 } }
    },
    q_solara_harmony: {
        id: 'q_solara_harmony',
        title: 'Reigniting the Balance',
        category: 'Boss Personal',
        desc: 'Upgrade the HQ Solar Reactor to Level 2 to help Solara stabilize solar energy.',
        objectives: [
            { id: 'upgrade_reactor', text: 'Upgrade HQ Solar Reactor to Lv 2', target: 1 }
        ],
        rewards: { xp: 240, shards: 120, trust: { solara: 25 } }
    },
    q_nyx_truth: {
        id: 'q_nyx_truth',
        title: 'The True Origin',
        category: 'Hidden',
        desc: 'Recover the Architect Logs and the Containment Cipher to learn what sleeps inside the Sun.',
        objectives: [
            { id: 'read_logs',   text: 'Recover Ancient Architect Logs (2)', target: 2 },
            { id: 'find_cipher', text: 'Unlock the Architects\' Containment Cipher', target: 1 }
        ],
        rewards: { xp: 350, shards: 200, flag: 'knows_true_origin' }
    },
    q_collector: {
        id: 'q_collector',
        title: 'Relics of the Old World',
        category: 'Collection',
        desc: 'Gather 3 Ancient Mechanism Coils for crafting Weapons and Artifacts.',
        objectives: [
            { id: 'collect_coils', text: 'Hold Ancient Mechanism Coils', target: 3 }
        ],
        rewards: { xp: 150, shards: 120, item: 'relic_box' }
    }
};
