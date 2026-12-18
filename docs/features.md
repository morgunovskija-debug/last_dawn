# Exploration and combat systems

The additions reuse the game's existing pixel atlases and run locally without
new runtime dependencies.

## Controls

| Key or sequence | Action |
| --- | --- |
| M | Regional map, quest targets, portal/chest/site filters, discovered regions |
| N | Bestiary, creature weaknesses and collections |
| O | Companion bond levels, personal quests and conversations |
| V | Pip's Moss Mend: heal and short protective ward |
| B | Bzz-7's Resonance Scan: reveal weaknesses and briefly stun nearby enemies |
| T | Talk/ACT with nearby enemies; each ACT starts a damage-required round |
| Hold K for at least 0.45 seconds, release | Charged strike; releasing early performs a normal heavy attack |
| J, J, K within two seconds between attacks | Dawn Cleave finisher |
| Q, then J within 1.6 seconds | Resonant Edge, effective against Void Harbingers |
| Timed F block, release F, then J within 1.2 seconds | Parry riposte |

Charged strikes cost twice the weapon's normal stamina and auto-release after
1.2 seconds. Dodging or taking a hit cancels charging. Heavy attacks and ripostes
break enemy guard. A matching weakness increases damage by 50%; scanned enemies
take an additional 15%. The player's charge and riposte windows are visible.

## Map and journal

The regional map shows platform outlines, the player's position, quest goals,
portals, chests, puzzle nodes, lore and NPCs. Approaching a site within 190 world
units identifies it; unidentified sites display a question mark. Opened chests,
recovered documents and solved mechanisms stay marked as completed. Filters and
marker inspection do not trigger interactions or bypass portal locks. Fast travel
continues to require a discovered region and is disabled during boss encounters.
The quest journal lets players track one quest or show all available objectives.

The Bestiary records creatures encountered within 520 world units, scanned,
defeated or spared, plus encountered bosses. Undiscovered creatures are omitted.
Each enemy entry includes its attack warning and an actionable weakness hint.
Collections list solved runes, recovered documents and discovered secret caches.

`src/systems/journal.js` owns discoveries, encounter counts and quest targets.
`src/ui/exploration-ui.js` renders the map, Bestiary and companion roster.

## Enemy tactics

| Enemy | Attack | Weakness |
| --- | --- | --- |
| Corrupted Hound | Long forward lunge | Spear or bow piercing attacks |
| Ancient Sentinel | Advancing shield bash | Heavy/charged attacks |
| Solar Wisp | Two-shot solar volley | Aerial attacks |
| Shadow Lurker | Blink to a marked position | Solar abilities |
| Ash Raider | Two cuts with a second warning | Parry riposte |
| Elite Warden | Ground slam with two floor waves | Heavy/charged attacks |
| Solar Titan | Three arcing mortar shots | Solar abilities |
| Void Harbinger | Five-shot fan with dodge gaps | Resonant Edge |

`src/gameplay/enemy-tactics.js` defines windup, cooldown, targeting and weaknesses.
Every hostile attack has a visible, marked windup. Getting hit delays an attack,
while a heavy stagger or parry can interrupt it. Hostiles have more health, hit
harder and recover faster than before; starter companions retain timid behavior.

## Enemy talk and surrender

Press T near an enemy to choose one ACT. The panel closes after that choice, and
the enemy shows how much HP damage is needed before another ACT becomes available.
Each round requires 10% of the enemy's maximum HP, with a 6 HP minimum. Use at
least two ACTs; after reaching full Mercy, complete the damage round and press T
to spare. Bosses use the same loop with a 20 HP minimum per damage round. The
starter duo can still be talked to from the beginning.

## Companion development

Spare the two starter creatures to recruit them. Companions gain 10 bond XP from
defeats, 16 from peaceful resolutions, 20 from puzzles and 40 from boss outcomes.
Bond levels are 1 initially, 2 at 60 XP and 3 at 180 XP. Pip's passive regeneration
and active healing improve with bond; Bzz-7's solar regeneration, scan radius and
stun duration improve. Assists have simulation-time cooldowns and never deal damage.

Pip's personal quest asks for three Slime Gel and three more peaceful encounters.
Bzz-7 asks for three Ancient Gears and two restored mechanisms after recruitment.
Completing each quest permanently enhances that companion's active ability.
Conversations cover personal goals, tactical advice and the current bond. They are
available from the companion roster and from recruited companion NPCs at HQ.

Definitions and quests are in `src/data/companions-data.js`; abilities, progression
and dialogue are in `src/systems/companions.js`.

## Living locations and saves

`src/rendering/weather.js` adds rain, ash, embers, sparks and drifting motes by
region, plus wind-driven vegetation in green regions and a slow lighting cycle.
All environmental animation uses world simulation time and freezes on pause.

Journal discoveries, encounter counts, tracked quest, bond XP, assist cooldowns
and personal quest progress are included in existing version-1 save payloads.
Older saves without the new fields get safe defaults; already recruited friends
receive their personal quests without losing existing quest or inventory data.

## Validation

Run the browser suites documented in the root README. `tests/features.browser.cjs`
checks map filtering and goals, all eight tactics and weaknesses, real charge
input, combos/parry, companion assistance and quests, conversations, Bestiary
search, new/legacy save round trips, deterministic weather, pause and mobile
layouts. Review screenshots are written to `test-results/feature-*.png`.
