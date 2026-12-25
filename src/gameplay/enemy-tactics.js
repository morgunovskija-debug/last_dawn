window.LD = window.LD || {};

LD.EnemyTactics = (() => {
    const profiles = {
        corrupted_wolf: { attack: 'LUNGE - DODGE AWAY', weakness: 'pierce', hint: 'Piercing attacks: spear or bow', range: 185, windup: 0.62, cooldown: 1.65 },
        ancient_sentinel: { attack: 'SHIELD BASH - STEP BACK', weakness: 'heavy', hint: 'Heavy or charged strikes break its guard', range: 100, windup: 0.76, cooldown: 1.9 },
        solar_wisp: { attack: 'SOLAR VOLLEY - DODGE THROUGH', weakness: 'air', hint: 'Jump and use an aerial attack', range: 440, windup: 0.68, cooldown: 1.9 },
        shadow_lurker: { attack: 'SHADOW BLINK - LEAVE THE MARK', weakness: 'solar', hint: 'Solar Resonator damage dispels shadows', range: 230, windup: 0.9, cooldown: 2.1 },
        ash_raider: { attack: 'DOUBLE CUT - PARRY OR DODGE', weakness: 'parry', hint: 'Parry, then press J for a riposte', range: 105, windup: 0.58, cooldown: 1.95 },
        elite_warden: { attack: 'GROUND SLAM - JUMP THE WAVE', weakness: 'heavy', hint: 'Charged strikes stagger heavy armor', range: 155, windup: 0.92, cooldown: 2.4 },
        solar_titan: { attack: 'SUNFALL MORTAR - KEEP MOVING', weakness: 'solar', hint: 'Solar abilities overload its core', range: 500, windup: 1, cooldown: 2.7 },
        void_harbinger: { attack: 'VOID FAN - FIND THE GAP', weakness: 'resonant', hint: 'Cast Q, then strike with J', range: 500, windup: 0.84, cooldown: 2.35 }
    };

    const BEHAVIOR_PROFILES = {
        melee:         { attack: 'LUNGE SLASH - DODGE OR PARRY', weakness: 'parry',   hint: 'Parry [F] then riposte [J]', range: 145, windup: 0.62, cooldown: 1.7 },
        shield_melee:  { attack: 'GUARD BASH - HEAVY BREAK',     weakness: 'heavy',   hint: 'Heavy [K] breaks shields', range: 115, windup: 0.74, cooldown: 1.9 },
        heavy_armor:   { attack: 'CRUSHING SLAM - JUMP WAVE',    weakness: 'heavy',   hint: 'Charged strikes stagger armor', range: 155, windup: 0.88, cooldown: 2.3 },
        elite:         { attack: 'ELITE CLEAVE - WATCH WINDUP',  weakness: 'heavy',   hint: 'Charged strikes break stance', range: 155, windup: 0.85, cooldown: 2.2 },
        skitter:       { attack: 'RAPID POUNCE - BACKSTEP',      weakness: 'pierce',  hint: 'Piercing spear/bow or Pogo', range: 185, windup: 0.52, cooldown: 1.5 },
        swooper:       { attack: 'AERIAL DIVE - UP SLASH / POGO',weakness: 'air',     hint: 'W+J Up-Slash or Aerial Pogo', range: 290, windup: 0.64, cooldown: 1.8 },
        ambush:        { attack: 'AMBUSH SNAP - KEEP MOVING',    weakness: 'solar',   hint: 'Solar Resonator reveals & burns', range: 130, windup: 0.60, cooldown: 1.85 },
        exploder:      { attack: 'UNSTABLE BURST - BACK OFF!',   weakness: 'pierce',  hint: 'Strike from range before burst', range: 140, windup: 0.78, cooldown: 2.4 },
        summoner:      { attack: 'SUMMONING RITE - INTERRUPT!',  weakness: 'resonant',hint: 'Cast [Q] to interrupt summons', range: 430, windup: 0.85, cooldown: 3.1 },
        teleporter:    { attack: 'VOID BLINK - DODGE BEHIND',    weakness: 'solar',   hint: 'Solar abilities dispel blink', range: 260, windup: 0.78, cooldown: 2.0 },
        ranged_ground: { attack: 'BOLT VOLLEY - JUMP OR BLOCK',  weakness: 'air',     hint: 'Close distance with Dash', range: 440, windup: 0.66, cooldown: 1.9 },
        ranged_fly:    { attack: 'ARCANE VOLLEY - WEAVE GAP',    weakness: 'air',     hint: 'Aerial slash or reflected orb', range: 460, windup: 0.70, cooldown: 2.0 },
        ranged_heavy:  { attack: 'SIEGE MORTAR - KEEP MOVING',   weakness: 'solar',   hint: 'Solar abilities overload core', range: 500, windup: 0.96, cooldown: 2.5 }
    };

    function profile(type) {
        if (profiles[type]) return profiles[type];
        const cat = LD.Enemies.catalogue[type];
        if (cat && BEHAVIOR_PROFILES[cat.behavior]) return BEHAVIOR_PROFILES[cat.behavior];
        return { attack: 'Timid companion', weakness: null, hint: 'Talk and offer kindness', range: 70, windup: 0.7, cooldown: 2.6 };
    }

    function projectile(en, angle, extra = {}) {
        const color = en.type === 'void_harbinger' ? '#bd83ff' : en.type === 'elite_warden' ? '#ffd479' : '#ffb45c';
        LD.Engine.spawnProjectile({
            x: en.x + en.w / 2,
            y: en.y + en.h * 0.4,
            vx: Math.cos(angle) * 330,
            vy: Math.sin(angle) * 330,
            r: 7,
            dmg: Math.round(en.dmg * 1.1),
            team: 'enemy',
            life: 2.5,
            color,
            ...extra
        });
    }

    function execute(en, p, reg, followup = false) {
        const cx = en.x + en.w / 2;
        const cy = en.y + en.h / 2;
        const playerX = p.x + p.w / 2;
        const hit = (range, vertical = 66) => {
            if (Math.abs(playerX - (en.x + en.w / 2)) < range && Math.abs(p.y + p.h / 2 - (en.y + en.h / 2)) < vertical) {
                p.takeDamage(en.dmg, en.facing);
            }
        };

        if (en.type === 'corrupted_wolf') {
            const travel = Math.min(205, Math.abs(en.targetX - cx));
            en.x = Math.max(40, Math.min(reg.width - en.w - 40, en.x + en.facing * travel));
            hit(68, 74);
            LD.Engine.addShake(2.5, 0.08);
            LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h - 4, '#fa7559', 8, 110);
        } else if (en.type === 'ancient_sentinel') {
            const travel = Math.min(105, Math.abs(en.targetX - cx));
            en.x = Math.max(40, Math.min(reg.width - en.w - 40, en.x + en.facing * travel));
            hit(78, 70);
            LD.Engine.addShake(4, 0.12);
            LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h / 2, '#f4c66b', 10, 125);
        } else if (en.type === 'shadow_lurker') {
            en.x = Math.max(40, Math.min(reg.width - en.w - 40, en.targetX - en.w / 2 - en.facing * 28));
            hit(72, 76);
            LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h / 2, '#9d77ee', 12, 150);
        } else if (en.type === 'ash_raider') {
            hit(followup ? 102 : 88, 72);
            if (!followup) en.followupTimer = 0.32;
            else LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h / 2, '#ff9a68', 7, 105);
        } else if (en.type === 'elite_warden') {
            if (Math.abs(playerX - cx) < 155 && p.y + p.h > reg.groundY - 28) p.takeDamage(en.dmg, en.facing);
            for (const dir of [-1, 1]) {
                LD.Engine.spawnProjectile({
                    x: cx,
                    y: reg.groundY - 12,
                    vx: dir * 350,
                    vy: 0,
                    r: 12,
                    dmg: Math.round(en.dmg * 1.1),
                    team: 'enemy',
                    life: 1.6,
                    color: '#ffd479'
                });
            }
            LD.Engine.addShake(7, 0.18);
            LD.Engine.spawnBurst(cx, reg.groundY - 5, '#ffd479', 18, 175);
        } else if (en.type === 'solar_titan') {
            for (const offset of [-72, 0, 72]) {
                projectile(en, -Math.PI / 2, {
                    x: cx,
                    y: cy,
                    vx: (en.targetX + offset - cx) / 0.9,
                    vy: -315,
                    gravity: 720,
                    r: offset === 0 ? 12 : 10,
                    dmg: Math.round(en.dmg * 1.1),
                    life: 2.2
                });
            }
        } else if (en.type === 'solar_wisp' || en.type === 'void_harbinger') {
            const angle = Math.atan2(en.targetY - cy, en.targetX - cx);
            const spread = en.type === 'void_harbinger' ? [-0.42, -0.21, 0, 0.21, 0.42] : [-0.13, 0.13];
            for (const offset of spread) projectile(en, angle + offset);
        } else if (en.behavior === 'teleporter') {
            en.x = Math.max(40, Math.min(reg.width - en.w - 40, en.targetX - en.w / 2 - en.facing * 32));
            hit(78, 76);
            LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h / 2, '#9d77ee', 12, 150);
        } else if (en.behavior === 'summoner') {
            const existingSummons = (LD.Enemies.list || []).filter(e => !e.dead && e.isSummon).length;
            if (existingSummons < 3 && en.summonType) {
                LD.Enemies.spawnSummon(en.summonType, cx + en.facing * 60, en.y);
            } else {
                const angle = Math.atan2(en.targetY - cy, en.targetX - cx);
                for (const offset of [-0.18, 0.18]) projectile(en, angle + offset);
            }
        } else if (en.behavior === 'exploder') {
            LD.Engine.spawnBurst(cx, cy, '#fb923c', 18, 190);
            for (let i = 0; i < 6; i++) {
                const ang = (Math.PI * 2 / 6) * i;
                projectile(en, ang, { r: 8, dmg: Math.round(en.dmg * 0.9), life: 1.5 });
            }
        } else if (en.behavior === 'heavy_armor' || en.behavior === 'elite') {
            if (Math.abs(playerX - cx) < 150 && p.y + p.h > reg.groundY - 30) p.takeDamage(en.dmg, en.facing);
            for (const dir of [-1, 1]) {
                LD.Engine.spawnProjectile({ x: cx, y: reg.groundY - 12, vx: dir * 320, vy: 0, r: 10, dmg: en.dmg, team: 'enemy', life: 1.5, color: '#fbbf24' });
            }
            LD.Engine.addShake(6, 0.15);
        } else if (en.behavior === 'ranged_ground' || en.behavior === 'ranged_fly' || en.behavior === 'ranged_heavy') {
            const angle = Math.atan2(en.targetY - cy, en.targetX - cx);
            const spread = en.behavior === 'ranged_heavy' ? [-0.24, 0, 0.24] : [-0.12, 0.12];
            for (const offset of spread) projectile(en, angle + offset);
        } else if (en.behavior === 'swooper' || en.behavior === 'skitter') {
            const travel = Math.min(185, Math.abs(en.targetX - cx));
            en.x = Math.max(40, Math.min(reg.width - en.w - 40, en.x + en.facing * travel));
            hit(74, 72);
            LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h - 4, '#7dd3fc', 8, 110);
        } else {
            hit(86);
        }

        LD.Audio.playSFX(en.type === 'elite_warden' || en.type === 'ancient_sentinel' ? 'heavy' : 'swing');
    }

    function update(en, dt, p, reg) {
        const info = profile(en.type);
        const dx = p.x + p.w / 2 - en.x - en.w / 2;
        const distance = Math.hypot(dx, p.y - en.y);
        en.scannedTimer = Math.max(0, (en.scannedTimer || 0) - dt);
        en.stunTimer = Math.max(0, (en.stunTimer || 0) - dt);

        if (en.stunTimer > 0) {
            en.vx = 0;
            en.windupTimer = 0;
            en.followupTimer = 0;
            en.shielded = false;
            return;
        }
        // A hit briefly stalls movement but does not erase a clearly telegraphed attack.
        if (en.hurtTimer > 0) {
            en.vx = 0;
            en.shielded = false;
            return;
        }
        if (en.followupTimer > 0) {
            en.followupTimer -= dt;
            en.vx = 0;
            if (en.followupTimer <= 0) execute(en, p, reg, true);
            return;
        }
        if (en.windupTimer > 0) {
            en.windupTimer -= dt;
            en.vx = 0;
            en.shielded = false;
            if (en.windupTimer <= 0) {
                execute(en, p, reg);
                en.attackTimer = info.cooldown * 0.9;
            }
            return;
        }
        if (p.dead || en.mercy >= 100 || distance > en.detect) {
            en.vx = Math.sin(en.animTime * 0.8) * en.spd * 0.25;
            en.shielded = false;
            return;
        }

        en.facing = dx >= 0 ? 1 : -1;
        const ranged = en.behavior.startsWith('ranged');
        en.shielded = (['ancient_sentinel', 'elite_warden'].includes(en.type) || en.behavior === 'shield_melee' || en.behavior === 'heavy_armor') && distance > 80;
        en.vx = Math.abs(dx) > (ranged ? 240 : info.range * 0.8) ? en.facing * en.spd
            : ranged && Math.abs(dx) < 135 ? -en.facing * en.spd * 0.5 : 0;
        en.attackTimer -= dt;
        if (distance <= info.range && en.attackTimer <= 0) {
            en.windupTimer = info.windup;
            en.warningDuration = info.windup;
            en.targetX = p.x + p.w / 2;
            en.targetY = p.y + p.h / 2;
            en.vx = 0;
        }
    }

    function renderWarning(ctx, en) {
        const info = profile(en.type);
        if (en.windupTimer <= 0 && !(en.followupTimer > 0) && !(en.scannedTimer > 0)) return;
        const centerX = en.x + en.w / 2;
        const color = en.scannedTimer > 0 ? '#73e0eb' : '#ffcf78';
        const label = en.windupTimer > 0 ? info.attack
            : en.followupTimer > 0 ? 'SECOND CUT - DODGE NOW'
                : 'WEAK: ' + info.hint;

        ctx.save();
        ctx.font = '16px "Dawn Pixel", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#091326ed';
        const width = ctx.measureText(label).width + 16;
        ctx.fillRect(centerX - width / 2, en.y - 48, width, 22);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.strokeRect(centerX - width / 2, en.y - 48, width, 22);
        ctx.fillStyle = color;
        ctx.fillText(label, centerX, en.y - 32);

        if (en.windupTimer > 0) {
            const progress = 1 - en.windupTimer / en.warningDuration;
            const floorY = LD.World.region.groundY - 8;
            ctx.globalAlpha = 0.32 + Math.sin(en.animTime * 18) * 0.12;
            ctx.fillStyle = '#ff765d';
            if (['elite_warden', 'ancient_sentinel'].includes(en.type)) {
                ctx.fillRect(en.targetX - (en.type === 'elite_warden' ? 155 : 68), floorY, en.type === 'elite_warden' ? 310 : 136, 8);
            } else if (['solar_wisp', 'void_harbinger'].includes(en.type)) {
                ctx.beginPath();
                ctx.ellipse(en.targetX, en.targetY, en.type === 'void_harbinger' ? 42 : 30, 22, 0, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillRect(en.targetX - 28, floorY, 56, 8);
            }
            ctx.globalAlpha = 1;

            ctx.setLineDash([6, 4]);
            ctx.strokeStyle = '#ff9270';
            ctx.lineWidth = 2;
            if (['corrupted_wolf', 'ancient_sentinel', 'ash_raider'].includes(en.type)) {
                ctx.beginPath();
                ctx.moveTo(centerX, en.y + en.h / 2);
                ctx.lineTo(en.targetX, en.y + en.h / 2);
                ctx.stroke();
            }
            ctx.setLineDash([]);
            ctx.fillStyle = '#ffbd66';
            ctx.fillRect(en.x, en.y - 15, en.w * progress, 3);
        }
        ctx.restore();
    }

    return { profiles, profile, update, renderWarning };
})();
