window.LD = window.LD || {};

/* Animated pixel atlases with lightweight animated fallbacks while loading. */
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
        ctx.scale(2, 2);

        const bob = (pose === 'idle' && step === 1) ? 1 : 0;
        const legSpread = (pose === 'walk' || pose === 'run') ? (step % 2 === 0 ? 3 : -2) : (pose === 'jump' ? 2 : 0);
        const lean = pose === 'dodge' ? 3 : (pose === 'run' ? 1 : 0);
        const hurtTint = pose === 'hurt' ? '#ff7eb6' : null;

        px(ctx, 6, 30, 12, 2, 'rgba(0,0,0,0.4)');

        // Vibrant scarf / cloak (Undertale-style bright silhouette)
        const cloakColor = hurtTint || '#f43f5e';
        const cloakDark = '#9f1239';
        px(ctx, 4 - lean, 12 + bob, 4, 11, cloakDark);
        px(ctx, 7, 10 + bob, 10, 4, cloakColor);

        // Legs & boots
        px(ctx, 8 + legSpread * 0.5, 22, 3, 8, '#334155');
        px(ctx, 13 - legSpread * 0.5, 22, 3, 8, '#1e293b');
        px(ctx, 8 + legSpread * 0.5, 28, 4, 3, '#92400e');
        px(ctx, 13 - legSpread * 0.5, 28, 4, 3, '#78350f');

        // Tunic + glowing Solar Resonator core
        px(ctx, 8 + lean, 12 + bob, 8, 10, hurtTint || '#2563eb');
        px(ctx, 9 + lean, 13 + bob, 6, 8, '#38bdf8');
        px(ctx, 11 + lean, 15 + bob, 2, 3, '#facc15');
        px(ctx, 11 + lean, 16 + bob, 2, 1, '#fef08a');

        // Hood & expressive glowing eyes
        px(ctx, 8 + lean, 4 + bob, 8, 8, hurtTint || '#1e293b');
        px(ctx, 9 + lean, 3 + bob, 6, 2, '#475569');
        px(ctx, 10 + lean, 6 + bob, 5, 4, '#090d16');
        px(ctx, 12 + lean, 7 + bob, 1, 2, '#facc15');
        px(ctx, 14 + lean, 7 + bob, 1, 2, '#facc15');

        if (pose === 'attack_light' || pose === 'attack_heavy' || pose === 'attack_air') {
            px(ctx, 15 + lean, 13 + bob, 6, 3, '#38bdf8');
            px(ctx, 18 + lean, 10 + bob, 2, 6, '#facc15');
        } else if (pose === 'block') {
            px(ctx, 15, 11, 3, 10, '#facc15');
            px(ctx, 16, 12, 2, 8, '#fef08a');
        } else if (pose === 'resonator' || pose === 'heal') {
            px(ctx, 15, 10 + bob, 4, 3, '#facc15');
            px(ctx, 17, 7 + bob, 4, 4, pose === 'heal' ? '#4ade80' : '#fef08a');
        } else if (pose === 'death') {
            ctx.clearRect(0, 0, 24, 32);
            px(ctx, 3, 25, 18, 5, '#38bdf8');
            px(ctx, 2, 24, 6, 6, '#1e293b');
            px(ctx, 9, 26, 4, 2, '#f43f5e');
        } else {
            px(ctx, 6 + lean, 14 + bob, 2, 7, '#2563eb');
            px(ctx, 16 + lean, 14 + bob, 2, 7, '#38bdf8');
        }
        return c;
    }

    function getPlayerSprite(pose, step) {
        if (pose === 'hurt' || pose === 'death') {
            const status = LD.Art.frame('status', 4, 2, Math.min(3, step), pose === 'death' ? 1 : 0, 64, 64);
            if (status) return status;
        }
        const row = { idle: 0, walk: 1, run: 1, attack_light: 2, attack_air: 2, attack_heavy: 3,
            jump: 4, fall: 4, dodge: 5, block: 6, hurt: 6, death: 6, resonator: 7, heal: 7 }[pose] ?? 0;
        const column = pose === 'heal' ? 2 + step % 2 : pose === 'resonator' ? step % 2
            : pose === 'jump' ? step % 2 : pose === 'fall' ? 2 + step % 2 : step % 4;
        const art = LD.Art.frame('hero', 4, 8, column, row, 64, 64);
        if (art) return art;
        const key = `p_${pose}_${step}`;
        if (!cache[key]) cache[key] = createPlayerFrame(pose, step);
        return cache[key];
    }

    function getEnemySprite(type, frame) {
        const sheets = ['corrupted_wolf', 'ancient_sentinel', 'solar_wisp', 'shadow_lurker',
            'ash_raider', 'elite_warden', 'solar_titan', 'void_harbinger'];
        const cat = LD.ENEMY_CATALOGUE?.[type];
        const effectiveType = sheets.includes(type) || type === 'pip_slime' || type === 'stray_drone'
            ? type : (cat?.baseSprite || 'corrupted_wolf');
        const index = sheets.indexOf(effectiveType);
        const sizeOut = ['elite_warden', 'solar_titan', 'void_harbinger'].includes(effectiveType) || (cat && cat.w >= 46) ? 72 : 56;
        const companion = effectiveType === 'pip_slime' ? 3 : effectiveType === 'stray_drone' ? 4 : -1;
        const art = companion >= 0 ? LD.Art.frame('npcs', 4, 5, frame % 4, companion, 48, 48)
            : index >= 0 ? LD.Art.frame('actors', 4, 8, frame % 4, index, sizeOut, sizeOut) : null;
        if (art && effectiveType === type) return art;
        frame %= 4;
        const key = `e_${type}_${frame}`;
        if (cache[key]) return cache[key];
        if (art) {
            const { c, ctx } = makeCanvas(art.width, art.height);
            ctx.drawImage(art, 0, 0);
            if (cat?.tint) {
                ctx.globalCompositeOperation = 'source-atop';
                ctx.globalAlpha = 0.28;
                ctx.fillStyle = cat.tint;
                ctx.fillRect(0, 0, art.width, art.height);
                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1;
            }
            cache[key] = c;
            return c;
        }

        let size = 44;
        if (type === 'elite_warden' || type === 'solar_titan' || type === 'void_harbinger') size = 56;
        const { c, ctx } = makeCanvas(size, size);
        const s = size / 16;
        ctx.scale(s, s);
        const bob = frame % 2;

        if (type === 'pip_slime') {
            // Expressive Undertale-style bouncy moss slime with tiny visor
            px(ctx, 3, 7 + bob, 10, 7 - bob, '#22c55e');
            px(ctx, 4, 5 + bob, 8, 3, '#4ade80');
            px(ctx, 5, 4 + bob, 6, 2, '#86efac');
            // Cute eyes & blush
            px(ctx, 5, 8 + bob, 2, 2, '#0f172a');
            px(ctx, 9, 8 + bob, 2, 2, '#0f172a');
            px(ctx, 4, 10 + bob, 1, 1, '#fb7185');
            px(ctx, 11, 10 + bob, 1, 1, '#fb7185');
            // Tiny leaf sprout
            px(ctx, 7, 2 + bob, 2, 2, '#86efac');
        } else if (type === 'stray_drone') {
            // Cute brass & cyan hovering scout robot
            px(ctx, 4, 4 + bob, 8, 7, '#d97706');
            px(ctx, 5, 5 + bob, 6, 5, '#fbbf24');
            px(ctx, 6, 6 + bob, 4, 3, '#0f172a');
            px(ctx, 7, 7 + bob, 2, 1, '#38bdf8');
            // Antenna & thrusters
            px(ctx, 7, 2 + bob, 2, 2, '#38bdf8');
            px(ctx, 5, 11 + bob, 2, 2, '#38bdf8');
            px(ctx, 9, 11 + bob, 2, 2, '#38bdf8');
        } else if (type === 'corrupted_wolf') {
            px(ctx, 3, 8 + bob, 9, 5, '#881337');
            px(ctx, 10, 5 + bob, 5, 5, '#be123c');
            px(ctx, 11, 3 + bob, 1, 2, '#f43f5e');
            px(ctx, 13, 6 + bob, 1, 1, '#fef08a');
            px(ctx, 4, 13, 2, 3, '#4c0519');
            px(ctx, 9, 13, 2, 3, '#4c0519');
            px(ctx, 1, 7 + bob, 3, 2, '#fb7185');
        } else if (type === 'ancient_sentinel') {
            px(ctx, 4, 3 + bob, 8, 11, '#475569');
            px(ctx, 5, 4 + bob, 6, 9, '#64748b');
            px(ctx, 7, 7 + bob, 2, 2, '#facc15');
            px(ctx, 6, 1, 4, 3, '#334155');
            px(ctx, 7, 2, 2, 1, '#38bdf8');
            px(ctx, 12, 5 + bob, 2, 8, '#cbd5e1');
        } else if (type === 'solar_wisp') {
            px(ctx, 5, 4 + bob, 6, 6, '#facc15');
            px(ctx, 6, 5 + bob, 4, 4, '#fef08a');
            px(ctx, 4, 6 + bob, 1, 3, '#f97316');
            px(ctx, 11, 6 + bob, 1, 3, '#f97316');
            px(ctx, 6, 10 + bob, 4, 2, '#f97316');
        } else if (type === 'shadow_lurker') {
            px(ctx, 4, 3 + bob, 8, 12, '#312e81');
            px(ctx, 5, 5 + bob, 6, 9, '#4c1d95');
            px(ctx, 6, 6 + bob, 1, 2, '#e879f9');
            px(ctx, 9, 6 + bob, 1, 2, '#e879f9');
            px(ctx, 3, 12, 2, 3, '#1e1b4b');
            px(ctx, 11, 12, 2, 3, '#1e1b4b');
        } else if (type === 'ash_raider') {
            px(ctx, 5, 3 + bob, 6, 4, '#b91c1c');
            px(ctx, 4, 7 + bob, 8, 6, '#7f1d1d');
            px(ctx, 6, 4 + bob, 4, 2, '#18181b');
            px(ctx, 8, 4 + bob, 1, 1, '#fbbf24');
            px(ctx, 5, 13, 2, 3, '#27272a');
            px(ctx, 9, 13, 2, 3, '#27272a');
            px(ctx, 12, 6 + bob, 2, 6, '#e2e8f0');
        } else if (type === 'elite_warden') {
            px(ctx, 3, 2 + bob, 10, 12, '#334155');
            px(ctx, 4, 4 + bob, 8, 9, '#475569');
            px(ctx, 6, 7 + bob, 4, 3, '#facc15');
            px(ctx, 1, 5 + bob, 2, 9, '#eab308');
            px(ctx, 13, 4 + bob, 2, 10, '#e2e8f0');
        } else if (type === 'solar_titan') {
            px(ctx, 3, 2 + bob, 10, 12, '#9a3412');
            px(ctx, 4, 3 + bob, 8, 10, '#ea580c');
            px(ctx, 6, 6 + bob, 4, 4, '#fef08a');
            px(ctx, 5, 14, 2, 2, '#431407');
            px(ctx, 9, 14, 2, 2, '#431407');
        } else {
            px(ctx, 3, 2 + bob, 10, 12, '#1e1b4b');
            px(ctx, 5, 4 + bob, 6, 8, '#6d28d9');
            px(ctx, 6, 6 + bob, 1, 2, '#f472b6');
            px(ctx, 9, 6 + bob, 1, 2, '#f472b6');
            px(ctx, 2, 7 + bob, 2, 6, '#a855f7');
            px(ctx, 12, 7 + bob, 2, 6, '#a855f7');
        }

        cache[key] = c;
        return c;
    }

    function getBossSprite(bossId, phase, frame) {
        const sheets = ['argos', 'solara', 'nyx', 'solaris_vessel'];
        const cfg = LD.BOSS_CATALOGUE?.[bossId];
        const effectiveId = sheets.includes(bossId) ? bossId : (cfg?.baseSprite || 'argos');
        const index = sheets.indexOf(effectiveId);
        const targetSize = cfg?.isMini ? 112 : 144;
        const art = index >= 0 && LD.Art.frame('bosses', 4, 4, frame % 4, index, targetSize, targetSize);
        if (art && effectiveId === bossId) return art;
        frame %= 4;
        const key = `b_${bossId}_${phase}_${frame}`;
        if (cache[key]) return cache[key];
        if (art) {
            const { c, ctx } = makeCanvas(targetSize, targetSize);
            ctx.drawImage(art, 0, 0);
            if (cfg?.tint) {
                ctx.globalCompositeOperation = 'source-atop';
                ctx.globalAlpha = 0.34;
                ctx.fillStyle = cfg.tint;
                ctx.fillRect(0, 0, targetSize, targetSize);
                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1;
            }
            cache[key] = c;
            return c;
        }

        const { c, ctx } = makeCanvas(128, 128);
        ctx.scale(4, 4);
        const bob = frame % 2;

        if (bossId === 'argos') {
            const armor = phase === 3 ? '#7f1d1d' : '#475569';
            const trim = phase >= 2 ? '#facc15' : '#38bdf8';
            px(ctx, 9, 23, 5, 8, '#334155');
            px(ctx, 18, 23, 5, 8, '#334155');
            px(ctx, 7, 10 + bob, 18, 14, armor);
            px(ctx, 9, 12 + bob, 14, 10, '#64748b');
            px(ctx, 4, 9 + bob, 5, 6, trim);
            px(ctx, 23, 9 + bob, 5, 6, trim);
            px(ctx, 13, 14 + bob, 6, 5, phase >= 2 ? '#fb7185' : '#facc15');
            px(ctx, 14, 15 + bob, 4, 3, '#fef08a');
            px(ctx, 11, 4 + bob, 10, 7, armor);
            px(ctx, 13, 7 + bob, 6, 2, '#0f172a');
            px(ctx, 14, 7 + bob, 4, 1, phase === 3 ? '#f43f5e' : '#facc15');
            px(ctx, 2, 12 + bob, 4, 13, '#334155');
            px(ctx, 26, 6 + bob, 3, 20, '#e2e8f0');
            px(ctx, 27, 8 + bob, 1, 16, trim);
        } else if (bossId === 'solara') {
            const wingColor = phase === 3 ? '#f43f5e' : '#facc15';
            const wingEdge = phase >= 2 ? '#fef08a' : '#f97316';
            const flap = frame % 2 === 0 ? -2 : 2;
            px(ctx, 2, 9 + flap, 10, 6, wingColor);
            px(ctx, 1, 10 + flap, 8, 3, wingEdge);
            px(ctx, 20, 9 + flap, 10, 6, wingColor);
            px(ctx, 23, 10 + flap, 8, 3, wingEdge);
            px(ctx, 12, 10 + bob, 8, 12, '#e11d48');
            px(ctx, 13, 12 + bob, 6, 8, '#facc15');
            px(ctx, 14, 22 + bob, 4, 7, wingEdge);
            px(ctx, 13, 5 + bob, 6, 6, '#fb923c');
            px(ctx, 14, 3 + bob, 4, 2, '#fef08a');
            px(ctx, 14, 7 + bob, 1, 1, '#fff');
            px(ctx, 17, 7 + bob, 1, 1, '#fff');
        } else if (bossId === 'nyx') {
            const cloak = phase >= 2 ? '#312e81' : '#1e1b4b';
            const glow = phase === 3 ? '#f472b6' : '#a78bfa';
            px(ctx, 8, 7 + bob, 16, 22, cloak);
            px(ctx, 10, 9 + bob, 12, 16, '#4c1d95');
            px(ctx, 6, 18 - bob, 3, 10, '#6d28d9');
            px(ctx, 23, 18 - bob, 3, 10, '#6d28d9');
            px(ctx, 12, 5 + bob, 8, 7, '#e2e8f0');
            px(ctx, 13, 8 + bob, 2, 2, glow);
            px(ctx, 17, 8 + bob, 2, 2, glow);
            px(ctx, 4, 10 + bob * 2, 3, 3, glow);
            px(ctx, 25, 12 - bob * 2, 3, 3, glow);
        } else {
            const gold = phase === 3 ? '#f43f5e' : '#facc15';
            px(ctx, 10, 6 + bob, 12, 18, '#451a03');
            px(ctx, 11, 7 + bob, 10, 16, '#92400e');
            px(ctx, 13, 11 + bob, 6, 6, '#fef08a');
            px(ctx, 5, 8 - bob, 4, 12, gold);
            px(ctx, 23, 8 - bob, 4, 12, gold);
            px(ctx, 13, 2 + bob, 6, 3, '#fef08a');
        }

        cache[key] = c;
        return c;
    }

    function getNpcSprite(spriteType, frame = 0) {
        frame = Math.floor(frame) % 4;
        if (spriteType === 'pip_npc') return getEnemySprite('pip_slime', frame);
        if (spriteType === 'bzz7_npc') return getEnemySprite('stray_drone', frame);
        const boss = { argos_npc: 'argos', solara_npc: 'solara', nyx_npc: 'nyx' }[spriteType];
        if (boss) return getBossSprite(boss, 1, frame);
        const row = spriteType === 'npc_elder' ? 0 : spriteType === 'npc_scholar' ? 1 : 2;
        const art = LD.Art.frame('npcs', 4, 5, frame, row, 64, 64);
        if (art) return art;
        // Animated fallback also uses frame-specific poses, never a cached still.
        const key = 'npc_' + spriteType + '_' + frame;
        if (!cache[key]) {
            const { c, ctx } = makeCanvas(48, 64);
            ctx.translate(0, 10);
            const bob = frame % 2;
            px(ctx, 16, 24 + bob, 16, 30 - bob, ['#16a34a', '#d97706', '#2563eb'][row]);
            px(ctx, 18, 10 + bob, 12, 14, '#fed7aa');
            px(ctx, 16, 6 + bob, 16, 6, '#334155');
            px(ctx, 20, 16 + bob, 2, 2, '#0f172a');
            px(ctx, 26, 16 + bob, 2, 2, '#0f172a');
            cache[key] = c;
        }
        return cache[key];
    }

    function drawItemIcon(ctx, item, size = 32) {
        ctx.clearRect(0, 0, size, size);
        {
            const index = ['sword', 'greatsword', 'axe', 'dagger', 'spear', 'bow', 'staff'].indexOf(item.weaponCat);
            const icon = item.slot === 'weapon' && index >= 0 ? index :
                ['healing_potion', 'greater_potion'].includes(item.id) ? 7 : item.id === 'solar_vial' ? 8 : -1;
            const art = icon >= 0 && LD.Art.frame('hud', 4, 4, icon % 4, Math.floor(icon / 4), size, size);
            if (art) {
                ctx.drawImage(art, 0, 0, size, size);
                return;
            }
        }
        ctx.imageSmoothingEnabled = false;
        const rarity = (LD.RARITIES[item.rarity] || LD.RARITIES.common).color;
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 0, size, size);
        ctx.strokeStyle = rarity;
        ctx.lineWidth = Math.max(2, size / 16);
        ctx.strokeRect(1, 1, size - 2, size - 2);

        const u = size / 16;
        if (item.slot === 'weapon') {
            ctx.fillStyle = rarity;
            if (item.weaponCat === 'bow') {
                ctx.fillRect(4*u, 3*u, 2*u, 10*u);
                ctx.fillRect(6*u, 2*u, 3*u, 2*u);
                ctx.fillRect(6*u, 12*u, 3*u, 2*u);
                ctx.fillStyle = '#e2e8f0';
                ctx.fillRect(9*u, 3*u, 1*u, 10*u);
            } else if (item.weaponCat === 'staff') {
                ctx.fillStyle = '#92400e';
                ctx.fillRect(7*u, 5*u, 2*u, 9*u);
                ctx.fillStyle = rarity;
                ctx.fillRect(6*u, 2*u, 4*u, 4*u);
            } else if (item.weaponCat === 'axe') {
                ctx.fillStyle = '#92400e';
                ctx.fillRect(7*u, 4*u, 2*u, 10*u);
                ctx.fillStyle = rarity;
                ctx.fillRect(9*u, 4*u, 4*u, 5*u);
            } else {
                ctx.fillRect(7*u, 2*u, 2*u, 9*u);
                ctx.fillStyle = '#facc15';
                ctx.fillRect(5*u, 10*u, 6*u, 2*u);
                ctx.fillStyle = '#78350f';
                ctx.fillRect(7*u, 12*u, 2*u, 2*u);
            }
        } else if (item.type === 'artifact') {
            ctx.fillStyle = rarity;
            ctx.fillRect(5*u, 3*u, 6*u, 10*u);
            ctx.fillRect(3*u, 5*u, 10*u, 6*u);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(6*u, 6*u, 4*u, 4*u);
        } else if (item.type === 'lootbox') {
            ctx.fillStyle = '#92400e';
            ctx.fillRect(3*u, 4*u, 10*u, 8*u);
            ctx.fillStyle = rarity;
            ctx.fillRect(3*u, 4*u, 10*u, 2*u);
            ctx.fillRect(7*u, 6*u, 2*u, 3*u);
        } else if (item.type === 'consumable') {
            ctx.fillStyle = item.id === 'solar_vial' ? '#facc15' : '#f43f5e';
            ctx.fillRect(5*u, 6*u, 6*u, 7*u);
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(6*u, 3*u, 4*u, 3*u);
        } else if (item.type === 'material' || item.type === 'quest' || item.type === 'document') {
            ctx.fillStyle = rarity;
            ctx.fillRect(5*u, 4*u, 6*u, 8*u);
            ctx.fillStyle = '#fff';
            ctx.fillRect(7*u, 6*u, 2*u, 4*u);
        } else {
            ctx.fillStyle = rarity;
            ctx.fillRect(4*u, 4*u, 8*u, 8*u);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(6*u, 6*u, 4*u, 4*u);
        }
    }

    return { getPlayerSprite, getEnemySprite, getBossSprite, getNpcSprite, drawItemIcon };
})();
