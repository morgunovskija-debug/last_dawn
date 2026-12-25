window.LD = window.LD || {};

LD.Engine = (() => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const mainMenu = document.getElementById('mainMenu');

    const state = {
        mode: 'menu', // menu | playing | paused | dialogue | modal | ending
        lastTime: 0,
        hitstop: 0,
        shakeTime: 0,
        shakeMag: 0,
        camera: { x: 0, y: 0, w: 1280, h: 720 },
        particles: [],
        floatingTexts: [],
        projectiles: [],
        keys: {},
        justPressed: {},
        justReleased: {}
    };

    const defaultBindings = {
        left: 'KeyA',
        right: 'KeyD',
        up: 'KeyW',
        down: 'KeyS',
        jump: 'Space',
        dodge: 'ShiftLeft',
        crystalDash: 'KeyX',
        light: 'KeyJ',
        heavy: 'KeyK',
        special: 'KeyL',
        resonator: 'KeyQ',
        artifact: 'KeyG',
        cycleArtifact: 'KeyU',
        interact: 'KeyE',
        talk: 'KeyT',
        block: 'KeyF',
        pip: 'KeyV',
        bzz7: 'KeyB',
        heal: 'KeyH',
        switchWeapon: 'KeyR',
        inventory: 'KeyI',
        character: 'KeyC',
        map: 'KeyM',
        quests: 'Tab',
        bestiary: 'KeyN',
        companions: 'KeyO',
        pause: 'Escape'
    };

    let bindings = { ...defaultBindings };

    const BLOCK_SCROLL_CODES = new Set([
        'Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
    ]);

    function setupEvents() {
        window.addEventListener('keydown', (e) => {
            // Leave Tab, Space, Enter and slider keys to the native menu controls.
            if (!mainMenu.classList.contains('hidden')) {
                if (state.mode === 'modal' && e.code === bindings.pause) LD.UI.closeModal();
                return;
            }
            if (BLOCK_SCROLL_CODES.has(e.code)) e.preventDefault();
            if (state.keys[e.code] || e.repeat) return;
            state.justPressed[e.code] = true;
            state.keys[e.code] = true;
            LD.Audio.ensureContext();
            handleGlobalShortcuts(e.code);
        }, { passive: false });

        window.addEventListener('keyup', (e) => {
            state.keys[e.code] = false;
            state.justReleased[e.code] = true;
        });

        window.addEventListener('blur', () => {
            clearInput();
            if (state.mode === 'playing') {
                LD.UI.openPause();
            }
        });

        window.addEventListener('resize', resize);
        resize();
    }

    function clearInput() {
        state.keys = {};
        state.justPressed = {};
        state.justReleased = {};
    }

    function resize() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        // Match the display aspect ratio so the scene and actors aren't squeezed in portrait.
        const targetH = 720;
        const targetW = Math.max(1, Math.round(targetH * (w / Math.max(1, h))));
        canvas.width = targetW;
        canvas.height = targetH;
        state.camera.w = targetW;
        state.camera.h = targetH;
        ctx.imageSmoothingEnabled = false;
    }

    function handleGlobalShortcuts(code) {
        if (LD.Player.dead) return;
        if (state.mode === 'menu' || state.mode === 'ending') return;

        if (code === bindings.pause) {
            if (state.mode === 'modal' || state.mode === 'paused') {
                LD.UI.closeModal();
            } else if (state.mode === 'playing') {
                LD.UI.openPause();
            }
            return;
        }

        if (state.mode === 'dialogue') return;

        if (code === bindings.inventory) LD.UI.togglePanel('inventory');
        else if (code === bindings.character) LD.UI.togglePanel('character');
        else if (code === bindings.map) LD.UI.togglePanel('map');
        else if (code === bindings.quests) LD.UI.togglePanel('quests');
        else if (code === bindings.bestiary) LD.UI.togglePanel('bestiary');
        else if (code === bindings.companions) LD.UI.togglePanel('companions');
        else if (state.mode === 'playing') {
            if (code.startsWith('Digit')) {
                const n = parseInt(code.replace('Digit', ''), 10);
                if (n >= 1 && n <= 6) LD.Player.selectAbility(n - 1);
            }
        }
    }

    function isDown(action) {
        const code = bindings[action];
        if (action === 'dodge') return !!(state.keys[code] || state.keys['ShiftRight']);
        if (action === 'left') return !!(state.keys[code] || state.keys['ArrowLeft']);
        if (action === 'right') return !!(state.keys[code] || state.keys['ArrowRight']);
        if (action === 'up') return !!(state.keys[code] || state.keys['ArrowUp']);
        if (action === 'down') return !!(state.keys[code] || state.keys['ArrowDown']);
        return !!state.keys[code];
    }

    function wasPressed(action) {
        const code = bindings[action];
        if (action === 'dodge') return !!(state.justPressed[code] || state.justPressed['ShiftRight']);
        if (action === 'jump') return !!(state.justPressed[code] || state.justPressed['ArrowUp']);
        if (action === 'up') return !!(state.justPressed[code] || state.justPressed['ArrowUp']);
        if (action === 'down') return !!(state.justPressed[code] || state.justPressed['ArrowDown']);
        return !!state.justPressed[code];
    }

    function wasReleased(action) {
        const code = bindings[action];
        if (action === 'jump') return !!(state.justReleased[code] || state.justReleased['ArrowUp']);
        return !!state.justReleased[code];
    }

    function addShake(mag, time = 0.16) {
        state.shakeMag = Math.max(state.shakeMag, mag);
        state.shakeTime = Math.max(state.shakeTime, time);
    }

    function spawnParticle(x, y, vx, vy, color, size = 4, life = 0.45, gravity = 200) {
        if (state.particles.length > 260) state.particles.shift();
        state.particles.push({ x, y, vx, vy, color, size, life, maxLife: life, gravity });
    }

    function spawnBurst(x, y, color, count = 10, speed = 150) {
        for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const sp = speed * (0.4 + Math.random() * 0.8);
            spawnParticle(x, y, Math.cos(ang) * sp, Math.sin(ang) * sp - 40, color, 3 + Math.random() * 3, 0.35 + Math.random() * 0.3);
        }
    }

    function spawnText(x, y, text, color = '#fff', size = 15) {
        if (state.floatingTexts.length > 60) state.floatingTexts.shift();
        state.floatingTexts.push({ x, y, vy: -52, text, color, size, life: 0.9, maxLife: 0.9 });
    }

    function spawnProjectile(proj) {
        state.projectiles.push(proj);
    }

    function updateParticlesAndProjectiles(dt) {
        for (let i = state.particles.length - 1; i >= 0; i--) {
            const p = state.particles[i];
            p.life -= dt;
            if (p.life <= 0) {
                state.particles.splice(i, 1);
                continue;
            }
            p.vy += p.gravity * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
        }

        for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
            const t = state.floatingTexts[i];
            t.life -= dt;
            t.y += t.vy * dt;
            t.vy *= 0.96;
            if (t.life <= 0) state.floatingTexts.splice(i, 1);
        }

        const region = LD.World.region;
        const slowFactor = (LD.World.state.timeSlowTimer || 0) > 0 ? 0.35 : 1;
        for (let i = state.projectiles.length - 1; i >= 0; i--) {
            const pr = state.projectiles[i];
            const pdt = pr.team === 'player' ? dt : dt * slowFactor;
            pr.life -= pdt;
            pr.x += pr.vx * pdt;
            pr.y += pr.vy * pdt;
            if (pr.gravity) pr.vy += pr.gravity * pdt;

            if (pr.life <= 0 || pr.x < 0 || (region && pr.x > region.width) || (region && pr.y > (region.height || region.groundY + 120))) {
                state.projectiles.splice(i, 1);
                continue;
            }

            if (pr.team === 'player') {
                let hit = false;
                if (pr.pierce && region && region.mechanisms) {
                    for (const m of region.mechanisms) {
                        const position = LD.World.getObjectBounds(m, 'mechanism');
                        if (!pr.activatedTargets?.has(m.id) && Math.hypot(pr.x - position.x, pr.y - position.y) < 34) {
                            (pr.activatedTargets ||= new Set()).add(m.id);
                            LD.World.activateMechanism(m);
                        }
                    }
                }
                for (const en of LD.Enemies.list) {
                    if (en.dead || en.spared) continue;
                    if (pr.hitTargets?.has(en)) continue;
                    if (rectOverlap(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, en.x, en.y, en.w, en.h)) {
                        LD.Combat.damageEnemy(en, pr.dmg, pr.vx >= 0 ? 1 : -1, pr.isCrit, pr.burn, 150, pr.damageKind || 'pierce');
                        (pr.hitTargets ||= new Set()).add(en);
                        if (!pr.pierce) hit = true;
                        break;
                    }
                }
                if (!hit && LD.Bosses.active && !LD.Bosses.active.dead) {
                    const b = LD.Bosses.active;
                    if (!pr.hitTargets?.has(b) && rectOverlap(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, b.x, b.y, b.w, b.h)) {
                        LD.Bosses.damage(pr.dmg, pr.isCrit);
                        (pr.hitTargets ||= new Set()).add(b);
                        if (!pr.pierce) hit = true;
                    }
                }
                if (hit) state.projectiles.splice(i, 1);
            } else {
                const p = LD.Player;
                if (p.shadowPhaseTimer > 0) continue;
                if (p.absorbTimer > 0 && rectOverlap(pr.x - pr.r - 18, pr.y - pr.r - 18, pr.r * 2 + 36, pr.r * 2 + 36, p.x, p.y, p.w, p.h)) {
                    p.gainSolar(18);
                    p.heal(8);
                    spawnText(p.x + 16, p.y - 10, 'ABSORBED!', '#f5b942', 14);
                    LD.Audio.playSFX('solar');
                    state.projectiles.splice(i, 1);
                    continue;
                }
                if (!p.dead && rectOverlap(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, p.x, p.y, p.w, p.h)) {
                    const eqFx = LD.Inventory.getEquipmentBonuses().uniqueEffects;
                    if (p.blocking && p.parryWindow > 0 && (eqFx.has('block_reflect') || eqFx.has('crystal_platform'))) {
                        pr.team = 'player';
                        pr.vx = -pr.vx * 1.4;
                        pr.vy = -pr.vy;
                        pr.dmg = Math.round(pr.dmg * 1.5);
                        pr.color = '#7dd3fc';
                        LD.Audio.playSFX('parry');
                        spawnText(p.x + 16, p.y - 12, 'REFLECT!', '#7dd3fc', 15);
                        continue;
                    }
                    p.takeDamage(pr.dmg, pr.vx >= 0 ? 1 : -1);
                    state.projectiles.splice(i, 1);
                }
            }
        }
    }

    function rectOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
        return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
    }

    function updateCamera(dt) {
        const reg = LD.World.region;
        if (!reg) return;
        const p = LD.Player;
        let targetX = p.x + p.w / 2 - state.camera.w / 2 + p.facing * 60;
        let targetY = p.y + p.h / 2 - state.camera.h * 0.62;

        if (LD.Bosses.active && !LD.Bosses.active.dead && reg.bossTrigger) {
            const minC = Math.max(0, reg.bossTrigger.arenaMinX - 80);
            const maxC = Math.max(minC, reg.bossTrigger.arenaMaxX - state.camera.w + 80);
            targetX = Math.max(minC, Math.min(maxC, targetX));
        } else {
            targetX = Math.max(0, Math.min(reg.width - state.camera.w, targetX));
        }
        targetY = Math.max(0, Math.min(reg.height - state.camera.h, targetY));

        const lerp = Math.min(1, dt * 8);
        state.camera.x += (targetX - state.camera.x) * lerp;
        state.camera.y += (targetY - state.camera.y) * lerp;

        if (state.shakeTime > 0) {
            state.shakeTime -= dt;
            if (state.shakeTime <= 0) state.shakeMag = 0;
        }
    }

    function loop(ts) {
        if (!state.lastTime) state.lastTime = ts;
        const rawDt = (ts - state.lastTime) / 1000;
        state.lastTime = ts;
        const dt = Math.min(0.05, Math.max(0.001, rawDt));

        if (state.mode === 'playing') {
            if (state.hitstop > 0) {
                state.hitstop -= dt;
            } else {
                LD.Player.update(dt);
                if (LD.Artifacts) LD.Artifacts.update(dt);
                if (state.mode === 'playing') {
                    const worldDt = (LD.World.state.timeSlowTimer || 0) > 0 ? dt * 0.35 : dt;
                    LD.Enemies.update(worldDt);
                    LD.Bosses.update(worldDt);
                    LD.World.update(dt, worldDt);
                    updateParticlesAndProjectiles(dt);
                    updateCamera(dt);
                    LD.UI.updateHUD();
                }
            }
        }

        render();
        state.justPressed = {};
        state.justReleased = {};
        requestAnimationFrame(loop);
    }

    function render() {
        if (!mainMenu.classList.contains('hidden')) return;
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        const sx = state.shakeTime > 0 ? (Math.random() - 0.5) * state.shakeMag * 2 : 0;
        const sy = state.shakeTime > 0 ? (Math.random() - 0.5) * state.shakeMag * 2 : 0;

        LD.World.renderBackground(ctx, state.camera, w, h);
        LD.Weather.render(ctx, state.camera, w, h);

        ctx.save();
        // Align all actors and effects to the illustrated floor without changing physics or saves.
        const region = LD.World.region;
        const floorOffset = region?.backgroundGroundY && LD.Art.images[LD.Art.backgroundId(region.id)]
            ? region.backgroundGroundY - region.groundY : 0;
        ctx.translate(Math.round(-state.camera.x + sx), Math.round(-state.camera.y + sy + floorOffset));

        LD.World.renderWorld(ctx, state.camera);
        LD.Enemies.render(ctx);
        LD.Bosses.render(ctx);
        LD.Player.render(ctx);

        // Projectiles
        for (const pr of state.projectiles) {
            const speed = Math.hypot(pr.vx, pr.vy) || 1;
            const tailLength = Math.min(24, Math.max(10, pr.r * 2.8));
            ctx.save();
            ctx.globalAlpha = 0.45;
            ctx.strokeStyle = pr.color || '#f5b942';
            ctx.lineWidth = Math.max(2, pr.r * 0.8);
            ctx.beginPath();
            ctx.moveTo(pr.x - (pr.vx / speed) * tailLength, pr.y - (pr.vy / speed) * tailLength);
            ctx.lineTo(pr.x, pr.y);
            ctx.stroke();
            ctx.globalAlpha = 0.2;
            ctx.fillStyle = pr.color || '#f5b942';
            ctx.beginPath();
            ctx.arc(pr.x, pr.y, pr.r * 1.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.fillStyle = pr.color || '#f5b942';
            ctx.beginPath();
            ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(pr.x, pr.y, Math.max(2, pr.r * 0.35), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Particles
        for (const p of state.particles) {
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }
        ctx.globalAlpha = 1;

        // Floating damage & pickup numbers
        ctx.textAlign = 'center';
        for (const t of state.floatingTexts) {
            ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
            ctx.font = `bold ${t.size}px sans-serif`;
            ctx.fillStyle = '#000';
            ctx.fillText(t.text, Math.round(t.x) + 1, Math.round(t.y) + 1);
            ctx.fillStyle = t.color;
            ctx.fillText(t.text, Math.round(t.x), Math.round(t.y));
        }
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';

        ctx.restore();
    }

    function startLoop() {
        setupEvents();
        requestAnimationFrame(loop);
    }

    return {
        state,
        bindings,
        defaultBindings,
        startLoop,
        isDown,
        wasPressed,
        wasReleased,
        addShake,
        hitstop: (t) => { state.hitstop = Math.max(state.hitstop, t); },
        spawnParticle,
        spawnBurst,
        spawnText,
        spawnProjectile,
        rectOverlap,
        setMode: (m) => {
            if (m !== state.mode) clearInput();
            state.mode = m;
        }
    };
})();
