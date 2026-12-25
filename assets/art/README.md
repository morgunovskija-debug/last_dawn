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

Opaque foot positions are recorded in `src/rendering/atlas-anchors.js` to keep
transparent atlas padding from making sprites float. After replacing an atlas,
run `python scripts/measure-atlas-anchors.py` (requires Pillow) to regenerate
these values. The runtime uses metadata without reading canvas pixels, so direct
`file://` opening works. World objects and interaction centers share surface
anchors chosen from their region's solid ground and platforms.

`src/rendering/art.js` loads and caches cells asynchronously. Procedural animated
characters and simple world objects remain loading/error fallbacks. URLs resolve
from the script path, supporting direct file opening and deployment subfolders.
The two 1280 × 720 Solar Laboratory images were supplied for this project.
The other environments and interface artwork use the built-in `image_gen` tool.
[Archived environment and UI prompts](pixel-environment-prompts.json) include the earlier laboratory and menu designs.

| Asset | Use |
| --- | --- |
| `pixel-bg-lab.png` | Abandoned solar laboratory, opening slides and map preview |
| `pixel-bg-wilds.png` | Aetheris landing and Forgotten Lands |
| `pixel-bg-desert.png` | Ashen Desert |
| `pixel-bg-cavern.png` | Underground Kingdom |
| `pixel-bg-city.png` | Headquarters and City of the Last Light |
| `pixel-bg-core.png` | Heart of the Sun |
| `pixel-main-menu.png` | Title screen and button sprites for the native HTML controls |
| `pixel-panel-frame.png` | Nine-slice frame shared by menus, dialogue and HUD |
| `pixel-solaris-decision.png` | Final-choice dialogue portrait |
| `pixel-hud-icons.png` | 4 × 4 weapon, potion, ability and currency icons |
| `pixel-puzzle-runes.png` | 4 × 2 puzzle objects: crystal weights 1–4, then Sun/Prism/Leaf/Moon memory medallions |

Crystal weights and memory medallions use CSS atlas cells, so images appear even
if a puzzle opens while the artwork is loading. Numeric weights and position
labels remain live, accessible text. Exact built-in ImageGen prompt:
[pixel-puzzle-prompts.json](pixel-puzzle-prompts.json).
Run `node tests/puzzles.browser.cjs` to check the art, selection/swapping,
solution rewards, memory icons and mobile layout.

The menu uses the original artwork coordinates in `src/ui/pixel-theme.css`.
In portrait mode the two halves stack vertically. The laboratory renders directly
at 1280 × 720 with its floor at y = 580. The camera offsets the actors and
platforms together, keeping the original physics and save coordinates intact.
Other landscapes render through cached 640 × 360 buffers with nearest-neighbor scaling,
camera parallax and square motes driven by simulation time. The six landscapes
cover all eight regions. Map cards and menu headings reuse their region artwork.
`src/ui/pixel-theme.css` skins all panels, custom puzzles/mercy windows, dialogue,
cutscenes, death/ending screens and the HUD. Local VT323 font and its SIL Open
Font License are in `assets/fonts/`; credits include attribution. No external
font or image request is required at runtime. Historical prompts remain archived
in `prompts.json`; replaced artwork is removed from the runtime and repository.

For browser validation, install Playwright, then run
`node tests/animation.browser.cjs`. Set `PLAYWRIGHT_PATH` to its package
directory if installed outside the project. Chrome must be installed. The check
verifies distinct animation frames, every region and boss rendering, settings,
pause/resume and browser errors. Screenshot: `test-results/pixel-game.png`.
Run `node tests/theme.browser.cjs` to check all six backgrounds, twelve panels,
settings input, map thumbnails, final dialogue, death/ending screens and mobile
layouts. Review screenshots are written to the ignored `test-results/` folder.
Each suite starts its own isolated local server. `node tests/gameplay.browser.cjs`
also checks real menu startup, keyboard movement and interaction, mechanism spells
and projectiles, grounded sprites/objects, puzzle timer cleanup, saves, death
after pause and direct file opening.
