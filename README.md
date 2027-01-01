# LAST DAWN — 2D Browser Action RPG

**LAST DAWN** is a modular HTML5 Canvas, CSS3, and ES6+ JavaScript 2D side-scrolling Action RPG featuring generated pixel-art landscapes, animated characters, a shared pixel-art menu/HUD theme, synthesized Web Audio music & SFX, real-time melee/ranged combat, the Solar Resonator artifact, interconnected regions and Headquarters, multi-phase bosses with relationship outcomes, quests, equipment, persistent 3-slot `localStorage` saves, and multiple endings.

Artwork, atlas layouts and original ImageGen prompts: [assets/art/README.md](assets/art/README.md).

The regional map now tracks objectives and discoveries. Encountered creatures
populate a searchable Bestiary; Pip and Bzz-7 gain bond levels, assist abilities
and personal quests. Regions have animated weather, and combat includes enemy
weaknesses, charged strikes, resonant combos and parry ripostes.
See [the feature and control guide](docs/features.md).

## How to Run

### Option 1 — Open Directly
Open `index.html` in a modern desktop browser (Chrome, Edge, Firefox). All scripts load cleanly without requiring a backend server.

### Option 2 — Local Static Server
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

## Controls

Use ↑ / ↓ and Enter or click the Solar Laboratory menu. **Continue** starts
your first game or resumes your latest save. The **three blue bars** open
New Game / Load Game. Help also links to the save slots and credits.
Achievements reflect the progress in your current local saves.
Quit stops the music and shows a screen where you can close the tab or return.

| Key | Action |
|-----|--------|
| `A` / `D` (or Arrow Keys) | Move Left / Right |
| `SPACE` | Jump (supports coyote time, jump buffering, variable jump height) |
| `SHIFT` | Dodge (grants temporary invulnerability) |
| `J` | Light Attack (3-hit combo / Air Attack) |
| `K` | Heavy Attack |
| Hold `K`, release | Charged strike (at least 0.45 seconds); quick release for a heavy attack |
| `L` | Weapon Special Ability |
| `F` | Block & Timed Parry |
| `Q` | Cast Solar Resonator Ability |
| `1` – `6` | Select Solar Resonator Ability |
| `E` | Interact (NPCs, Puzzles, Crafting Bench, Chests, Waystones, Passages) |
| `T` | Talk / ACT / Spare Enemies & Bosses (Pacifist & Boss Mercy!) |
| `H` | Use Quick Healing Potion |
| `R` | Cycle Equipped Weapon |
| `I` | Inventory |
| `C` | Character Equipment, Stats & Skill Tree |
| `M` | World Map & Discovery Atlas |
| `N` / `O` | Bestiary & Collections / Companions |
| `V` / `B` | Pip's healing ward / Bzz-7's weakness scan |
| `TAB` | Quest Journal & Architect Archives |
| `ESC` | Pause Menu / Close Overlay |

## Project Structure

```text
index.html             # Browser entry point and ordered script loading
src/
  main.js              # Application startup and main menu actions
  core/                # Game loop, input, camera and transient effects
  gameplay/            # Player, enemies, bosses (Talk/Mercy & combat), world simulation
  systems/             # Items, inventory, crafting, puzzles, cutscenes, quests, dialogue
  data/                # Item, region, quest and dialogue definitions
  platform/            # Web Audio and localStorage persistence
  rendering/           # Animated pixel atlases, fallbacks and item icons
  ui/                  # HUD, menus, overlays and styles
docs/                  # Architecture and development conventions
tests/                 # Dependency-free structural and startup checks
```

See [docs/architecture.md](docs/architecture.md) for module responsibilities,
initialization order, dependencies and extension rules.

## Development Checks

The game has no build step or runtime dependencies. To run the browser checks,
use Node.js 22+, installed Chrome and Playwright:

```bash
npm install --no-save --package-lock=false playwright
node tests/animation.browser.cjs
node tests/theme.browser.cjs
node tests/gameplay.browser.cjs
node tests/puzzles.browser.cjs
node tests/features.browser.cjs
```

Each check starts and stops an isolated local server and Chrome profile.
They verify animation frames, grounded sprites and objects, all regions and
abilities, movement/jumping, chest/lore/puzzle interaction, boss combat,
pause/resume, saves, menus, dialogue, mobile layouts and direct `file://` startup.
Set `PLAYWRIGHT_PATH` if Playwright is installed outside this project.
Screenshots go to ignored `test-results/`.

## Extending the Game

- **Add Weapons/Gear**: Add an entry to `LD.ITEMS` in `src/data/items-data.js`.
- **Add Regions**: Add a region entry to `LD.REGIONS` in `src/data/world-data.js` and connect it with physical passages.
- **Add Enemies**: Add stats/behavior to `TEMPLATES` in `src/gameplay/enemies.js` and draw its sprite in `src/rendering/sprites.js`.
- **Add Quests/Dialogues**: Add entries to `LD.QUESTS` (`src/data/quests-data.js`) and `LD.DIALOGUES` (`src/data/dialogue-data.js`).
