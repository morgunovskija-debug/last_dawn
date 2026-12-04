# LAST DAWN — 2D Browser Action RPG

**LAST DAWN** is a modular HTML5 Canvas, CSS3, and ES6+ JavaScript 2D side-scrolling Action RPG featuring procedural pixel art, synthesized Web Audio music & SFX, real-time melee/ranged combat, the Solar Resonator artifact, 5 interconnected regions + Headquarters, 3 major multi-phase bosses with relationship outcomes, quests, equipment, persistent 3-slot `localStorage` saves, and 4+ endings.

## How to Run

### Option 1 — Open Directly
Open `index.html` in a modern desktop browser (Chrome, Edge, Firefox). All scripts load cleanly without requiring a backend server.

### Option 2 — Local Static Server
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

## Controls

| Key | Action |
|-----|--------|
| `A` / `D` (or Arrow Keys) | Move Left / Right |
| `SPACE` | Jump (supports coyote time, jump buffering, variable jump height) |
| `SHIFT` | Dodge (grants temporary invulnerability) |
| `J` | Light Attack (3-hit combo / Air Attack) |
| `K` | Heavy Attack |
| `L` | Weapon Special Ability |
| `F` | Block & Timed Parry |
| `Q` | Cast Solar Resonator Ability |
| `1` – `6` | Select Solar Resonator Ability |
| `E` | Interact (NPCs, Chests, Waystones, Portals, Mechanisms, HQ Terminal) |
| `H` | Use Quick Healing Potion |
| `R` | Cycle Equipped Weapon |
| `I` | Inventory |
| `C` | Character Equipment, Stats & Skill Tree |
| `M` | World Map & Fast Travel |
| `TAB` | Quest Journal & Architect Archives |
| `ESC` | Pause Menu / Close Overlay |

## Project Structure

- `index.html`, `style.css` — Game viewport, HUD, dialogue box, and modal interfaces.
- `data/items-data.js` — 7 weapon categories, 7 gear slots, 5 rarities, consumables, materials, quest items, lore documents.
- `data/world-data.js` — Headquarters + 5 regions (`Forgotten Lands`, `Ashen Desert`, `Underground Kingdom`, `City of the Last Light`, `Heart of the Sun`).
- `data/quests-data.js` — Main, Side, Boss Personal, Hidden, and Collection quests.
- `data/dialogue-data.js` — Branching NPC, Boss outcome, Ally HQ, and Ending dialogues.
- `sprites.js` — Procedural offscreen-canvas pixel-art sprite and icon generator.
- `audio.js` — Web Audio API synthesizer for adaptive music and combat/UI SFX.
- `engine.js` — Game loop (`requestAnimationFrame`), input, camera, particles, projectiles.
- `player.js` — Physics, movement, progression, skill points, 6 Solar Resonator powers.
- `combat.js` — Melee hitboxes, projectiles, crits, knockback, damage numbers.
- `enemies.js` — 8 enemy archetypes with patrol, detection, windup telegraphs, and loot drops.
- `bosses.js` — Argos, Solara, Nyx, and the Solaris Containment Vessel (3 phases + outcomes).
- `items.js`, `inventory.js` — Equipment comparison, sorting, dismantling, stacking, weapon cycling.
- `quests.js`, `dialogue.js` — Quest progression, relationship trust, and branching choices.
- `world.js` — Region loading, HQ station upgrades, Solar Corruption system, hazards, mechanisms.
- `save-system.js` — Versioned `localStorage` persistence (Autosave + 3 manual slots + corruption handling).
- `ui.js`, `main.js` — HUD updates, all menus/modals, endings, and game startup.

## Extending the Game

- **Add Weapons/Gear**: Add an entry to `LD.ITEMS` in `data/items-data.js`.
- **Add Regions**: Add a region entry to `LD.REGIONS` in `data/world-data.js` and link portals.
- **Add Enemies**: Add stats/behavior to `TEMPLATES` in `enemies.js` and draw its sprite in `sprites.js`.
- **Add Quests/Dialogues**: Add entries to `LD.QUESTS` (`data/quests-data.js`) and `LD.DIALOGUES` (`data/dialogue-data.js`).
