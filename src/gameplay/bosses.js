window.LD = window.LD || {};

LD.Bosses = (() => {
    const CONFIG = {
        argos: {
            id: 'argos',
            name: 'ARGOS — THE LAST GUARDIAN',
            w: 96, h: 112,
            hp: 460,
            xp: 220,
            shards: 140,
            outcomeDlg: 'argos_outcome'
        },
        solara: {
            id: 'solara',
            name: 'SOLARA — THE SUN PHOENIX',
            w: 104, h: 104,
            hp: 620,
            xp: 320,
            shards: 200,
            outcomeDlg: 'solara_outcome'
        },
        nyx: {
            id: 'nyx',
            name: 'NYX — THE DEVOURER OF LIGHT',
            w: 96, h: 112,
            hp: 760,
            xp: 400,
            shards: 240,
            outcomeDlg: 'nyx_outcome'
        },
        solaris_vessel: {
            id: 'solaris_vessel',
            name: 'SOLARIS CONTAINMENT VESSEL',
            w: 108, h: 118,
            hp: 960,
            xp: 550,
            shards: 320,
            outcomeDlg: null
        }
    };

    let active = null;

    function clear() {
        active = null;
        LD.UI.updateBossHUD(null);
    }

    function spawn(trigger) {
        const cfg = CONFIG[trigger.bossId];
        if (!cfg) return;
        active = {
            ...cfg,
            x: trigger.spawnX,
            y: trigger.spawnY,
            vx: 0, vy: 0,
            facing: -1,
            maxHp: cfg.hp,
            hp: cfg.hp,
            phase: 1,
            stateTimer: 1.4,
            telegraph: '',
            pendingAttack: null,
            warnTimer: 0,
            hurtTimer: 0,
            animTime: 0,
            illusions: [],
            dead: false
        };
        LD.Audio.playMusic('boss');
        LD.UI.toast(`BOSS ENCOUNTER: ${cfg.name}`);
        LD.UI.updateBossHUD(active);
    }

    function damage(dmg, isCrit) {
        if (!active || active.dead) return;
        active.hp = Math.max(0, active.hp - dmg);
        active.hurtTimer = 0.14;
        LD.Audio.playSFX(isCrit ? 'crit' : 'hit');
        LD.Engine.spawnBurst(active.x + active.w / 2, active.y + active.h / 2, isCrit ? '#ffbe42' : '#ff6b6b', 10, 170);
        LD.Engine.spawnText(active.x + active.w / 2, active.y - 12, isCrit ? `${dmg}!` : `${dmg}`, isCrit ? '#ffbe42' : '#fff', isCrit ? 20 : 16);

        const ratio = active.hp / active.maxHp;
        if (ratio <= 0.35 && active.phase < 3) {
            enterPhase(3);
        } else if (ratio <= 0.70 && active.phase < 2) {
            enterPhase(2);
        }

        LD.UI.updateBossHUD(active);
        if (active.hp <= 0) {
            onDefeat();
        }
    }

    function enterPhase(nextPhase) {
        active.phase = nextPhase;
        LD.Engine.addShake(9, 0.35);
        LD.Engine.spawnBurst(active.x + active.w / 2, active.y + active.h / 2, '#f5b942', 30, 260);
        LD.Audio.playSFX('solar');

        const lines = {
            argos:  { 2: 'Argos ignites his Chest Solar Core!', 3: 'Argos\'s armor fractures—memories surge back!' },
            solara: { 2: 'Solara sets the desert air ablaze!', 3: 'Unstable Solar Flares erupt around Solara!' },
            nyx:    { 2: 'Nyx dims the cavern and summons Shadow Illusions!', 3: 'Nyx mimics Argos and Solara—revealing echoes of the Sun!' },
            solaris_vessel: { 2: 'Containment Lattice destabilizing!', 3: 'CRITICAL CORE BREACH — FINAL PHASE!' }
        };
        const msg = (lines[active.id] && lines[active.id][nextPhase]) || `Phase ${nextPhase}!`;
        active.telegraph = msg;
        LD.UI.toast(msg);
    }

    function update(dt) {
        if (!active || active.dead) return;
        const p = LD.Player;
        const reg = LD.World.region;
        active.animTime += dt;
        for (const illusion of active.illusions) illusion.life -= dt;
        if (active.hurtTimer > 0) active.hurtTimer -= dt;

        const dx = (p.x + p.w / 2) - (active.x + active.w / 2);
        const dy = (p.y + p.h / 2) - (active.y + active.h / 2);
        active.facing = dx >= 0 ? 1 : -1;

        // Warning / Telegraph phase before executing dangerous attack
        if (active.warnTimer > 0) {
            active.warnTimer -= dt;
            if (active.warnTimer <= 0 && active.pendingAttack) {
                executeBossAttack(active.pendingAttack);
                active.pendingAttack = null;
                active.telegraph = '';
            }
        } else {
            // Movement toward player
            const moveSpd = active.id === 'solara' ? 165 : (active.phase === 3 ? 150 : 110);
            if (Math.abs(dx) > 75) active.vx = active.facing * moveSpd;
            else active.vx = 0;

            active.stateTimer -= dt;
            if (active.stateTimer <= 0) {
                chooseAttack();
            }
        }

        // Flying vs Grounded physics
        if (active.id === 'solara') {
            const hoverY = reg.groundY - 175 + Math.sin(active.animTime * 2.6) * 28;
            active.y += (hoverY - active.y) * Math.min(1, dt * 3);
        } else {
            active.vy = Math.min(800, active.vy + 1400 * dt);
            active.y += active.vy * dt;
            if (active.y + active.h >= reg.groundY) {
                active.y = reg.groundY - active.h;
                active.vy = 0;
            }
        }

        const minX = reg.bossTrigger ? reg.bossTrigger.arenaMinX : 40;
        const maxX = reg.bossTrigger ? reg.bossTrigger.arenaMaxX - active.w : reg.width - active.w - 40;
        active.x = Math.max(minX, Math.min(maxX, active.x + active.vx * dt));
        LD.UI.updateBossHUD(active);
    }

    function chooseAttack() {
        const b = active;
        b.stateTimer = Math.max(0.85, 1.9 - b.phase * 0.35);

        if (b.id === 'argos') {
            const pool = b.phase === 1 ? ['heavy_slash', 'shockwave'] : ['heavy_slash', 'shockwave', 'core_blast'];
            queueAttack(pool[Math.floor(Math.random() * pool.length)], 0.55);
        } else if (b.id === 'solara') {
            const pool = b.phase === 1 ? ['fire_volley', 'dive_strike'] : ['fire_volley', 'dive_strike', 'solar_wave'];
            queueAttack(pool[Math.floor(Math.random() * pool.length)], 0.55);
        } else if (b.id === 'nyx') {
            const pool = b.phase === 1 ? ['shadow_bolt', 'teleport_strike']
                : (b.phase === 2 ? ['shadow_bolt', 'teleport_strike', 'illusions'] : ['shadow_bolt', 'shockwave', 'solar_wave']);
            queueAttack(pool[Math.floor(Math.random() * pool.length)], 0.5);
        } else {
            const pool = ['core_blast', 'shockwave', 'fire_volley'];
            queueAttack(pool[Math.floor(Math.random() * pool.length)], 0.5);
        }
    }

    function queueAttack(kind, warnSec) {
        active.pendingAttack = kind;
        active.warnTimer = warnSec;
        const labels = {
            heavy_slash: 'WARNING: Heavy Cleave!',
            shockwave: 'WARNING: Ground Shockwave — Jump!',
            core_blast: 'WARNING: Solar Core Burst!',
            fire_volley: 'WARNING: Phoenix Fire Volley!',
            dive_strike: 'WARNING: Blazing Dive Attack!',
            solar_wave: 'WARNING: Unstable Energy Wave!',
            shadow_bolt: 'WARNING: Dark Projectiles!',
            teleport_strike: 'WARNING: Shadow Blink Strike!',
            illusions: 'WARNING: Shadow Illusions!'
        };
        active.telegraph = labels[kind] || 'WARNING!';
    }

    function executeBossAttack(kind) {
        const b = active;
        const p = LD.Player;
        const cx = b.x + b.w / 2;
        const cy = b.y + b.h / 2;
        const pCx = p.x + p.w / 2;
        const pCy = p.y + p.h / 2;

        if (kind === 'heavy_slash') {
            LD.Audio.playSFX('heavy');
            LD.Engine.spawnBurst(cx + b.facing * 50, cy, '#f5b942', 12, 160);
            if (Math.abs(pCx - (cx + b.facing * 50)) < 95 && Math.abs(pCy - cy) < 85) {
                p.takeDamage(18 + b.phase * 4, b.facing);
            }
        } else if (kind === 'shockwave') {
            LD.Audio.playSFX('heavy');
            LD.Engine.addShake(7, 0.25);
            for (const dir of [-1, 1]) {
                LD.Engine.spawnProjectile({
                    x: cx, y: LD.World.region.groundY - 12,
                    vx: dir * 340, vy: 0, r: 10, dmg: 16 + b.phase * 3,
                    team: 'enemy', life: 1.8, color: '#f5b942'
                });
            }
        } else if (kind === 'core_blast' || kind === 'solar_wave') {
            LD.Audio.playSFX('solar');
            const count = 4 + b.phase * 2;
            for (let i = 0; i < count; i++) {
                const ang = (Math.PI * 2 / count) * i;
                LD.Engine.spawnProjectile({
                    x: cx, y: cy,
                    vx: Math.cos(ang) * 260, vy: Math.sin(ang) * 260,
                    r: 8, dmg: 15 + b.phase * 3, team: 'enemy', life: 2.2, color: '#ff6438'
                });
            }
        } else if (kind === 'fire_volley' || kind === 'shadow_bolt') {
            LD.Audio.playSFX('bow');
            const baseAng = Math.atan2(pCy - cy, pCx - cx);
            const col = kind === 'shadow_bolt' ? '#a76df2' : '#ff9f43';
            for (let offset = -1; offset <= 1; offset++) {
                const ang = baseAng + offset * 0.22;
                LD.Engine.spawnProjectile({
                    x: cx, y: cy,
                    vx: Math.cos(ang) * 340, vy: Math.sin(ang) * 340,
                    r: 7, dmg: 14 + b.phase * 3, team: 'enemy', life: 2.3, color: col
                });
            }
        } else if (kind === 'dive_strike') {
            b.x += b.facing * 180;
            LD.Engine.addShake(6, 0.2);
            LD.Engine.spawnBurst(b.x + b.w / 2, LD.World.region.groundY - 10, '#ff6438', 18, 220);
            if (Math.hypot(pCx - (b.x + b.w / 2), pCy - (b.y + b.h / 2)) < 95) {
                p.takeDamage(22 + b.phase * 4, b.facing);
            }
        } else if (kind === 'teleport_strike') {
            b.x = Math.max(LD.World.region.bossTrigger.arenaMinX, Math.min(LD.World.region.bossTrigger.arenaMaxX - b.w, p.x - b.facing * 95));
            LD.Engine.spawnBurst(b.x + b.w / 2, b.y + b.h / 2, '#a76df2', 14, 150);
            if (Math.abs(pCx - (b.x + b.w / 2)) < 90) {
                p.takeDamage(20 + b.phase * 3, b.facing);
            }
        } else if (kind === 'illusions') {
            b.illusions = [
                { x: b.x - 160, y: b.y, life: 4 },
                { x: b.x + 160, y: b.y, life: 4 }
            ];
        }
    }

    function onDefeat() {
        active.dead = true;
        LD.Engine.addShake(12, 0.45);
        LD.Engine.spawnBurst(active.x + active.w / 2, active.y + active.h / 2, '#f5b942', 40, 280);
        LD.Player.gainXP(active.xp);
        LD.Inventory.addShards(active.shards);

        if (active.id === 'argos') LD.Quests.completeObjective('q_awakening', 'boss_argos');
        if (active.id === 'solara') LD.Quests.completeObjective('q_sun_phoenix', 'boss_solara');
        if (active.id === 'nyx') LD.Quests.completeObjective('q_devourer', 'boss_nyx');
        if (active.id === 'solaris_vessel') {
            LD.Quests.completeObjective('q_heart_dawn', 'boss_vessel');
            LD.World.state.flags.solaris_vessel_resolved = true;
            LD.UI.toast('Solaris Vessel Defeated! Approach the Core Console to decide the world\'s fate.');
            clear();
            LD.Audio.playMusic(LD.World.region.music);
            return;
        }

        const dlg = active.outcomeDlg;
        clear();
        LD.Audio.playMusic(LD.World.region.music);
        if (dlg) LD.Dialogue.start(dlg);
    }

    function applyBossOutcome(bossId, outcome) {
        const flags = LD.World.state.flags;
        flags[`${bossId}_resolved`] = true;
        flags[`${bossId}_outcome`] = outcome;

        if (bossId === 'argos') {
            if (outcome === 'kill') {
                LD.Inventory.add('argos_greatblade', 1);
                LD.Inventory.add('asterion_stone', 2);
                LD.UI.toast('Obtained Corebreaker of Asterion!');
            } else if (outcome === 'spare') {
                LD.World.state.allyTrust.argos = 45;
                LD.UI.toast('You spared Argos. He watches from afar.');
            } else if (outcome === 'free') {
                flags.argos_ally = true;
                LD.World.state.allyTrust.argos = 75;
                LD.Inventory.remove('control_matrix', 1);
                LD.Player.recalcStats();
                LD.UI.toast('Argos Freed! He has joined your Headquarters as an Ally!');
            }
        } else if (bossId === 'solara') {
            if (outcome === 'kill') {
                LD.Inventory.add('solara_flarebow', 1);
                LD.Inventory.add('phoenix_ash', 2);
            } else {
                flags.solara_ally = true;
                LD.World.state.allyTrust.solara = 80;
                LD.Player.unlockAbility('light_manip');
                LD.UI.toast('Solara Freed! She restored balance at HQ & unlocked Light Manipulation!');
            }
        } else if (bossId === 'nyx') {
            if (outcome === 'kill') {
                LD.Inventory.add('nyx_voidstaff', 1);
                LD.Inventory.add('shadow_mantle', 1);
            } else {
                flags.nyx_ally = true;
                LD.World.state.allyTrust.nyx = 80;
                LD.UI.toast('Nyx Allied! Visit her at HQ to learn the truth about the Sun.');
            }
        }

        LD.World.recalcCorruption();
        LD.SaveSystem.autosave();
    }

    function render(ctx) {
        if (!active || active.dead) return;
        const frame = Math.floor(active.animTime * 4) % 2;
        const spr = LD.Sprites.getBossSprite(active.id, active.phase, frame);

        // Illusions (Nyx Phase 2)
        for (const il of active.illusions || []) {
            if (il.life <= 0) continue;
            ctx.save();
            ctx.globalAlpha = 0.45;
            ctx.drawImage(spr, il.x, il.y - 16);
            ctx.restore();
        }

        ctx.save();
        ctx.translate(Math.round(active.x + active.w / 2), Math.round(active.y + active.h));
        ctx.scale(active.facing, 1);
        const breath = Math.sin(active.animTime * (active.id === 'solara' ? 7 : 3));
        ctx.scale(1 + breath * 0.025, 1 - breath * 0.018);
        ctx.rotate(active.warnTimer > 0 ? -0.08 : breath * 0.018);
        if (active.hurtTimer > 0) ctx.filter = 'brightness(2.2)';
        ctx.drawImage(spr, -spr.width / 2, -spr.height);
        ctx.restore();

        // Visual telegraph ring around boss
        if (active.warnTimer > 0) {
            ctx.strokeStyle = '#ff4d4d';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(active.x + active.w / 2, active.y + active.h / 2, 62 + Math.sin(active.animTime * 20) * 6, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    return {
        get active() { return active; },
        clear,
        spawn,
        damage,
        update,
        applyBossOutcome,
        render
    };
})();
