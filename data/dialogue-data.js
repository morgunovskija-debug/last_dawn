window.LD = window.LD || {};

LD.DIALOGUES = {
    rowan_intro: {
        speaker: 'Elder Rowan',
        start: 'n1',
        nodes: {
            n1: {
                text: 'You carry the Solar Resonator! The sky bleeds crimson, and ancient constructs are waking across Asterion. If we do not act, the last dawn will burn the earth to ash.',
                choices: [
                    { label: 'Tell me about the Resonator and Argos.', next: 'n2' },
                    { label: 'How do I restore the Research Station?', next: 'n3' },
                    { label: 'I will clear the path east.', next: null, action: { completeObjective: ['q_awakening', 'talk_rowan'] } }
                ]
            },
            n2: {
                text: 'Argos was Asterion\'s noblest guardian, bound by an ancient control lock. If you find the Asterion Override Key on the high ruins (press Q with Ancient Pulse at the pillar), you might FREE him instead of destroying him.',
                choices: [
                    { label: 'I will search for the Override Key.', next: null, action: { completeObjective: ['q_awakening', 'talk_rowan'], toast: 'Hint: Look for the Resonator Pillar at x=1950!' } }
                ]
            },
            n3: {
                text: 'West of here lies the abandoned Solar Research Station. Use Solar Shards from fallen beasts to rebuild its Workshop, Reactor, and Defenses. Freed allies can even shelter there.',
                choices: [
                    { label: 'Thank you, Elder.', next: null, action: { completeObjective: ['q_awakening', 'talk_rowan'] } }
                ]
            }
        }
    },

    argos_outcome: {
        speaker: 'Argos — The Last Guardian',
        start: 'n1',
        nodes: {
            n1: {
                text: 'My stone joints crack... the solar core inside my chest flickers. Do you come as an executioner, or do you remember what Asterion once swore to protect?',
                choices: [
                    {
                        label: '[Kill Argos] Shatter his solar core and claim his relics.',
                        next: null,
                        action: { bossOutcome: ['argos', 'kill'] }
                    },
                    {
                        label: '[Spare Argos] Lower your blade and leave him in peace.',
                        next: null,
                        action: { bossOutcome: ['argos', 'spare'] }
                    },
                    {
                        label: '[Free Argos] Use the Asterion Override Key to purge the control lock!',
                        requiresItem: 'control_matrix',
                        next: null,
                        action: { bossOutcome: ['argos', 'free'] }
                    }
                ]
            }
        }
    },

    argos_hq: {
        speaker: 'Argos (HQ Ally)',
        relationId: 'argos',
        start: 'n1',
        nodes: {
            n1: {
                text: 'The Research Station\'s walls still stand, traveler. With my stone strength and your Resonator, no solar storm will breach these gates.',
                choices: [
                    { label: 'Tell me about the Kingdom of Asterion.', next: 'lore' },
                    { label: 'Can you help reinforce our defenses?', next: 'quest' },
                    { label: 'Stay vigilant, friend.', next: null }
                ]
            },
            lore: {
                text: 'Long ago, the Architects did not worship the Sun—they engineered it. When it began trembling from within, they bound guardians like me to keep mortals away.',
                choices: [{ label: 'Thank you for remembering.', next: null, action: { addTrust: ['argos', 10] } }]
            },
            quest: {
                text: 'Upgrade our Defensive Structures to Level 2 at the Station Terminal, and I shall link my core shield to protect your travels (+Defense bonus).',
                choices: [{ label: 'I will reinforce the defenses.', next: null, action: { startQuest: 'q_argos_memory' } }]
            }
        }
    },

    kaelen_desert: {
        speaker: 'Kaelen the Sun-Seeker',
        start: 'n1',
        nodes: {
            n1: {
                text: 'The Ashen Desert burns hotter every hour. Solara, the Sun Phoenix, once balanced the flare cycles—now unstable light has driven her mad.',
                choices: [
                    { label: 'Can Solara be saved?', next: 'n2' },
                    { label: 'I will calm the desert.', next: null, action: { startQuest: 'q_sun_phoenix', completeObjective: ['q_sun_phoenix', 'visit_desert'] } }
                ]
            },
            n2: {
                text: 'Align the Solar Prism on the temple scaffold to unlock Solar Dash. When Solara falls exhausted, use your Resonator to cleanse her corrupted flame rather than slaying her.',
                choices: [{ label: 'I will free her if I can.', next: null, action: { startQuest: 'q_sun_phoenix', completeObjective: ['q_sun_phoenix', 'visit_desert'] } }]
            }
        }
    },

    solara_outcome: {
        speaker: 'Solara — The Sun Phoenix',
        start: 'n1',
        nodes: {
            n1: {
                text: 'Screeeech... the unstable light... burns even my own wings! End my torment, Resonator-bearer, or cleanse the corruption binding my flame!',
                choices: [
                    {
                        label: '[Kill Solara] Extinguish her unstable flame and claim her solar weapon.',
                        next: null,
                        action: { bossOutcome: ['solara', 'kill'] }
                    },
                    {
                        label: '[Free Solara] Channel the Solar Resonator to absorb the corruption and free her.',
                        next: null,
                        action: { bossOutcome: ['solara', 'free'] }
                    }
                ]
            }
        }
    },

    solara_hq: {
        speaker: 'Solara (HQ Ally)',
        relationId: 'solara',
        start: 'n1',
        nodes: {
            n1: {
                text: 'My feathers burn clear once more. Your Solar Resonator sings with the old harmony—and I have opened the Sky-Path directly from the Desert to the City of Last Light.',
                choices: [
                    { label: 'How can we slow the Sun\'s collapse?', next: 'quest' },
                    { label: 'Why was the Sun created?', next: 'lore' },
                    { label: 'Rest well, Solara.', next: null }
                ]
            },
            quest: {
                text: 'Restore the HQ Solar Reactor to Level 2. Together, my flame and your reactor can push back the world\'s corruption.',
                choices: [{ label: 'I will upgrade the Solar Reactor.', next: null, action: { startQuest: 'q_solara_harmony' } }]
            },
            lore: {
                text: 'I was hatched to vent excess light from the Forge. Something ancient stirs inside the Sun\'s core—something even light was meant to bind.',
                choices: [{ label: 'We will uncover the truth.', next: null, action: { addTrust: ['solara', 10] } }]
            }
        }
    },

    nyx_outcome: {
        speaker: 'Nyx — Devourer of Light',
        start: 'n1',
        nodes: {
            n1: {
                text: 'You wield light, yet you did not flee into shadow. Listen well: we down here do not hate the Sun—we fear what wakes when its shell shatters.',
                choices: [
                    {
                        label: '[Kill Nyx] Destroy the shadow entity and harvest the Mantle of the Deep.',
                        next: null,
                        action: { bossOutcome: ['nyx', 'kill'] }
                    },
                    {
                        label: '[Spare & Ally Nyx] Accept Nyx\'s warning and invite her to share the ancient truth.',
                        next: null,
                        action: { bossOutcome: ['nyx', 'free'] }
                    }
                ]
            }
        }
    },

    nyx_hq: {
        speaker: 'Nyx (HQ Ally)',
        relationId: 'nyx',
        start: 'n1',
        nodes: {
            n1: {
                text: 'Even bright stations cast long shadows. Because you spared me, I will guide you past illusions—and tell you what the Architects locked inside the Sun.',
                choices: [
                    { label: 'What is trapped inside the Sun?', next: 'truth' },
                    { label: 'Any hidden relics nearby?', next: 'secret' },
                    { label: 'Thank you, Nyx.', next: null }
                ]
            },
            truth: {
                text: 'The First Devourer—an entity of raw entropy. The Sun is a prison forged around it. Find the two Architect Logs and the Containment Cipher in the Underground Lab to unlock the Secret Choice at the Core.',
                choices: [{ label: 'I will find the Cipher.', next: null, action: { startQuest: 'q_nyx_truth', addTrust: ['nyx', 10] } }]
            },
            secret: {
                text: 'Check the upper scaffolds of the Forgotten Lands and the City of Last Light. Ancient caches wait above the ruins.',
                choices: [{ label: 'I\'ll explore them.', next: null }]
            }
        }
    },

    mira_city: {
        speaker: 'Commander Mira',
        start: 'n1',
        nodes: {
            n1: {
                text: 'Hold! Our barricades barely keep the raiders and corrupted titans out. If the Sun bursts, hundreds of civilians here will perish.',
                choices: [
                    { label: 'I can clear the raiders and secure an Ark Transit Beacon.', next: 'evac' },
                    { label: 'What lies ahead in the Heart of the Sun?', next: 'heart' },
                    { label: 'I have secured the City threats!', requiresObjectiveDone: ['q_evacuation', 'slay_city'], next: 'finish_evac' },
                    { label: 'Stay strong, Commander.', next: null }
                ]
            },
            evac: {
                text: 'Take down 3 raiders or elites to the east and report back. With the Ark Transit Beacon active, we can evacuate the survivors underground if the Sun cannot be saved.',
                choices: [{ label: 'Consider it done.', next: null, action: { startQuest: 'q_evacuation' } }]
            },
            heart: {
                text: 'An automated Solaris Containment Vessel guards the Core Console. Only someone bearing the Solar Resonator can step inside.',
                choices: [{ label: 'I am ready.', next: null, action: { startQuest: 'q_heart_dawn', completeObjective: ['q_heart_dawn', 'visit_city'] } }]
            },
            finish_evac: {
                text: 'You saved our people! Take the Ark Transit Beacon—if the worst comes to pass, humanity will survive beneath the ash.',
                choices: [{ label: 'May we still save the Sun.', next: null, action: { completeObjective: ['q_evacuation', 'mira_report'], setFlag: 'evacuation_ready' } }]
            }
        }
    },

    final_choice: {
        speaker: 'Solaris Containment Console',
        start: 'n1',
        nodes: {
            n1: {
                text: 'The Containment Vessel lies still. Before you pulses the Heart of the Sun—its lattice fractured, something colossal stirring behind blinding gold. Your choices across the world converge here.',
                choices: [
                    {
                        label: '[Good Ending: Stabilize the Sun] Channel Resonator & Allies to mend the stellar core.',
                        requiresSolarStabilize: true,
                        next: null,
                        action: { triggerEnding: 'good' }
                    },
                    {
                        label: '[Secret Ending: Preserve the Prison] Use the Containment Cipher to reinforce the eternal cage.',
                        requiresFlag: 'knows_true_origin',
                        next: null,
                        action: { triggerEnding: 'secret_preserve' }
                    },
                    {
                        label: '[Secret Ending: Release the Prisoner] Shatter the cipher and confront what was locked inside.',
                        requiresFlag: 'knows_true_origin',
                        next: null,
                        action: { triggerEnding: 'secret_release' }
                    },
                    {
                        label: '[Neutral Ending: Trigger Ark Evacuation] Activate Mira\'s Beacon and save the survivors underground.',
                        requiresFlag: 'evacuation_ready',
                        next: null,
                        action: { triggerEnding: 'neutral' }
                    },
                    {
                        label: '[Overload Core / Unprepared] Force the Resonator without stabilization or evacuation.',
                        next: null,
                        action: { triggerEnding: 'bad' }
                    }
                ]
            }
        }
    }
};
