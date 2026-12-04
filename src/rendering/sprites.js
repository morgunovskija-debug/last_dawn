window.LD = window.LD || {};

/* Procedural pixel-art generator on offscreen canvases (crisp pixel density, zero emoji placeholders) */
LD.Sprites = (() => {
    const cache = {};

    function makeCanvas(w, h) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        return { c, ctx };
    }

    function px(ctx, x, y, w, h, color) {
        ctx.fillStyle = color;
        ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    }

    // Draw player 24x32 pixel grid scaled 2x -> 48x64
    function createPlayerFrame(pose, step) {
        const { c, ctx } = makeCanvas(48, 64);
        ctx.scale(2, 2); // 24x32 logical pixel grid

        const bob = (pose === 'idle' && step === 1) ? 1 : 0;
        const legSpread = (pose === 'walk' || pose === 'run') ? (step % 2 === 0 ? 3 : -2) : (pose === 'jump' ? 2 : 0);
        const lean = pose === 'dodge' ? 3 : (pose === 'run' ? 1 : 0);
        const hurtTint = pose === 'hurt' ? '#ff9999' : null;

        // Shadow under feet
        px(ctx, 6, 30, 12, 2, 'rgba(0,0,0,0.35)');

        // Cloak / scarf
        const cloakColor = hurtTint || '#b93b4b';
        const cloakDark = '#782230';
        px(ctx, 5 - lean, 12 + bob, 4, 11, cloakDark);
        px(ctx, 7, 10 + bob, 10, 4, cloakColor);

        // Legs
        px(ctx, 8 + legSpread * 0.5, 22, 3, 8, '#262b3d');
        px(ctx, 13 - legSpread * 0.5, 22, 3, 8, '#1e2230');
        // Boots
        px(ctx, 8 + legSpread * 0.5, 28, 4, 3, '#4c382e');
        px(ctx, 13 - legSpread * 0.5, 28, 4, 3, '#3b2b23');

        // Torso / Tunic
        px(ctx, 8 + lean, 12 + bob, 8, 10, hurtTint || '#3b4a6b');
        px(ctx, 9 + lean, 13 + bob, 6, 8, '#4e638e');
        // Solar Resonator chest emblem
        px(ctx, 11 + lean, 15 + bob, 2, 3, '#f5b942');
        px(ctx, 11 + lean, 16 + bob, 2, 1, '#fff3b0');

        // Head & Hood
        px(ctx, 8 + lean, 4 + bob, 8, 8, hurtTint || '#2b3248');
        px(ctx, 9 + lean, 3 + bob, 6, 2, '#3a4361');
        // Face visor & glowing eyes
        px(ctx, 10 + lean, 6 + bob, 5, 4, '#141724');
        px(ctx, 12 + lean, 7 + bob, 1, 2, '#f5b942');
        px(ctx, 14 + lean, 7 + bob, 1, 2, '#f5b942');

        // Arms / Pose specifics
        if (pose === 'attack_light' || pose === 'attack_heavy' || pose === 'attack_air') {
            px(ctx, 15 + lean, 13 + bob, 6, 3, '#4e638e');
            px(ctx, 18 + lean, 11 + bob, 2, 5, '#f5b942');
        } else if (pose === 'block') {
            px(ctx, 15, 11, 3, 10, '#f5b942');
            px(ctx, 16, 12, 2, 8, '#fff3b0');
        } else if (pose === 'resonator' || pose === 'heal') {
            px(ctx, 15, 10 + bob, 4, 3, '#f5b942');
            px(ctx, 17, 7 + bob, 4, 4, pose === 'heal' ? '#54d68c' : '#fff3b0');
        } else if (pose === 'death') {
            ctx.clearRect(0, 0, 24, 32);
            px(ctx, 3, 25, 18, 5, '#3b4a6b');
            px(ctx, 2, 24, 6, 6, '#2b3248');
            px(ctx, 9, 26, 4, 2, '#b93b4b');
        } else {
            px(ctx, 6 + lean, 14 + bob, 2, 7, '#3b4a6b');
            px(ctx, 16 + lean, 14 + bob, 2, 7, '#4e638e');
        }
        return c;
    }

    function getPlayerSprite(pose, step) {
        const row = pose === 'run' || pose === 'walk' ? 1 :
            pose.startsWith('attack') ? 2 : ['jump', 'fall', 'dodge'].includes(pose) ? 3 : 0;
        const column = pose === 'jump' ? 1 : pose === 'fall' ? 3 : pose === 'dodge' ? 2 : step % 4;
        const art = LD.Art.frame('hero', 4, 4, column, row, 80, 80);
        if (art) return art;
        const key = `p_${pose}_${step}`;
        if (!cache[key]) cache[key] = createPlayerFrame(pose, step);
        return cache[key];
    }

    function getEnemySprite(type, frame) {
        const index = ['corrupted_wolf', 'ancient_sentinel', 'solar_wisp', 'shadow_lurker',
            'ash_raider', 'elite_warden', 'solar_titan', 'void_harbinger'].indexOf(type);
        const artSize = ['elite_warden', 'solar_titan', 'void_harbinger'].includes(type) ? 80 : 64;
        const art = index >= 0 && LD.Art.frame('actors', 4, 3, index % 4, Math.floor(index / 4), artSize, artSize);
        if (art) return art;
        const key = `e_${type}_${frame}`;
        if (cache[key]) return cache[key];

        let size = 40;
        if (type === 'elite_warden' || type === 'solar_titan' || type === 'void_harbinger') size = 56;
        const { c, ctx } = makeCanvas(size, size);
        const s = size / 16; // 16x16 logical grid
        ctx.scale(s, s);
        const bob = frame % 2;

        if (type === 'corrupted_wolf') {
            px(ctx, 3, 8 + bob, 9, 5, '#4b2333');
            px(ctx, 10, 5 + bob, 5, 5, '#5e2c3f');
            px(ctx, 11, 3 + bob, 1, 2, '#7d3a53');
            px(ctx, 13, 6 + bob, 1, 1, '#ff4d6d'); // glowing eye
            px(ctx, 4, 13, 2, 3, '#331522');
            px(ctx, 9, 13, 2, 3, '#331522');
            px(ctx, 1, 7 + bob, 3, 2, '#d94352');
        } else if (type === 'ancient_sentinel') {
            px(ctx, 4, 3 + bob, 8, 11, '#586075');
            px(ctx, 5, 4 + bob, 6, 9, '#737d96');
            px(ctx, 7, 7 + bob, 2, 2, '#f5b942'); // chest core
            px(ctx, 6, 1, 4, 3, '#444b5c');
            px(ctx, 7, 2, 2, 1, '#48c9e8'); // eye slit
            px(ctx, 12, 5 + bob, 2, 8, '#9aa5be'); // spear/shield
        } else if (type === 'solar_wisp') {
            px(ctx, 5, 4 + bob, 6, 6, '#f5b942');
            px(ctx, 6, 5 + bob, 4, 4, '#fff3b0');
            px(ctx, 4, 6 + bob, 1, 3, '#e86f38');
            px(ctx, 11, 6 + bob, 1, 3, '#e86f38');
            px(ctx, 6, 10 + bob, 4, 2, '#e86f38');
        } else if (type === 'shadow_lurker') {
            px(ctx, 4, 3 + bob, 8, 12, '#1e1933');
            px(ctx, 5, 5 + bob, 6, 9, '#2e254d');
            px(ctx, 6, 6 + bob, 1, 2, '#b983ff');
            px(ctx, 9, 6 + bob, 1, 2, '#b983ff');
            px(ctx, 3, 12, 2, 3, '#130f21');
            px(ctx, 11, 12, 2, 3, '#130f21');
        } else if (type === 'ash_raider') {
            px(ctx, 5, 3 + bob, 6, 4, '#7a3b3b');
            px(ctx, 4, 7 + bob, 8, 6, '#4d3236');
            px(ctx, 6, 4 + bob, 4, 2, '#1a1215');
            px(ctx, 8, 4 + bob, 1, 1, '#ff9d76');
            px(ctx, 5, 13, 2, 3, '#2b1d20');
            px(ctx, 9, 13, 2, 3, '#2b1d20');
            px(ctx, 12, 6 + bob, 2, 6, '#b8c0d4');
        } else if (type === 'elite_warden') {
            px(ctx, 3, 2 + bob, 10, 12, '#3d4559');
            px(ctx, 4, 4 + bob, 8, 9, '#55617d');
            px(ctx, 6, 7 + bob, 4, 3, '#f5b942');
            px(ctx, 1, 5 + bob, 2, 9, '#c78c28');
            px(ctx, 13, 4 + bob, 2, 10, '#c0c8db');
        } else if (type === 'solar_titan') {
            px(ctx, 3, 2 + bob, 10, 12, '#6e3222');
            px(ctx, 4, 3 + bob, 8, 10, '#a3482c');
            px(ctx, 6, 6 + bob, 4, 4, '#fff3b0');
            px(ctx, 5, 14, 2, 2, '#4a2016');
            px(ctx, 9, 14, 2, 2, '#4a2016');
        } else {
            // void_harbinger
            px(ctx, 3, 2 + bob, 10, 12, '#17112b');
            px(ctx, 5, 4 + bob, 6, 8, '#382466');
            px(ctx, 6, 6 + bob, 1, 2, '#ff4d8d');
            px(ctx, 9, 6 + bob, 1, 2, '#ff4d8d');
            px(ctx, 2, 7 + bob, 2, 6, '#6e4bc4');
            px(ctx, 12, 7 + bob, 2, 6, '#6e4bc4');
        }

        cache[key] = c;
        return c;
    }

    function getBossSprite(bossId, phase, frame) {
        const index = ['argos', 'solara', 'nyx', 'solaris_vessel'].indexOf(bossId);
        const art = index >= 0 && LD.Art.frame('actors', 4, 3, index, 2, 160, 160);
        if (art) return art;
        const key = `b_${bossId}_${phase}_${frame}`;
        if (cache[key]) return cache[key];

        const { c, ctx } = makeCanvas(128, 128);
        ctx.scale(4, 4); // 32x32 logical pixel grid
        const bob = frame % 2;

        if (bossId === 'argos') {
            const armor = phase === 3 ? '#594848' : '#586278';
            const trim = phase >= 2 ? '#f5b942' : '#8d99b5';
            // Legs
            px(ctx, 9, 23, 5, 8, '#373e4d');
            px(ctx, 18, 23, 5, 8, '#373e4d');
            // Torso
            px(ctx, 7, 10 + bob, 18, 14, armor);
            px(ctx, 9, 12 + bob, 14, 10, '#6c7791');
            // Shoulders
            px(ctx, 4, 9 + bob, 5, 6, trim);
            px(ctx, 23, 9 + bob, 5, 6, trim);
            // Chest Solar Core
            px(ctx, 13, 14 + bob, 6, 5, phase >= 2 ? '#ff6438' : '#f5b942');
            px(ctx, 14, 15 + bob, 4, 3, '#fff3b0');
            // Helmet
            px(ctx, 11, 4 + bob, 10, 7, armor);
            px(ctx, 13, 7 + bob, 6, 2, '#141724');
            px(ctx, 14, 7 + bob, 4, 1, phase === 3 ? '#ff4d6d' : '#f5b942');
            // Massive Sword & Shield
            px(ctx, 2, 12 + bob, 4, 13, '#444b5e');
            px(ctx, 26, 6 + bob, 3, 20, '#c8d2eb');
            px(ctx, 27, 8 + bob, 1, 16, trim);
        } else if (bossId === 'solara') {
            const wingColor = phase === 3 ? '#ff4d4d' : '#f5b942';
            const wingEdge = phase >= 2 ? '#fff3b0' : '#e86f38';
            const flap = frame % 2 === 0 ? -2 : 2;
            // Wings
            px(ctx, 2, 9 + flap, 10, 6, wingColor);
            px(ctx, 1, 10 + flap, 8, 3, wingEdge);
            px(ctx, 20, 9 + flap, 10, 6, wingColor);
            px(ctx, 23, 10 + flap, 8, 3, wingEdge);
            // Body & Tail
            px(ctx, 12, 10 + bob, 8, 12, '#d94352');
            px(ctx, 13, 12 + bob, 6, 8, '#f5b942');
            px(ctx, 14, 22 + bob, 4, 7, wingEdge);
            // Crowned Head
            px(ctx, 13, 5 + bob, 6, 6, '#ff9f43');
            px(ctx, 14, 3 + bob, 4, 2, '#fff3b0');
            px(ctx, 14, 7 + bob, 1, 1, '#fff');
            px(ctx, 17, 7 + bob, 1, 1, '#fff');
        } else if (bossId === 'nyx') {
            const cloak = phase >= 2 ? '#1a1033' : '#120d21';
            const glow = phase === 3 ? '#ff6495' : '#8b6bff';
            // Shadow cloak & tendrils
            px(ctx, 8, 7 + bob, 16, 22, cloak);
            px(ctx, 10, 9 + bob, 12, 16, '#261847');
            px(ctx, 6, 18 - bob, 3, 10, '#362163');
            px(ctx, 23, 18 - bob, 3, 10, '#362163');
            // Mask & Void Eyes
            px(ctx, 12, 5 + bob, 8, 7, '#d8dff2');
            px(ctx, 13, 8 + bob, 2, 2, glow);
            px(ctx, 17, 8 + bob, 2, 2, glow);
            // Orbiting shadow orb
            px(ctx, 4, 10 + bob * 2, 3, 3, glow);
            px(ctx, 25, 12 - bob * 2, 3, 3, glow);
        } else {
            // solaris_vessel (Final Core Sentinel)
            const gold = phase === 3 ? '#ff5c4d' : '#f5b942';
            px(ctx, 10, 6 + bob, 12, 18, '#362328');
            px(ctx, 11, 7 + bob, 10, 16, '#5c342b');
            px(ctx, 13, 11 + bob, 6, 6, '#fff3b0');
            px(ctx, 5, 8 - bob, 4, 12, gold);
            px(ctx, 23, 8 - bob, 4, 12, gold);
            px(ctx, 13, 2 + bob, 6, 3, '#fff3b0');
        }

        cache[key] = c;
        return c;
    }

    function getNpcSprite(spriteType) {
        if (cache[spriteType]) return cache[spriteType];
        if (spriteType === 'argos_npc') return getBossSprite('argos', 1, 0);
        if (spriteType === 'solara_npc') return getBossSprite('solara', 1, 0);
        if (spriteType === 'nyx_npc') return getBossSprite('nyx', 1, 0);
        const index = spriteType === 'npc_elder' ? 0 : spriteType === 'npc_scholar' ? 1 : 2;
        const art = LD.Art.frame('npcs', 3, 1, index, 0, 74, 74);
        if (art) return art;

        const { c, ctx } = makeCanvas(48, 64);
        ctx.scale(2, 2);
        const robe = spriteType === 'npc_elder' ? '#4f6b5a' : (spriteType === 'npc_scholar' ? '#7a5a3a' : '#3b4e6e');
        px(ctx, 8, 12, 8, 16, robe);
        px(ctx, 9, 5, 6, 7, '#d9b596');
        px(ctx, 8, 3, 8, 3, '#333a4f');
        px(ctx, 10, 8, 1, 1, '#111');
        px(ctx, 13, 8, 1, 1, '#111');
        px(ctx, 7, 28, 10, 2, 'rgba(0,0,0,0.35)');
        cache[spriteType] = c;
        return c;
    }

    function drawItemIcon(ctx, item, size = 32) {
        ctx.clearRect(0, 0, size, size);
        const index = ['sword', 'greatsword', 'axe', 'dagger', 'spear', 'bow', 'staff'].indexOf(item.weaponCat);
        const icon = item.slot === 'weapon' && index >= 0 ? index :
            ['healing_potion', 'greater_potion'].includes(item.id) ? 7 : item.id === 'solar_vial' ? 8 : -1;
        const art = icon >= 0 && LD.Art.frame('hud', 4, 4, icon % 4, Math.floor(icon / 4), size, size);
        if (art) {
            ctx.drawImage(art, 0, 0, size, size);
            return;
        }
        ctx.imageSmoothingEnabled = false;
        const rarity = (LD.RARITIES[item.rarity] || LD.RARITIES.common).color;
        ctx.fillStyle = 'rgba(20, 24, 38, 0.9)';
        ctx.fillRect(0, 0, size, size);
        ctx.strokeStyle = rarity;
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, size - 2, size - 2);

        const u = size / 16;
        if (item.slot === 'weapon') {
            ctx.fillStyle = rarity;
            if (item.weaponCat === 'bow') {
                ctx.fillRect(4*u, 3*u, 2*u, 10*u);
                ctx.fillRect(6*u, 2*u, 3*u, 2*u);
                ctx.fillRect(6*u, 12*u, 3*u, 2*u);
                ctx.fillStyle = '#ddd';
                ctx.fillRect(9*u, 3*u, 1*u, 10*u);
            } else if (item.weaponCat === 'staff') {
                ctx.fillStyle = '#8b6a48';
                ctx.fillRect(7*u, 5*u, 2*u, 9*u);
                ctx.fillStyle = rarity;
                ctx.fillRect(6*u, 2*u, 4*u, 4*u);
            } else if (item.weaponCat === 'axe') {
                ctx.fillStyle = '#8b6a48';
                ctx.fillRect(7*u, 4*u, 2*u, 10*u);
                ctx.fillStyle = rarity;
                ctx.fillRect(9*u, 4*u, 4*u, 5*u);
            } else {
                // sword / greatsword / dagger / spear
                ctx.fillRect(7*u, 2*u, 2*u, 9*u);
                ctx.fillStyle = '#f5b942';
                ctx.fillRect(5*u, 10*u, 6*u, 2*u);
                ctx.fillStyle = '#6c4f3d';
                ctx.fillRect(7*u, 12*u, 2*u, 2*u);
            }
        } else if (item.type === 'consumable') {
            ctx.fillStyle = item.id === 'solar_vial' ? '#f5b942' : '#e95b68';
            ctx.fillRect(5*u, 6*u, 6*u, 7*u);
            ctx.fillStyle = '#d5e2f2';
            ctx.fillRect(6*u, 3*u, 4*u, 3*u);
        } else if (item.type === 'material' || item.type === 'quest' || item.type === 'document') {
            ctx.fillStyle = rarity;
            ctx.fillRect(5*u, 4*u, 6*u, 8*u);
            ctx.fillStyle = '#fff';
            ctx.fillRect(7*u, 6*u, 2*u, 4*u);
        } else {
            // Armor / accessory
            ctx.fillStyle = rarity;
            ctx.fillRect(4*u, 4*u, 8*u, 8*u);
            ctx.fillStyle = '#20263a';
            ctx.fillRect(6*u, 6*u, 4*u, 4*u);
        }
    }

    return { getPlayerSprite, getEnemySprite, getBossSprite, getNpcSprite, drawItemIcon };
})();
