# LAST DAWN — 2D Story-Driven Action RPG

> **"When the golden star bleeds crimson, the guardians shall awaken to test the soul of mankind."**

---

## 🌟 Game Overview

**LAST DAWN** is a 2D side-scrolling Story-Driven Action RPG built with pure vanilla HTML5, CSS3, JavaScript (ES6+), HTML Canvas API, and Web Audio API.

The entire experience runs 100% locally and self-contained with **zero external image or audio asset dependencies**. All pixel-art sprites, atmospheric lighting, scanline shaders, particle physics, sound effects, and multi-track dynamic music are procedurally synthesized in real time.

---

## 🎮 How to Run

1. **Direct Launch:**
   - Double-click `index.html` or open it directly in modern web browsers (Google Chrome, Microsoft Edge, Mozilla Firefox, Safari).
   - No web server, Node.js, or external runtime required.
2. **Audio Initialization:**
   - Click anywhere on the screen or press **New Journey** to activate the Web Audio API context.

---

## 🕹️ Controls

| Action | Keyboard / Mouse | Description |
| :--- | :--- | :--- |
| **Move Left / Right** | `A` / `D` or `Arrow Keys` | Directional running with acceleration and ground deceleration |
| **Jump** | `Space` or `W` | Variable height jump with coyote time and jump buffering |
| **Dodge Roll** | `Left Shift` | Swift evasion roll with full invulnerability frames (I-frames) |
| **Light Attack Combo** | `Left Mouse Button` / `J` | 3-hit fluid sword slash combo |
| **Heavy Ground Slam** | `Right Mouse Button` / `K` | High-damage overhead slam with screen shake & poise break |
| **Block / Parry** | `F` | Reduces damage by 75% or nullifies with parry timing |
| **Solar Resonator Burst**| `Q` | 360° radial solar flare clearing surrounding threats |
| **Heal Flask** | `R` | Restores 80 HP using solar distillate (refilled at Checkpoints) |
| **Interact / Gate** | `E` | Speak with NPCs, activate portals, and touch Checkpoint Beacons |
| **Inventory & Equipment**| `I` | Open Paper Doll equipment slots & 24-slot backpack |
| **World Map** | `M` | View discovered regions and celestial routes |
| **Quest Journal** | `J` | Track main story quests and boss disposition logs |
| **Headquarters Hub** | `H` | Manage Solar Haven facilities, recruits, and archives |
| **Pause Menu** | `ESC` | Pause, view settings, audio sliders, and manual save |

---

## ⚔️ The Three Main Bosses & Moral Resolutions

Every major boss possesses unique multi-phase combat mechanics and post-battle moral outcomes:

### 1. Argos — The Last Guardian (The Ruined Kingdom of Asterion)
- **Phase 1:** Colossal Stone Cleaver swings, shield deflection, and ground shockwaves.
- **Phase 2:** Solar Heart activation, dual shockwaves, and leap slams.
- **Phase 3:** Shattered armor berserk state with rapid heavy sweeps.
- **Outcomes:**
  - **KILL:** Claim the legendary *Guardian's Stone Cleaver* and *Granite Plate*.
  - **SPARE:** Argos remembers your honor and remains in Asterion.
  - **FREE:** Overwrite the ancient control directive with your Solar Resonator. Argos joins your **Headquarters** as an ally!

### 2. Solara — The Sun Phoenix (The Ashen Desert)
- **Phase 1:** Aerial sunflame feather barrages and diving runs.
- **Phase 2:** Burning ground hazards and flame whirlwinds.
- **Phase 3:** Supernova radiant bursts firing projectiles in 360 degrees.
- **Outcomes:**
  - **KILL:** Harvest the *Sunfire Phoenix Talon* blade and *Heart of the Star* amulet.
  - **SPARE:** Solara flies into the desert skies, keeping vigil over your journey.
  - **FREE:** Stabilize her corrupted plumage. Solara roosts at your **Headquarters**, infusing solar technology!

### 3. Nyx — Devourer of Light (The Underground Kingdom)
- **Phase 1:** Abyssal tendril sweeps and void teleports.
- **Phase 2:** Complete darkness veil and homing shadow orb volleys.
- **Phase 3:** Memory Mimicry — conjures echoes of previous bosses' techniques!
- **Outcomes:**
  - **KILL:** Slay the entity for the *Umbral Reaper* and *Armor of the Void*.
  - **FREE:** Release the trapped ancient light memories stored within Nyx. Unlocks secret ancient data tablets required for the **Secret Ending**!

---

## 🏰 Headquarters Settlement (The Solar Haven)

Your sanctuary evolves as you progress:
- **Forge Workshop:** Upgrade weapons and armor tiers using Solar Metal Scraps.
- **Solar Laboratory:** Expand Solar Energy capacity and Resonator burst efficiency.
- **Rejuvenation Bay:** Upgrade healing flask potency and capacity.
- **Allies Roster:** Recruited bosses reside in the courtyard and provide lore dialogue and combat assistance.
- **Solar Archives:** Decrypt recovered Ancient Cipher Tablets to discover the origin of the world.

---

## 📜 The Four Distinct Endings

At **The Heart of the Sun** (Region 5), your cumulative moral choices determine the fate of the planet:

1. **Good Ending — A New Dawn:**
   - Free at least 2 guardians. Together, you synchronize your Resonators to stabilize the Solar Core, inaugurating an era of peace and blooming nature.
2. **Bad Ending — The Last Day:**
   - Slay all guardians for power. Left alone before the collapsing reactor without their harmonious balance, the Sun detonates in a cataclysmic supernova.
3. **Neutral Ending — A New Home:**
   - Reroute remaining solar energy to activate the ancient Ark Colony Ship, leading survivors into an exodus across the stars.
4. **Secret Ending — The True Origin:**
   - Free Nyx and collect all ancient cipher records. Uncover that the Sun is an artificial cosmic prison cage for the Star-Bane. Ascend as the new Celestial Sovereign to break the cycle of sacrifice forever.

---

## 💻 Technical Architecture

- **Canvas 2D Rendering:** Pixelated 960x540 viewport scaled smoothly with CRT vignette and scanline overlays.
- **Procedural Pixel Art:** Generated into off-screen cached canvases for optimal 60 FPS performance.
- **Web Audio Engine:** Dynamic multi-oscillator polyphonic music sequencer and noise-burst sound effects.
- **Storage:** LocalStorage browser persistence across 3 save slots, restoring player stats, inventory, equipment, boss outcomes, and discovered regions.
