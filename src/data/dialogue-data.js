window.LD = window.LD || {};

LD.DIALOGUES = {
    rowan_intro: {
        speaker: 'Elder Rowan',
        portrait: 'elder',
        start: 'n1',
        nodes: {
            n1: {
                text: 'Another survivor from the sky-pods! Your Solar Resonator sings with ancient warmth. Be careful east of here—you can FIGHT creatures with [J/K], or press [T] to TALK and SPARE them if you seek peace.',
                choices: [
                    { label: 'Tell me about Argos and how to spare him.', next: 'n2' },
                    { label: 'How do Crafting and Artifacts work?', next: 'n3' },
                    { label: 'I will explore the ruins.', next: null, action: { completeObjective: ['q_awakening', 'talk_rowan'] } }
                ]
            },
            n2: {
                text: 'Argos guards the eastern gate. You can either TALK to him repeatedly during battle until he lowers his blade, or bring him near defeat and press [T] to Help & Spare him—especially if you unlock the Override Vault puzzle!',
                choices: [
                    { label: 'I will reach him.', next: null, action: { completeObjective: ['q_awakening', 'talk_rowan'], toast: 'Tip: Press [T] near enemies or bosses to ACT / Talk!' } }
                ]
            },
            n3: {
                text: 'Open your Inventory [I] anytime to switch to the Crafting Bench, open Loot Boxes, or equip found & crafted Artifacts. Our planet\'s fate depends on whether you choose mercy or ruin.',
                choices: [
                    { label: 'Thank you, Elder.', next: null, action: { completeObjective: ['q_awakening', 'talk_rowan'] } }
                ]
            }
        }
    },

    pip_hq: {
        speaker: 'Pip — Moss Slime Companion',
        portrait: 'pip',
        start: 'n1',
        nodes: {
            n1: {
                text: '*Bloop!* Hi friend! Thanks for talking instead of squishing me on the beach! I\'m keeping our HQ cozy and sharing fresh healing dew whenever we travel together!',
                choices: [
                    { label: 'Give Pip a gentle pat.', next: null, action: { toast: 'Pip wiggles happily! (+10 HP restored)', heal: 10 } }
                ]
            }
        }
    },

    bzz7_hq: {
        speaker: 'Bzz-7 — Stray Scout Companion',
        portrait: 'bzz7',
        start: 'n1',
        nodes: {
            n1: {
                text: '*BEEP-WHIRR!* Friendly calibration confirmed! My optical sensors scan nearby ruins for puzzles and regenerate your Solar Energy while traveling!',
                choices: [
                    { label: 'Good work, Bzz-7.', next: null, action: { toast: 'Bzz-7 chimes cheerfully! (+15 Solar restored)', solar: 15 } }
                ]
            }
        }
    },

    argos_outcome: {
        speaker: 'Argos — The Last Guardian',
        portrait: 'argos',
        start: 'n1',
        nodes: {
            n1: {
                text: 'My stone armor is cracked... yet your Resonator warms my chest core instead of shattering it. Will you help me cast off this ancient control lock, or strike the final blow?',
                choices: [
                    {
                        label: '[Help & Spare Argos] Stabilize his chest core and free him from the control lock.',
                        next: null,
                        action: { bossOutcome: ['argos', 'free'] }
                    },
                    {
                        label: '[Kill Argos] Shatter his core and take his greatsword.',
                        next: null,
                        action: { bossOutcome: ['argos', 'kill'] }
                    }
                ]
            }
        }
    },

    argos_hq: {
        speaker: 'Argos (HQ Ally)',
        portrait: 'argos',
        relationId: 'argos',
        start: 'n1',
        nodes: {
            n1: {
                text: 'The Research Station\'s walls stand proud, traveler. Because you spared my life, my shield watches over every step you take.',
                choices: [
                    { label: 'Tell me about the Kingdom of Asterion.', next: 'lore' },
                    { label: 'Can you help reinforce our defenses?', next: 'quest' },
                    { label: 'Stay vigilant, friend.', next: null }
                ]
            },
            lore: {
                text: 'Long ago, the Architects engineered the Sun as a stellar furnace—and a vault. When it began trembling within, they sealed us away to keep travelers from learning the truth.',
                choices: [{ label: 'Thank you for remembering.', next: null, action: { addTrust: ['argos', 10] } }]
            },
            quest: {
                text: 'Upgrade our Defensive Structures to Level 2 at the Station Terminal, and I shall link my core shield to protect your travels (+Defense bonus).',
                choices: [{ label: 'I will reinforce the defenses.', next: null, action: { startQuest: 'q_argos_memory' } }]
            }
        }
    },

    kaelen_desert: {
        speaker: 'Kaelen the Seeker',
        portrait: 'scholar',
        start: 'n1',
        nodes: {
            n1: {
                text: 'Only a few days remain before solar collapse! Solara, the Sun Phoenix, is blinded by unstable light—if you talk to her during battle or calm her when weakened, you can save her!',
                choices: [
                    { label: 'How do I cross the temple ruins?', next: 'n2' },
                    { label: 'I will calm the desert.', next: null, action: { startQuest: 'q_sun_phoenix', completeObjective: ['q_sun_phoenix', 'visit_desert'] } }
                ]
            },
            n2: {
                text: 'Align the Solar Prism Mirror puzzle and tune the Sanctuary Melody on the upper scaffolds. Puzzles here stabilize the solar vents!',
                choices: [{ label: 'I will solve them and free Solara.', next: null, action: { startQuest: 'q_sun_phoenix', completeObjective: ['q_sun_phoenix', 'visit_desert'] } }]
            }
        }
    },

    solara_outcome: {
        speaker: 'Solara — The Sun Phoenix',
        portrait: 'solara',
        start: 'n1',
        nodes: {
            n1: {
                text: 'Screeeech... the unstable flares... fade before your Resonator\'s song! You did not come only to destroy me...',
                choices: [
                    {
                        label: '[Help & Spare Solara] Soothe her flame and welcome her as an Ally.',
                        next: null,
                        action: { bossOutcome: ['solara', 'free'] }
                    },
                    {
                        label: '[Kill Solara] Extinguish her flame and claim the Dawnfeather Longbow.',
                        next: null,
                        action: { bossOutcome: ['solara', 'kill'] }
                    }
                ]
            }
        }
    },

    solara_hq: {
        speaker: 'Solara (HQ Ally)',
        portrait: 'solara',
        relationId: 'solara',
        start: 'n1',
        nodes: {
            n1: {
                text: 'My feathers burn clear once more. Your kindness restored harmony to my flame—and opened the Phoenix Sky-Path from the Desert to the City of Last Light.',
                choices: [
                    { label: 'How can we slow the Sun\'s collapse?', next: 'quest' },
                    { label: 'Why was the Sun created?', next: 'lore' },
                    { label: 'Rest well, Solara.', next: null }
                ]
            },
            quest: {
                text: 'Restore the HQ Solar Reactor to Level 2. Together, my flame and your reactor can push back the countdown\'s corruption.',
                choices: [{ label: 'I will upgrade the Solar Reactor.', next: null, action: { startQuest: 'q_solara_harmony' } }]
            },
            lore: {
                text: 'I was hatched to vent excess light from the Forge. Something ancient stirs inside the Sun\'s core—something only a unified, merciful world can calm.',
                choices: [{ label: 'We will uncover the truth.', next: null, action: { addTrust: ['solara', 10] } }]
            }
        }
    },

    nyx_outcome: {
        speaker: 'Nyx — Devourer of Light',
        portrait: 'nyx',
        start: 'n1',
        nodes: {
            n1: {
                text: 'You hold a star\'s spark, yet you chose understanding over fear. Will you shelter the truth we guard down here, or strike me down?',
                choices: [
                    {
                        label: '[Help & Spare Nyx] Promise to protect the truth and invite Nyx as an Ally.',
                        next: null,
                        action: { bossOutcome: ['nyx', 'free'] }
                    },
                    {
                        label: '[Kill Nyx] Destroy Nyx and harvest the Eclipse Conduit & Mantle.',
                        next: null,
                        action: { bossOutcome: ['nyx', 'kill'] }
                    }
                ]
            }
        }
    },

    nyx_hq: {
        speaker: 'Nyx (HQ Ally)',
        portrait: 'nyx',
        relationId: 'nyx',
        start: 'n1',
        nodes: {
            n1: {
                text: 'Even bright stations cast gentle shadows. Because you spared me, I will reveal what the Architects locked inside the Sun.',
                choices: [
                    { label: 'What is trapped inside the Sun?', next: 'truth' },
                    { label: 'Any hidden Artifacts nearby?', next: 'secret' },
                    { label: 'Thank you, Nyx.', next: null }
                ]
            },
            truth: {
                text: 'The First Devourer—an entity of raw entropy. The Sun is a prison forged around it. Find both Architect Logs and solve the Archive Scale Puzzle in the Underground Lab to unlock the True Origin!',
                choices: [{ label: 'I will find the Cipher.', next: null, action: { startQuest: 'q_nyx_truth', addTrust: ['nyx', 10] } }]
            },
            secret: {
                text: 'Solve the Prism & Archive puzzles across the realms—each holds rare Artifacts or Relic Boxes!',
                choices: [{ label: 'I\'ll solve them.', next: null }]
            }
        }
    },

    mira_city: {
        speaker: 'Commander Mira',
        portrait: 'commander',
        start: 'n1',
        nodes: {
            n1: {
                text: 'Hold! Only two days remain before the Sun detonates! Help me restore the Citadel Relay puzzle or clear the hostile raiders blocking our evacuation bunkers.',
                choices: [
                    { label: 'I can help secure the City and earn an Ark Transit Beacon.', next: 'evac' },
                    { label: 'What lies ahead in the Heart of the Sun?', next: 'heart' },
                    { label: 'I have secured the City threats!', requiresObjectiveDone: ['q_evacuation', 'slay_city'], next: 'finish_evac' },
                    { label: 'Stay strong, Commander.', next: null }
                ]
            },
            evac: {
                text: 'Either clear or spare 2 raiders to the east and report back. With the Ark Transit Beacon, our people will survive no matter how the Core ends.',
                choices: [{ label: 'Consider it done.', next: null, action: { startQuest: 'q_evacuation' } }]
            },
            heart: {
                text: 'The Solaris Containment Vessel guards the Core Console. Even a machine can be reasoned with—or calmed when nearly disabled.',
                choices: [{ label: 'I am ready.', next: null, action: { startQuest: 'q_heart_dawn', completeObjective: ['q_heart_dawn', 'visit_city'] } }]
            },
            finish_evac: {
                text: 'You saved our people! Take the Ark Transit Beacon—Aetheris and its survivors owe you everything.',
                choices: [{ label: 'Now to the Heart of the Sun.', next: null, action: { completeObjective: ['q_evacuation', 'mira_report'], setFlag: 'evacuation_ready' } }]
            }
        }
    },

    final_choice: {
        speaker: 'Solaris Containment Console',
        portrait: 'vessel',
        start: 'n1',
        nodes: {
            n1: {
                text: 'The Heart of the Sun pulses before you on Day 1. Your choices—every foe you spared or slew—echo inside your Solar Resonator as the containment lattice awaits your command.',
                choices: [
                    {
                        label: '[Evaluate Final Fate] Channel the Solar Resonator into the Core Console.',
                        next: null,
                        action: { triggerEnding: 'evaluate' }
                    }
                ]
            }
        }
    },

    lyra_wilds: {
        speaker: 'Botanist Lyra',
        portrait: 'scholar',
        start: 'n1',
        nodes: {
            n1: {
                text: 'Careful along the canopy, traveler! These spore-blooms launch you high toward the Ancient Wall Jump Shrine, and crumbling roots snap seconds after you step on them.',
                choices: [
                    { label: 'How do I calm the Blightroot Sovereign?', next: 'tip' },
                    { label: 'I will explore the Overgrown Wilds carefully.', next: null, action: { startQuest: 'q_wilds_spire' } }
                ]
            },
            tip: {
                text: 'Try breaking cracked briar walls with Heavy Attacks [K] or Ancient Pulse! Behind one lies the Halo of Gentle Light.',
                choices: [{ label: 'Thank you, Lyra.', next: null, action: { startQuest: 'q_wilds_spire' } }]
            }
        }
    },

    oren_archives: {
        speaker: 'Scribe Oren',
        portrait: 'scholar',
        start: 'n1',
        nodes: {
            n1: {
                text: 'Water seeped into half the Athenaeum, yet the Echo Bell still reveals hidden ink bridges high above the shelves. Archivist Veyra protects the deeper wing.',
                choices: [
                    { label: 'Can Veyra be reasoned with?', next: 'veyra' },
                    { label: 'I\'ll respect the Archives.', next: null, action: { startQuest: 'q_sunken_lore' } }
                ]
            },
            veyra: {
                text: 'Yes! Show her you came to preserve Asterion\'s memory, not burn it. Watch for invisible bridges near the upper Cipher pedestal.',
                choices: [{ label: 'I will seek her out peacefully.', next: null, action: { startQuest: 'q_sunken_lore' } }]
            }
        }
    }
};
