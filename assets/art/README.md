# LAST DAWN artwork

Generated with the built-in ImageGen tool and copied into this project.
The complete, exact generation prompts are in [prompts.json](prompts.json).
All image paths are relative to this directory.

| File | Use |
| --- | --- |
| `asterion-dusk.png` | Menu, Forgotten Lands, HQ and City of the Last Light |
| `main-menu-eclipse.png` | Dedicated cinematic main-menu background; prompt in `main-menu-prompt.txt` |
| `solaris-decision.png` | Final-choice dialogue illustration; prompt in `solaris-decision-prompt.txt` |
| `hud-icons.png` | Transparent 4×4 HUD and inventory icon atlas; prompt in `hud-icons-prompt.txt` |
| `ashen-desert.png` | Desert background |
| `underground-kingdom.png` | Cavern background |
| `solar-forge.png` | Final solar containment zone |
| `wanderer-sheet.png` | Transparent 4-column, 4-row hero animation sheet |
| `creatures-atlas.png` | Transparent 4-column, 3-row enemy and boss atlas |
| `travelers-atlas.png` | Transparent 3-column, 1-row NPC atlas |
| `relics-atlas.png` | Transparent 3-column, 2-row object atlas |

Hero rows: idle, run, sword attack, airborne poses. Each row contains four
frames. Attacks follow attack progress; idle and run follow simulation time.
Jump, fall and dodge select the appropriate airborne pose. Enemy, NPC and boss
animation uses Canvas breathing, stride, lean and floating transforms on the
generated artwork. These characters do not have separate frame-by-frame sheets.
Boss illusions now expire in simulation time and freeze while paused.

Object rows: closed chest / open chest / pillar; shrine / lore / terminal.
Portals, magical glows and rotating loot are animated in Canvas. Chests switch
to their open artwork when collected. World animation freezes while paused.

`src/rendering/art.js` loads assets asynchronously, caches atlas cells and exposes
`LD.Art.ready` for verification. Existing procedural sprites and backgrounds
remain the fallback if an image fails to load. Paths resolve relative to the
script URL, including `file://` and deployments under a subdirectory.

Run `node --test` with Node.js 22+ and Chrome or Edge installed. The browser check
uses an isolated temporary profile, verifies image loading and movement, visits
the other regions, checks the fallback and writes screenshots to the ignored
`test-results/` directory. Set `CHROME_PATH` for another Chromium location.
