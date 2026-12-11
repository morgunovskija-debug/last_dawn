window.LD = window.LD || {};

LD.EnemyTactics = (() => {
    const profiles = {
        corrupted_wolf: { attack: 'LUNGE — dodge away', weakness: 'pierce', hint: 'Piercing attacks: spear or bow', range: 185, windup: 0.7, cooldown: 1.8 },
        ancient_sentinel: { attack: 'SHIELD BASH — step back', weakness: 'heavy', hint: 'Heavy or charged strikes break its guard', range: 90, windup: 0.85, cooldown: 2.1 },
        solar_wisp: { attack: 'SOLAR BOLT — dodge the shot', weakness: 'air', hint: 'Jump and use an aerial attack', range: 440, windup: 0.75, cooldown: 2.1 },
        shadow_lurker: { attack: 'SHADOW BLINK — leave the mark', weakness: 'solar', hint: 'Solar Resonator damage dispels shadows', range: 230, windup: 1, cooldown: 2.4 },
        ash_raider: { attack: 'DOUBLE CUT — two strikes', weakness: 'parry', hint: 'Parry, then press J for a riposte', range: 95, windup: 0.65, cooldown: 2.2 },
        elite_warden: { attack: 'GROUND SLAM — jump', weakness: 'heavy', hint: 'Charged strikes stagger heavy armor', range: 145, windup: 1.05, cooldown: 2.7 },
        solar_titan: { attack: 'MORTAR — leave the target', weakness: 'solar', hint: 'Solar abilities overload its core', range: 500, windup: 1.15, cooldown: 3 },
        void_harbinger: { attack: 'VOID FAN — jump through the gap', weakness: 'resonant', hint: 'Cast Q, then strike with J', range: 500, windup: 0.95, cooldown: 2.6 }
    };
    function profile(type) { return profiles[type] || { attack: 'Timid companion', weakness: null, hint: 'Talk and offer kindness' }; }
    function projectile(en, angle, extra = {}) {
        LD.Engine.spawnProjectile({ x: en.x + en.w / 2, y: en.y + en.h * 0.4,
            vx: Math.cos(angle) * 300, vy: Math.sin(angle) * 300, r: 6, dmg: en.dmg,
            team: 'enemy', life: 2.5, color: en.type === 'void_harbinger' ? '#bd83ff' : '#ffb45c', ...extra });
    }
    function execute(en, p, reg) {
        const cx = en.x + en.w / 2, cy = en.y + en.h / 2;
        const hit = range => { if (Math.abs(p.x + p.w / 2 - (en.x + en.w / 2)) < range && Math.abs(p.y + p.h / 2 - cy) < 66) p.takeDamage(en.dmg, en.facing); };
        if (en.type === 'corrupted_wolf') { en.x = Math.max(40, Math.min(reg.width - en.w - 40, en.x + en.facing * 90)); hit(68); }
        else if (en.type === 'shadow_lurker') { en.x = Math.max(40, Math.min(reg.width - en.w - 40, en.targetX - en.w / 2)); hit(62); }
        else if (en.type === 'elite_warden') {
            if (Math.abs(p.x - en.x) < 145 && p.y + p.h > reg.groundY - 18) p.takeDamage(en.dmg, en.facing);
            LD.Engine.spawnBurst(cx, reg.groundY - 5, '#ffd479', 14, 150);
        } else if (en.type === 'solar_titan') {
            projectile(en, 0, { vx: (en.targetX - cx) / 0.85, vy: -300, gravity: 700, r: 11, life: 2 });
        } else if (en.type === 'solar_wisp' || en.type === 'void_harbinger') {
            const angle = Math.atan2(en.targetY - cy, en.targetX - cx);
            for (const offset of en.type === 'void_harbinger' ? [-0.26, 0, 0.26] : [0]) projectile(en, angle + offset);
        } else { hit(86); if (en.type === 'ash_raider') en.followupTimer = 0.35; }
        LD.Audio.playSFX(en.type === 'elite_warden' ? 'heavy' : 'swing');
    }
    function update(en, dt, p, reg) {
        const info = profile(en.type), dx = p.x + p.w / 2 - en.x - en.w / 2, distance = Math.hypot(dx, p.y - en.y);
        en.scannedTimer = Math.max(0, (en.scannedTimer || 0) - dt);
        en.stunTimer = Math.max(0, (en.stunTimer || 0) - dt);
        if (en.stunTimer > 0 || en.hurtTimer > 0) { en.vx = 0; en.windupTimer = 0; en.followupTimer = 0; en.shielded = false; return; }
        if (en.followupTimer > 0) {
            en.followupTimer -= dt; en.vx = 0;
            if (en.followupTimer <= 0) execute({ ...en, type: 'ancient_sentinel' }, p, reg);
            return;
        }
        if (en.windupTimer > 0) {
            en.windupTimer -= dt; en.vx = 0; en.shielded = false;
            if (en.windupTimer <= 0) { execute(en, p, reg); en.attackTimer = info.cooldown; }
            return;
        }
        if (p.dead || en.mercy >= 100 || distance > en.detect) { en.vx = Math.sin(en.animTime * 0.8) * en.spd * 0.25; en.shielded = false; return; }
        en.facing = dx >= 0 ? 1 : -1;
        const ranged = en.behavior.startsWith('ranged');
        en.shielded = ['ancient_sentinel', 'elite_warden'].includes(en.type) && distance > 80;
        en.vx = Math.abs(dx) > (ranged ? 240 : info.range * 0.8) ? en.facing * en.spd : ranged && Math.abs(dx) < 135 ? -en.facing * en.spd * 0.5 : 0;
        en.attackTimer -= dt;
        if (distance <= info.range && en.attackTimer <= 0) {
            en.windupTimer = info.windup; en.warningDuration = info.windup;
            en.targetX = p.x + p.w / 2; en.targetY = p.y + p.h / 2; en.vx = 0;
        }
    }
    function renderWarning(ctx, en) {
        const info = profile(en.type);
        if (en.windupTimer <= 0 && !(en.followupTimer > 0) && !(en.scannedTimer > 0)) return;
        ctx.save(); ctx.font = '14px "Dawn Pixel", monospace'; ctx.textAlign = 'center';
        ctx.fillStyle = en.scannedTimer > 0 ? '#73e0eb' : '#ffcf78';
        const label = en.windupTimer > 0 ? info.attack : en.followupTimer > 0 ? 'SECOND CUT — dodge' : 'WEAK: ' + info.hint;
        const width = ctx.measureText(label).width + 12;
        ctx.fillStyle = '#091326e8';ctx.fillRect(en.x + en.w / 2 - width / 2, en.y - 42, width, 22);
        ctx.fillStyle = '#ffcf78'; ctx.fillText(label, en.x + en.w / 2, en.y - 27);
        if (en.windupTimer > 0) {
            ctx.strokeStyle = '#ff9270';ctx.lineWidth = 2;ctx.setLineDash([6, 4]);
            const target = ['shadow_lurker', 'solar_titan'].includes(en.type) ? en.targetX : en.x + en.w / 2 + en.facing * 45;
            ctx.strokeRect(target - 35, LD.World.region.groundY - 8, 70, 7);
            ctx.fillStyle = '#ffbd66';ctx.fillRect(en.x, en.y - 15, en.w * (1 - en.windupTimer / en.warningDuration), 3);
        }
        ctx.restore();
    }
    return { profiles, profile, update, renderWarning };
})();
