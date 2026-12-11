window.LD = window.LD || {};
LD.COMPANION_INFO = {
    pip: { name: 'Pip', sprite: 'pip_slime', key: 'V', ability: 'Moss Mend',
        desc: 'Heals you and grants a brief protective ward. Bond levels improve healing.',
        quest: 'q_pip_garden', greeting: 'The moss feels different in every place we visit. I want to make a little garden where nobody has to be afraid.',
        advice: 'A soft voice can stop a fight before it starts. If a creature is frightened, try talking before drawing your sword.' },
    bzz7: { name: 'Bzz-7', sprite: 'stray_drone', key: 'B', ability: 'Resonance Scan',
        desc: 'Reveals nearby enemy weaknesses and briefly stuns them. Bond improves scan range.',
        quest: 'q_bzz_signal', greeting: 'SIGNAL LOG: traveling together has reduced my loneliness index by 98 percent. I would like to contact the old research network.',
        advice: 'Every attack has a preparation phase. Watch the warning, step clear, then exploit the weakness recorded in your Bestiary.' }
};
Object.assign(LD.QUESTS, {
    q_pip_garden: { id: 'q_pip_garden', title: 'A Garden Without Fear', category: 'Companion',
        desc: 'Help Pip gather moss and learn that the creatures of Aetheris can live peacefully.',
        objectives: [{ id: 'moss', text: 'Carry 3 Slime Gel for the garden', target: 3 },
            { id: 'kindness', text: 'Spare 3 more creatures with Pip recruited', target: 3 }],
        rewards: { xp: 120, shards: 60, flag: 'pip_bond_quest_done' } },
    q_bzz_signal: { id: 'q_bzz_signal', title: 'A Signal to Call Home', category: 'Companion',
        desc: 'Help Bzz-7 repair the research network by collecting components and restoring mechanisms.',
        objectives: [{ id: 'parts', text: 'Carry 3 Ancient Gears', target: 3 },
            { id: 'relays', text: 'Solve 2 mechanisms with Bzz-7 recruited', target: 2 }],
        rewards: { xp: 140, shards: 70, flag: 'bzz7_bond_quest_done' } }
});
