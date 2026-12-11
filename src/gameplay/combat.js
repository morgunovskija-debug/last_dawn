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
        const cat = getWeaponCategory();
        const stamCost = mode === 'heavy' ? cat.stam * 1.6 : (mode === 'special' ? cat.stam * 1.8 : cat.stam);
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
        p.attackHitDone = false;
        p.attackDuration = mode === 'heavy' ? cat.heavyTime : (mode === 'special' ? cat.heavyTime * 0.85 : cat.speed);
        p.attackTimer = p.attackDuration;

        if (mode === 'light') {
            p.comboStep = (p.comboStep % 3) + 1;
            p.comboResetTimer = 0.85;
        } else {
            p.comboStep = 0;
        }

        LD.Audio.playSFX(cat.style === 'projectile' || cat.style === 'orb' ? 'bow' : (mode === 'heavy' ? 'heavy' : 'swing'));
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
        const isCrit = Math.random() * 100 < p.crit;
        const raw = p.atk * mult * (isCrit ? 1.75 : 1.0);
        return { dmg: Math.max(1, Math.round(raw)), isCrit };
    }

    function executeAttackHit() {
        const p = LD.Player;
        const wItem = getWeaponItem();
        const cat = getWeaponCategory();
        const mode = p.attackState;
        const eq = LD.Inventory.getEquipmentBonuses();

        let mult = 1.0;
        if (mode === 'light') mult = p.comboStep === 3 ? 1.35 : (p.comboStep === 2 ? 1.15 : 1.0);
        else if (mode === 'heavy') mult = 1.75;
        else if (mode === 'air') mult = 1.25;
        else if (mode === 'special') mult = 2.05;

        // Ranged weapons (Bow / Magical Staff)
        if (cat.style === 'projectile' || cat.style === 'orb') {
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
                    burn: eq.uniqueEffects.has('burn_arrows'),
                    team: 'player',
                    life: 1.1,
                    color: wItem.id === 'nyx_voidstaff' ? '#a76df2' : '#f5b942'
                });
            }
            return;
        }

        // Melee hitbox
        const range = mode === 'special' ? cat.range * 1.3 : cat.range;
        const hx = p.facing > 0 ? p.x + p.w * 0.4 : p.x + p.w * 0.6 - range;
        const hy = p.y - 8;
        const hw = range;
        const hh = p.h + 16;

        let landed = false;
        for (const en of LD.Enemies.list) {
            if (en.dead || en.spared) continue;
            if (LD.Engine.rectOverlap(hx, hy, hw, hh, en.x, en.y, en.w, en.h)) {
                const { dmg, isCrit } = rollDamage(mult);
                damageEnemy(en, dmg, p.facing, isCrit, eq.uniqueEffects.has('burn_arrows'), cat.knock);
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
                damageEnemy(en, finalDmg, dir, isCrit, false, knock ? 240 : 60);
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

    function damageEnemy(en, dmg, dir, isCrit = false, burn = false, knock = 150) {
        const finalDmg = en.shielded ? Math.max(1, Math.round(dmg * 0.45)) : dmg;
        en.hp -= finalDmg;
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
        startAttack,
        updatePlayerAttack,
        areaAttack,
        damageEnemy
    };
})();
