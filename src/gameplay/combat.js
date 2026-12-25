window.LD = window.LD || {};

LD.Combat = (() => {
    function getWeaponItem() {
        return LD.Items.get(LD.Inventory.equipped.weapon) || LD.ITEMS.rustblade;
    }

    function getWeaponCategory() {
        const w = getWeaponItem();
        return LD.WEAPON_TYPES[w.weaponCat] || LD.WEAPON_TYPES.sword;
    }

    function startAttack(mode) {
        const p = LD.Player;
        if (p.dead || p.attackState) return false;
        if (mode === 'light' && p.riposteTimer > 0) { mode = 'riposte'; p.riposteTimer = 0; }
        const cat = getWeaponCategory();
        const stamCost = mode === 'charged' ? cat.stam * 2 : mode === 'heavy' ? cat.stam * 1.6 : (mode === 'special' ? cat.stam * 1.8 : cat.stam);
        if (p.stamina < stamCost) {
            LD.Engine.spawnText(p.x + p.w / 2, p.y - 10, 'Low Stamina', '#9aa3bd', 12);
            return;
        }
        if (mode === 'special' && p.solar < 14) {
            LD.Engine.spawnText(p.x + p.w / 2, p.y - 10, 'Need 14 Solar', '#f5b942', 12);
            return;
        }

        p.stamina -= stamCost;
        if (mode === 'special') p.solar -= 14;

        p.attackState = mode;
        p.charging = false;
        p.attackHitDone = false;
        p.attackDuration = mode === 'charged' ? cat.heavyTime * 1.1 : mode === 'heavy' ? cat.heavyTime : (['special', 'air_spin'].includes(mode) ? cat.heavyTime * 0.85 : cat.speed);
        p.attackTimer = p.attackDuration;
        p.attackKind = mode === 'riposte' ? 'parry' : ['heavy', 'charged'].includes(mode) ? 'heavy' : (['air', 'pogo', 'air_spin'].includes(mode) ? 'air' : p.resonantTimer > 0 ? 'resonant' : ['bow', 'spear'].includes(getWeaponItem().weaponCat) ? 'pierce' : getWeaponItem().weaponCat === 'staff' ? 'solar' : 'physical');
        p.comboName = mode === 'riposte' ? 'PARRY RIPOSTE' : mode === 'charged' ? 'CHARGED STRIKE' : mode === 'pogo' ? 'POGO STRIKE' : mode === 'air_spin' ? 'SOLAR CYCLONE' : mode === 'dash_slash' ? 'DASH SLASH' : mode === 'up_slash' ? 'UPWARD SLASH' : '';
        if (p.attackKind === 'resonant') { p.resonantTimer = 0; p.comboName = 'RESONANT EDGE'; }
        if (p.animTime - (p.lastChainTime || 0) > 2) p.attackChain = [];
        p.attackChain = [...(p.attackChain || []), mode].slice(-3);p.lastChainTime = p.animTime;
        if (p.attackChain[0] === 'light' && p.attackChain[1] === 'light' && ['heavy', 'charged'].includes(mode)) p.comboName = 'DAWN CLEAVE';
        if (p.comboName) { p.comboDisplayTimer = 1.5; LD.Engine.spawnText(p.x + p.w / 2, p.y - 20, p.comboName, '#ffe09b', 14); }

        if (mode === 'light') {
            p.comboStep = (p.comboStep % 3) + 1;
            p.comboResetTimer = 0.85;
        } else {
            p.comboStep = 0;
        }

        LD.Audio.playSFX(cat.style === 'projectile' || cat.style === 'orb' ? 'bow' : (mode === 'heavy' ? 'heavy' : 'swing'));
        return true;
    }

    function startCharge() {
        const p = LD.Player;
        if (p.charging || p.attackState || p.dead || p.stamina < getWeaponCategory().stam * 1.6) return false;
        p.charging = true; p.chargeTime = 0; return true;
    }
    function updateCharge(dt) {
        const p = LD.Player;
        if (!p.charging) return;
        if (p.hurtTimer > 0 || p.dodgeTimer > 0 || p.dead) { p.charging = false; return; }
        p.chargeTime = Math.min(1.2, p.chargeTime + dt);
        if (!LD.Engine.isDown('heavy') || p.chargeTime >= 1.2) {
            p.charging = false;
            startAttack(p.chargeTime >= 0.45 && p.stamina >= getWeaponCategory().stam * 2 ? 'charged' : 'heavy');
        }
    }

    function updatePlayerAttack(dt) {
        const p = LD.Player;
        p.attackTimer -= dt;

        // Trigger active hit frames midway through swing
        if (!p.attackHitDone && p.attackTimer <= p.attackDuration * 0.55) {
            p.attackHitDone = true;
            executeAttackHit();
        }

        if (p.attackTimer <= 0) {
            p.attackState = null;
        }
    }

    function rollDamage(mult = 1) {
        const p = LD.Player;
        const eq = LD.Inventory.getEquipmentBonuses();
        let lowHpMult = (eq.uniqueEffects.has('blood_counter') && p.hp <= p.maxHp * 0.5) ? 1.35 : 1.0;
        const isCrit = Math.random() * 100 < p.crit;
        const raw = p.atk * mult * lowHpMult * (isCrit ? (eq.uniqueEffects.has('abyss_light') ? 1.95 : 1.75) : 1.0);
        return { dmg: Math.max(1, Math.round(raw)), isCrit };
    }

    function executeAttackHit() {
        const p = LD.Player;
        const wItem = getWeaponItem();
        const cat = getWeaponCategory();
        const mode = p.attackState;
        const eq = LD.Inventory.getEquipmentBonuses();

        let mult = 1.0;
        if (mode === 'light' || mode === 'up_slash') mult = p.comboStep === 3 ? 1.35 : (p.comboStep === 2 ? 1.15 : 1.0);
        else if (mode === 'heavy') mult = 1.75 * (eq.uniqueEffects.has('charged_poise') ? 1.25 : 1);
        else if (mode === 'air' || mode === 'pogo') mult = 1.25;
        else if (mode === 'dash_slash') mult = 1.4;
        else if (mode === 'special' || mode === 'air_spin') mult = 2.05;
        else if (mode === 'charged') mult = 3.0 * (eq.uniqueEffects.has('charged_poise') ? 1.25 : 1);
        else if (mode === 'riposte') mult = 2.6;
        if (p.attackKind === 'resonant') mult *= 1.35;
        if (p.comboName === 'DAWN CLEAVE') mult *= 1.4;

        // Spinning Aerial Attack
        if (mode === 'air_spin') {
            areaAttack(p.x + p.w / 2, p.y + p.h / 2, 115, Math.round(p.atk * mult), true);
            LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#f5b942', 16, 180);
            return;
        }

        // Royal Signet combo wave
        if (eq.uniqueEffects.has('royal_aura') && (p.comboStep === 3 || p.comboName === 'DAWN CLEAVE')) {
            LD.Engine.spawnProjectile({
                team: 'player', x: p.x + p.w / 2, y: p.y + p.h * 0.4,
                vx: p.facing * 560, vy: 0, r: 8, dmg: Math.round(p.atk * 1.15), color: '#facc15', life: 0.7, pierce: true
            });
        }

        // Ranged weapons (Bow / Magical Staff)
        if ((cat.style === 'projectile' || cat.style === 'orb') && mode !== 'pogo') {
            const count = mode === 'special' ? 3 : 1;
            for (let i = 0; i < count; i++) {
                const { dmg, isCrit } = rollDamage(mult * (mode === 'special' ? 0.65 : 1));
                const spreadY = count > 1 ? (i - 1) * 75 : 0;
                LD.Engine.spawnProjectile({
                    x: p.x + p.w / 2 + p.facing * 20,
                    y: p.y + p.h * 0.42,
                    vx: p.facing * (cat.style === 'projectile' ? 680 : 470),
                    vy: spreadY,
                    r: cat.style === 'orb' ? 9 : 5,
                    dmg,
                    isCrit,
                    damageKind: p.attackKind,
                    burn: eq.uniqueEffects.has('burn_arrows'),
                    team: 'player',
                    life: 1.1,
                    color: wItem.id === 'nyx_voidstaff' ? '#a76df2' : '#f5b942'
                });
            }
            return;
        }

        // Melee hitbox (supports Forward, Upward, Downward Pogo, Dash Slash)
        const range = mode === 'special' ? cat.range * 1.3 : (mode === 'dash_slash' ? cat.range * 1.25 : cat.range);
        let hx = p.facing > 0 ? p.x + p.w * 0.4 : p.x + p.w * 0.6 - range;
        let hy = p.y - 8;
        let hw = range;
        let hh = p.h + 16;
        if (mode === 'up_slash') {
            hx = p.x - 18;
            hy = p.y - range * 0.75;
            hw = p.w + 36;
            hh = range * 0.85;
        } else if (mode === 'pogo') {
            hx = p.x - 16;
            hy = p.y + p.h * 0.45;
            hw = p.w + 32;
            hh = Math.max(54, range * 0.8);
        }

        if (LD.World.breakWallsInRadius && ['heavy', 'charged', 'special'].includes(mode)) {
            LD.World.breakWallsInRadius(hx + hw / 2, hy + hh / 2, 70, false);
        }

        let landed = false;
        for (const en of LD.Enemies.list) {
            if (en.dead || en.spared) continue;
            if (LD.Engine.rectOverlap(hx, hy, hw, hh, en.x, en.y, en.w, en.h)) {
                const { dmg, isCrit } = rollDamage(mult);
                damageEnemy(en, dmg, p.facing, isCrit, eq.uniqueEffects.has('burn_arrows'), cat.knock, p.attackKind);
                landed = true;
            }
        }
        if (LD.Bosses.active && !LD.Bosses.active.dead) {
            const b = LD.Bosses.active;
            if (LD.Engine.rectOverlap(hx, hy, hw, hh, b.x, b.y, b.w, b.h)) {
                const { dmg, isCrit } = rollDamage(mult);
                LD.Bosses.damage(dmg, isCrit);
                landed = true;
            }
        }
        // Pogo bounce off spike hazards (Hollow Knight pogo!)
        if (mode === 'pogo' && !landed) {
            for (const hz of (LD.World.region?.hazards || [])) {
                if ((hz.type === 'spikes' || hz.type === 'thorns') && LD.Engine.rectOverlap(hx, hy, hw, hh, hz.x, hz.y, hz.w, hz.h)) {
                    p.pogoBounce();
                    LD.Engine.spawnBurst(hx + hw / 2, hz.y, '#7dd3fc', 8, 120);
                    landed = true;
                    break;
                }
            }
        } else if (mode === 'pogo' && landed) {
            p.pogoBounce();
        }

        if (landed) {
            LD.Engine.hitstop(mode === 'heavy' || mode === 'special' ? 0.05 : 0.025);
            LD.Engine.addShake(mode === 'heavy' ? 5 : 2.5, 0.1);
            if (eq.uniqueEffects.has('lifesteal_solar')) p.gainSolar(4);
        }
    }

    function areaAttack(cx, cy, radius, dmg, knock = true) {
        const isCrit = Math.random() * 100 < LD.Player.crit;
        const finalDmg = isCrit ? Math.round(dmg * 1.5) : dmg;

        for (const en of LD.Enemies.list) {
            if (en.dead || en.spared) continue;
            const d = Math.hypot((en.x + en.w / 2) - cx, (en.y + en.h / 2) - cy);
            if (d <= radius + en.w / 2) {
                const dir = (en.x + en.w / 2) >= cx ? 1 : -1;
                damageEnemy(en, finalDmg, dir, isCrit, false, knock ? 240 : 60, 'solar');
            }
        }
        if (LD.Bosses.active && !LD.Bosses.active.dead) {
            const b = LD.Bosses.active;
            const d = Math.hypot((b.x + b.w / 2) - cx, (b.y + b.h / 2) - cy);
            if (d <= radius + b.w / 2) {
                LD.Bosses.damage(finalDmg, isCrit);
            }
        }
    }

    function damageEnemy(en, dmg, dir, isCrit = false, burn = false, knock = 150, kind = 'physical') {
        if (en.dead || en.spared) return;
        const weakness = LD.EnemyTactics.profile(en.type).weakness;
        const vulnerable = weakness === kind;
        const breaksGuard = kind === 'heavy' || kind === 'parry';
        const finalDmg = Math.max(1, Math.round(dmg * (vulnerable ? 1.5 : 1) * (en.scannedTimer > 0 ? 1.15 : 1) * (en.shielded && !breaksGuard ? 0.45 : 1)));
        if (breaksGuard) { en.shielded = false; en.stunTimer = kind === 'parry' ? 0.9 : 0.45; }
        if (vulnerable) LD.Engine.spawnText(en.x + en.w / 2, en.y - 28, 'WEAKNESS!', '#7de1ed', 13);
        en.hp -= finalDmg;
        LD.Enemies.recordDamageAfterAct(en, finalDmg);
        en.hurtTimer = 0.18;
        en.vx = dir * knock;
        en.vy = -90;
        if (burn) en.burnTimer = 3.0;

        const eq = LD.Inventory.getEquipmentBonuses();
        if (eq.uniqueEffects.has('void_drain') && isCrit) LD.Player.heal(6);
        if (eq.uniqueEffects.has('echo_strike') && isCrit) LD.Player.gainSolar(6);

        LD.Audio.playSFX(isCrit ? 'crit' : 'hit');
        LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h / 2, isCrit ? '#ffbe42' : '#ff6b6b', isCrit ? 12 : 7, 140);
        LD.Engine.spawnText(en.x + en.w / 2, en.y - 10, isCrit ? `${finalDmg}!` : `${finalDmg}`, isCrit ? '#ffbe42' : '#fff', isCrit ? 18 : 14);
        LD.Player.gainSolar(3);

        if (en.hp <= 0) {
            LD.Enemies.kill(en);
        }
    }

    return {
        getWeaponItem,
        getWeaponCategory,
        startCharge,
        updateCharge,
        startAttack,
        updatePlayerAttack,
        areaAttack,
        damageEnemy
    };
})();
