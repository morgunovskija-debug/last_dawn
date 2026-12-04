window.LD = window.LD || {};

LD.QUESTS = {
    q_awakening: {
        id: 'q_awakening',
        title: 'Echoes of the Dying Sun',
        category: 'Main',
        desc: 'Speak with Elder Rowan in the Forgotten Lands, purge nearby corrupted beasts, and confront Argos at the Asterion Gate.',
        objectives: [
            { id: 'talk_rowan', text: 'Speak with Elder Rowan', target: 1 },
            { id: 'slay_r1',    text: 'Defeat corrupted creatures in Forgotten Lands', target: 3 },
            { id: 'boss_argos', text: 'Confront Argos, the Last Guardian', target: 1 }
        ],
        rewards: { xp: 140, shards: 80 }
    },
    q_sun_phoenix: {
        id: 'q_sun_phoenix',
        title: 'Ashes of Balance',
        category: 'Main',
        desc: 'Cross the Ashen Desert and resolve the crisis of Solara, the corrupted Sun Phoenix.',
        objectives: [
            { id: 'visit_desert', text: 'Enter the Ashen Desert', target: 1 },
            { id: 'boss_solara',  text: 'Confront Solara, the Sun Phoenix', target: 1 }
        ],
        rewards: { xp: 240, shards: 140 }
    },
    q_devourer: {
        id: 'q_devourer',
        title: 'Into the Lightless Deep',
        category: 'Main',
        desc: 'Descend into the Underground Kingdom and uncover what Nyx guards beneath the earth.',
        objectives: [
            { id: 'visit_caves', text: 'Enter the Underground Kingdom', target: 1 },
            { id: 'boss_nyx',    text: 'Confront Nyx, Devourer of Light', target: 1 }
        ],
        rewards: { xp: 320, shards: 180 }
    },
    q_heart_dawn: {
        id: 'q_heart_dawn',
        title: 'The Last Dawn',
        category: 'Main',
        desc: 'Reach the Heart of the Sun, defeat its Rogue Sentinel Vessel, and decide the planet\'s fate.',
        objectives: [
            { id: 'visit_city',  text: 'Pass through City of the Last Light', target: 1 },
            { id: 'visit_heart', text: 'Enter the Heart of the Sun', target: 1 },
            { id: 'boss_vessel', text: 'Overcome the Containment Vessel', target: 1 }
        ],
        rewards: { xp: 500, shards: 300 }
    },
    q_evacuation: {
        id: 'q_evacuation',
        title: 'Ark of Last Light',
        category: 'Side',
        desc: 'Commander Mira needs supplies and raiders cleared so survivors can reach the deep bunkers.',
        objectives: [
            { id: 'slay_city', text: 'Defeat raiders & elites in City of the Last Light', target: 3 },
            { id: 'mira_report', text: 'Report back to Commander Mira', target: 1 }
        ],
        rewards: { xp: 220, shards: 150, item: 'evac_beacon' }
    },
    q_argos_memory: {
        id: 'q_argos_memory',
        title: 'Oath of Asterion',
        category: 'Boss Personal',
        desc: 'Free Argos or restore his memories at HQ by reinforcing the Station Defenses to Level 2.',
        objectives: [
            { id: 'upgrade_defenses', text: 'Upgrade HQ Defensive Structures to Lv 2', target: 1 }
        ],
        rewards: { xp: 200, shards: 100, trust: { argos: 25 } }
    },
    q_solara_harmony: {
        id: 'q_solara_harmony',
        title: 'Reigniting the Balance',
        category: 'Boss Personal',
        desc: 'Help Solara stabilize solar energy by upgrading the HQ Solar Reactor to Level 2.',
        objectives: [
            { id: 'upgrade_reactor', text: 'Upgrade HQ Solar Reactor to Lv 2', target: 1 }
        ],
        rewards: { xp: 240, shards: 120, trust: { solara: 25 } }
    },
    q_nyx_truth: {
        id: 'q_nyx_truth',
        title: 'The True Origin',
        category: 'Hidden',
        desc: 'Discover both ancient Architect logs and the Architects\' Containment Cipher to learn what is imprisoned inside the Sun.',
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
        desc: 'Gather 3 Ancient Mechanism Coils to restore equipment at the HQ Workshop.',
        objectives: [
            { id: 'collect_coils', text: 'Hold Ancient Mechanism Coils', target: 3 }
        ],
        rewards: { xp: 150, shards: 120, item: 'greater_potion' }
    }
};
