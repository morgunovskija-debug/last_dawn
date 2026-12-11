# LAST DAWN artwork

Six animated pixel-art PNG atlases were generated with the built-in `image_gen`
tool and saved here. Exact prompts: [pixel-prompts.json](pixel-prompts.json) and
[pixel-status-prompt.json](pixel-status-prompt.json).

| Atlas | Layout | Rows from top to bottom |
| --- | --- | --- |
| `pixel-hero.png` | 4 × 8 | Idle, run, light attack, heavy attack, airborne, dodge, block, cast/heal |
| `pixel-hero-status.png` | 4 × 2 | Hurt, collapse/death |
| `pixel-enemies.png` | 4 × 8 | Wolf, sentinel, wisp, lurker, raider, warden, titan, harbinger |
| `pixel-bosses.png` | 4 × 4 | Argos, Solara, Nyx, Solaris Vessel |
| `pixel-npcs.png` | 4 × 5 | Elder, scholar, commander, Pip, Bzz-7 |
| `pixel-props.png` | 4 × 8 | Closed chest, open chest, pillar, shrine, lore, terminal, portal, forge |

There are 140 frames. Nearest-neighbor sampling preserves crisp edges. Actors
face right; rendering mirrors them for left-facing movement. Hero combat and
damage frames follow action progress; death plays once and holds its last frame.
Other animations use simulation clocks and freeze on pause. NPC allies share
the animated boss/companion sheets. Activated mechanisms receive a green tint.
The previous four actor/object atlases and painted sprite toggle were removed.

`src/rendering/art.js` loads and caches cells asynchronously. Procedural animated
characters and simple world objects remain loading/error fallbacks. URLs resolve
from the script path, supporting direct file opening and deployment subfolders.
Menu/background illustrations, final-choice art and inventory/HUD icons remain.
Historical generation prompts are archived in `prompts.json`.

For browser validation, start `python -m http.server 8000`, install Playwright,
then run `node tests/animation.browser.cjs`. Set `PLAYWRIGHT_PATH` to its package
directory if installed outside the project. Chrome must be installed. The check
verifies distinct animation frames, every region and boss rendering, settings,
pause/resume and browser errors. Screenshot: `test-results/pixel-game.png`.
