window.LD = window.LD || {};

LD.Player = (() => {
    const ABILITIES = [
        { id: 'solar_burst',   name: 'Solar Burst',       cost: 22, desc: 'Releases a radial solar shockwave dealing heavy damage.' },
        { id: 'energy_absorb', name: 'Energy Absorption', cost: 12, desc: 'Absorbs nearby projectiles & flares into HP and Solar.' },
        { id: 'ancient_pulse', name: 'Ancient Pulse',     cost: 15, desc: 'Activates ancient mechanisms and stuns constructs.' },
        { id: 'solar_dash',    name: 'Solar Dash',        cost: 18, desc: 'Blazing high-speed dash piercing through foes.' },
        { id: 'solar_shield',  name: 'Solar Shield',      cost: 28, desc: 'Creates a golden barrier (-60% damage taken for 6s).' },
        { id: 'light_manip',   name: 'Light Manipulation',cost: 24, desc: 'Fires a piercing solar beam that activates prisms.' }
    ];

    const p = {
        x: 100, y: 440, w: 32, h: 56,
        vx: 0, vy: 0,
        facing: 1,
        onGround: false,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        dodgeTimer: 0,
        dodgeCooldown: 0,
        invulnTimer: 0,
        blocking: false,
        parryWindow: 0,
        attackState: null,
        attackTimer: 0,
        attackDuration: 0,
        attackHitDone: false,
        comboStep: 0,
        comboResetTimer: 0,
        hurtTimer: 0,
        healTimer: 0,
        interactTimer: 0,
        resonatorTimer: 0,
        absorbTimer: 0,
        shieldTimer: 0,
        dead: false,
        charging: false, chargeTime: 0, riposteTimer: 0, resonantTimer: 0,
        attackChain: [], comboName: '', comboDisplayTimer: 0,
        airJumpsLeft: 0, airDashUsed: false, wallDir: 0, onIcy: false,
        crystalDashCharging: false, crystalDashCharge: 0, crystalDashTimer: 0, crystalDashDir: 1,
        shadowPhaseTimer: 0, gravityFlipTimer: 0, groundSlamming: false,
        secondWindUsedRegion: null,
        unlockedMovement: [],

        // Base & Computed Stats
        level: 1,
        xp: 0,
        xpNext: 100,
        skillPoints: 0,
        skills: { vigor: 0, mastery: 0, resonatorFlow: 0, ironWill: 0 },

        hp: 120, maxHp: 120,
        stamina: 100, maxStamina: 100,
        solar: 60, maxSolar: 100,
        atk: 14, def: 4, speed: 270, crit: 8,

        unlockedAbilities: ['solar_burst', 'energy_absorb', 'ancient_pulse'],
        activeAbilityIdx: 0,
        animTime: 0
    };

    function resetMotion() {
        p.charging = false; p.chargeTime = 0; p.attackChain = []; p.comboName = '';
        p.vx = 0; p.vy = 0;
        p.onGround = false;
        p.blocking = false;
        p.attackState = null;
        p.attackHitDone = false;
        p.comboStep = 0;
        p.wallDir = 0;
        p.airDashUsed = false;
        p.crystalDashCharging = false;
        p.crystalDashCharge = 0;
        p.groundSlamming = false;
        for (const key of Object.keys(p)) {
            if (key.endsWith('Timer') || key === 'dodgeCooldown' || key === 'parryWindow' || key === 'attackDuration') p[key] = 0;
        }
    }

    function reset() {
        resetMotion();
        p.x = 100; p.y = 440; p.vx = 0; p.vy = 0;
        p.facing = 1; p.onGround = false; p.dead = false;
        p.level = 1; p.xp = 0; p.xpNext = 100; p.skillPoints = 0;
        p.skills = { vigor: 0, mastery: 0, resonatorFlow: 0, ironWill: 0 };
        p.unlockedAbilities = ['solar_burst', 'energy_absorb', 'ancient_pulse'];
        p.unlockedMovement = [];
        p.secondWindUsedRegion = null;
        p.activeAbilityIdx = 0;
        p.shieldTimer = 0;
        recalcStats();
        p.hp = p.maxHp; p.stamina = p.maxStamina; p.solar = 60;
    }

    function hasMovement(id) {
        return p.unlockedMovement.includes(id);
    }

    function unlockMovement(id, label) {
        if (!p.unlockedMovement.includes(id)) {
            p.unlockedMovement.push(id);
            LD.Audio.playSFX('levelup');
            LD.UI.toast(`Movement Unlocked: ${label || id}!`);
        }
    }

    function pogoBounce() {
        const eq = LD.Inventory.getEquipmentBonuses();
        const boost = eq.uniqueEffects.has('pogo_master') ? 1.25 : 1.0;
        p.vy = -520 * boost;
        p.airDashUsed = false;
        if (eq.uniqueEffects.has('pogo_master') || hasMovement('double_jump')) {
            const extra = (hasMovement('double_jump') ? 1 : 0) + (eq.uniqueEffects.has('phoenix_jump') ? 1 : 0);
            p.airJumpsLeft = Math.max(p.airJumpsLeft, extra);
        }
        LD.Audio.playSFX('jump');
    }

    const SKILL_MAX_RANK = 5;
    const SKILL_SHARD_COSTS = [25, 50, 85, 130, 190];

    function getSkillUpgradeCost(skillId) {
        const rank = p.skills[skillId] || 0;
        return rank >= SKILL_MAX_RANK ? null : SKILL_SHARD_COSTS[rank];
    }

    function recalcStats() {
        const eq = LD.Inventory.getEquipmentBonuses();
        const hq = LD.World.state.hqLevels;
        const allyArgos = LD.World.state.flags.argos_ally && LD.World.state.allyTrust.argos >= 40 ? 4 : 0;

        p.maxHp = 110 + (p.level - 1) * 15 + p.skills.vigor * 35 + hq.medical * 45 + eq.hpMax;
        p.maxStamina = 100 + (p.level - 1) * 5 + hq.training * 25 + eq.stamMax;
        p.maxSolar = 100 + p.skills.resonatorFlow * 30 + hq.research * 25 + eq.solarMax;
        p.atk = 10 + (p.level - 1) * 2 + p.skills.mastery * 7 + hq.workshop * 10 + eq.atk;
        p.def = 2 + (p.level - 1) + p.skills.ironWill * 5 + hq.defenses * 6 + allyArgos + eq.def;
        p.speed = 265 + eq.spd;
        p.crit = Math.min(85, 6 + p.skills.mastery * 4 + hq.training * 6 + eq.crit);

        p.hp = Math.min(p.hp, p.maxHp);
        p.stamina = Math.min(p.stamina, p.maxStamina);
        p.solar = Math.min(p.solar, p.maxSolar);
    }

    function fullRestore() {
        resetMotion();
        recalcStats();
        p.hp = p.maxHp;
        p.stamina = p.maxStamina;
        p.solar = p.maxSolar;
        p.dead = false;
    }

    function gainXP(amount) {
        const archiveBonus = 1 + (LD.World.state.hqLevels.archive || 0) * 0.15;
        const prismBonus = LD.Inventory.getEquipmentBonuses().uniqueEffects.has('chrono_xp') ? 1.2 : 1.0;
        p.xp += Math.round(amount * archiveBonus * prismBonus);
        while (p.xp >= p.xpNext) {
            p.xp -= p.xpNext;
            p.level++;
            p.skillPoints += 2;
            p.xpNext = Math.round(p.xpNext * 1.38);
            recalcStats();
            p.hp = p.maxHp;
            p.stamina = p.maxStamina;
            LD.Audio.playSFX('levelup');
            LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#f5b942', 22, 190);
            LD.UI.toast(`Level Up! Reached Level ${p.level} (+2 Skill Points)`);
        }
    }

    function upgradeSkill(skillId) {
        if (p.skillPoints <= 0 || !(skillId in p.skills)) return false;
        const shardCost = getSkillUpgradeCost(skillId);
        if (shardCost === null) {
            LD.UI.toast('Skill already at Max Rank (5/5)!');
            return false;
        }
        if (LD.Inventory.shards < shardCost) {
            LD.UI.toast(`Need ${shardCost} Solar Shards to upgrade this skill!`);
            return false;
        }
        LD.Inventory.addShards(-shardCost);
        p.skillPoints--;
        p.skills[skillId]++;
        recalcStats();
        LD.Audio.playSFX('levelup');
        return true;
    }

    function unlockAbility(abId) {
        if (!p.unlockedAbilities.includes(abId)) {
            p.unlockedAbilities.push(abId);
            const info = ABILITIES.find(a => a.id === abId);
            LD.UI.toast(`Solar Resonator Unlocked: ${info ? info.name : abId}!`);
        }
    }

    function selectAbility(idx) {
        const ab = ABILITIES[idx];
        if (!ab) return;
        if (!p.unlockedAbilities.includes(ab.id)) {
            LD.UI.toast(`${ab.name} is not unlocked yet!`);
            return;
        }
        p.activeAbilityIdx = idx;
        LD.Audio.playSFX('ui');
    }

    function heal(amount) {
        p.hp = Math.min(p.maxHp, p.hp + amount);
        p.healTimer = 0.35;
        LD.Engine.spawnText(p.x + p.w / 2, p.y - 10, `+${amount}`, '#54d68c');
    }

    function gainSolar(amount) {
        p.solar = Math.min(p.maxSolar, p.solar + amount);
    }

    function useQuickPotion() {
        if (p.dead || LD.Engine.state.mode !== 'playing') return;
        const idx = LD.Inventory.items.findIndex(i => i.id === 'greater_potion' || i.id === 'healing_potion');
        if (idx === -1) {
            LD.UI.toast('No healing potions left!');
            return;
        }
        LD.Inventory.useItem(idx);
    }

    function castResonator() {
        if (p.dead || LD.Engine.state.mode !== 'playing') return;
        const ab = ABILITIES[p.activeAbilityIdx];
        if (!ab || !p.unlockedAbilities.includes(ab.id)) return;
        const costMult = Math.max(0.5, 1 - (LD.World.state.hqLevels.research * 0.1));
        const resDmgMult = 1 + (p.skills.resonatorFlow || 0) * 0.06;
        const cost = Math.round(ab.cost * costMult);
        if (p.solar < cost) {
            LD.Engine.spawnText(p.x + p.w / 2, p.y - 12, 'Low Solar!', '#ff9d76', 13);
            return;
        }
        p.solar -= cost;
        p.resonatorTimer = 0.32;
        p.resonantTimer = 1.6;
        LD.Audio.playSFX('solar');

        if (ab.id === 'solar_burst') {
            LD.Engine.addShake(7, 0.2);
            LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#f5b942', 26, 260);
            LD.Combat.areaAttack(p.x + p.w / 2, p.y + p.h / 2, 130, Math.round(p.atk * 2.1 * resDmgMult), true);
        } else if (ab.id === 'energy_absorb') {
            p.absorbTimer = 1.6;
            LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#48c9e8', 14, 120);
        } else if (ab.id === 'ancient_pulse') {
            LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#48c9e8', 22, 220);
            const reg = LD.World.region;
            for (const m of (reg?.mechanisms || [])) {
                const position = LD.World.getObjectBounds(m, 'mechanism');
                if (Math.hypot((p.x + p.w / 2) - position.x, (p.y + p.h / 2) - position.y) < 160) {
                    LD.World.activateMechanism(m);
                }
            }
            LD.Combat.areaAttack(p.x + p.w / 2, p.y + p.h / 2, 140, Math.round(p.atk * 1.2 * resDmgMult), true);
        } else if (ab.id === 'solar_dash') {
            p.dodgeTimer = 0.24;
            p.invulnTimer = 0.32;
            p.vx = p.facing * 680;
            LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#ffbe42', 18, 200);
            LD.Combat.areaAttack(p.x + p.w / 2 + p.facing * 50, p.y + p.h / 2, 95, Math.round(p.atk * 1.6 * resDmgMult), false);
        } else if (ab.id === 'solar_shield') {
            p.shieldTimer = 6.0;
            LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#fff3b0', 18, 150);
        } else if (ab.id === 'light_manip') {
            LD.Engine.spawnProjectile({
                x: p.x + p.w / 2 + p.facing * 18,
                y: p.y + p.h * 0.42,
                vx: p.facing * 720,
                vy: 0,
                r: 9,
                dmg: Math.round(p.atk * 1.9 * resDmgMult),
                team: 'player',
                pierce: true,
                damageKind: 'solar',
                burn: true,
                life: 1.0,
                color: '#fff3b0'
            });
        }
    }

    function takeDamage(rawDmg, knockDir = 1) {
        if (p.dead || p.invulnTimer > 0 || p.shadowPhaseTimer > 0) return;

        const eq = LD.Inventory.getEquipmentBonuses();
        // Parry check
        if (p.blocking && p.parryWindow > 0) {
            LD.Audio.playSFX('parry');
            LD.Engine.hitstop(0.08);
            LD.Engine.spawnBurst(p.x + p.w / 2 + p.facing * 18, p.y + p.h / 2, '#fff3b0', 16, 200);
            LD.Engine.spawnText(p.x + p.w / 2, p.y - 16, 'PARRY!', '#fff3b0', 16);
            p.gainSolar(15);
            p.stamina = Math.min(p.maxStamina, p.stamina + 20);
            p.riposteTimer = 1.2;
            p.charging = false;
            if (eq.uniqueEffects.has('kill_siphon')) p.heal(8);
            if (eq.uniqueEffects.has('blood_counter')) {
                LD.Combat.areaAttack(p.x + p.w / 2 + p.facing * 35, p.y + p.h / 2, 100, Math.round(p.atk * 2.2), true);
                LD.Engine.spawnText(p.x + p.w / 2, p.y - 44, 'BLOOD COUNTER!', '#f43f5e', 14);
            } else {
                LD.Engine.spawnText(p.x + p.w / 2, p.y - 30, 'J: RIPOSTE', '#76dfeb', 14);
            }
            return;
        }

        let dmg = Math.max(1, rawDmg - Math.floor(p.def * 0.65));
        if (p.blocking) {
            dmg = Math.max(1, Math.round(dmg * 0.3));
            p.stamina = Math.max(0, p.stamina - 12);
        }
        if (p.shieldTimer > 0) dmg = Math.max(1, Math.round(dmg * 0.4));

        p.hp = Math.max(0, p.hp - dmg);
        if (p.hp <= 0 && eq.uniqueEffects.has('second_wind') && p.secondWindUsedRegion !== LD.World.state.currentRegionId) {
            p.secondWindUsedRegion = LD.World.state.currentRegionId;
            p.hp = Math.max(1, Math.round(p.maxHp * 0.3));
            p.invulnTimer = 1.4;
            LD.Combat.areaAttack(p.x + p.w / 2, p.y + p.h / 2, 150, Math.round(p.atk * 2.4), true);
            LD.Engine.spawnText(p.x + p.w / 2, p.y - 24, 'SANCTUARY OATH!', '#fde047', 16);
            LD.Audio.playSFX('levelup');
            return;
        }
        p.hurtTimer = 0.25;
        p.invulnTimer = 0.65;
        if (!(eq.uniqueEffects.has('charged_poise') && p.charging)) {
            p.vx = knockDir * 210;
            p.vy = -170;
        }

        LD.Audio.playSFX('hurt');
        LD.Engine.addShake(6, 0.16);
        LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#e95b68', 10, 140);
        LD.Engine.spawnText(p.x + p.w / 2, p.y - 12, `-${dmg}`, '#ff5c6c', 16);

        if (p.hp <= 0) {
            p.dead = true;
            p.deathStarted = p.animTime;
        }
    }

    function update(dt) {
        p.animTime += dt;
        if (p.dead) {
            if (p.animTime - p.deathStarted >= 0.9) LD.UI.openDeathModal();
            return;
        }

        // Passive regens
        p.stamina = Math.min(p.maxStamina, p.stamina + (p.blocking ? 10 : 28) * dt);
        const hq = LD.World.state.hqLevels;
        if (hq.medical > 0 && p.hp < p.maxHp) {
            p.hp = Math.min(p.maxHp, p.hp + hq.medical * 0.5 * dt);
        }
        const eq = LD.Inventory.getEquipmentBonuses();
        const reactorSolar = (hq.reactor || 0) * 1.2;
        if (reactorSolar > 0 || eq.uniqueEffects.has('solar_regen') || LD.World.state.flags.solara_ally) {
            const baseSolar = (eq.uniqueEffects.has('solar_regen') || LD.World.state.flags.solara_ally) ? 2.5 : 0;
            p.solar = Math.min(p.maxSolar, p.solar + (baseSolar + reactorSolar) * dt);
        }

        // Timers
        if (p.coyoteTimer > 0) p.coyoteTimer -= dt;
        if (p.jumpBufferTimer > 0) p.jumpBufferTimer -= dt;
        if (p.dodgeTimer > 0) p.dodgeTimer -= dt;
        if (p.dodgeCooldown > 0) p.dodgeCooldown -= dt;
        if (p.invulnTimer > 0) p.invulnTimer -= dt;
        if (p.parryWindow > 0) p.parryWindow -= dt;
        if (p.hurtTimer > 0) p.hurtTimer -= dt;
        if (p.healTimer > 0) p.healTimer -= dt;
        if (p.interactTimer > 0) p.interactTimer -= dt;
        if (p.resonatorTimer > 0) p.resonatorTimer -= dt;
        if (p.absorbTimer > 0) p.absorbTimer -= dt;
        if (p.shieldTimer > 0) p.shieldTimer -= dt;
        if (p.shadowPhaseTimer > 0) p.shadowPhaseTimer -= dt;
        if (p.gravityFlipTimer > 0) p.gravityFlipTimer -= dt;
        if (p.crystalDashTimer > 0) p.crystalDashTimer -= dt;
        if (p.riposteTimer > 0) p.riposteTimer -= dt;
        if (p.resonantTimer > 0) p.resonantTimer -= dt;
        if (p.comboDisplayTimer > 0) p.comboDisplayTimer -= dt;
        if (p.comboResetTimer > 0) {
            p.comboResetTimer -= dt;
            if (p.comboResetTimer <= 0) p.comboStep = 0;
        }
        if (eq.uniqueEffects.has('mercy_boost') && !p.attackState && Math.abs(p.vx) > 20 && p.hp < p.maxHp) {
            p.hp = Math.min(p.maxHp, p.hp + 2.2 * dt);
        }

        // Controls
        const E = LD.Engine;
        if (E.wasPressed('interact')) LD.World.interact();
        if (E.state.mode !== 'playing') return;
        if (E.wasPressed('talk')) {
            if (!LD.Bosses.openTalk()) {
                if (!LD.Enemies.openTalkNearest()) {
                    LD.UI.toast('No enemy or boss nearby to Talk [T] to.');
                }
            }
            return;
        }
        if (E.wasPressed('heal')) useQuickPotion();
        if (E.wasPressed('switchWeapon')) LD.Inventory.cycleWeapon();
        if (E.wasPressed('resonator')) castResonator();
        if (E.wasPressed('artifact') && LD.Artifacts) LD.Artifacts.useActive();
        if (E.wasPressed('cycleArtifact') && LD.Artifacts) LD.Artifacts.cycleActive();
        if (E.wasPressed('pip')) LD.Companions.assist('pip');
        if (E.wasPressed('bzz7')) LD.Companions.assist('bzz7');

        // Block & Parry
        const wasBlocking = p.blocking;
        p.blocking = E.isDown('block') && p.dodgeTimer <= 0 && !p.attackState && !p.charging && p.stamina > 5;
        if (p.blocking && !wasBlocking) p.parryWindow = 0.22;

        // Dodge / Air Dash / Shadow Dash / Storm Pendant / Ember Spurs
        const canDash = (p.onGround || !p.airDashUsed) && p.dodgeCooldown <= 0 && p.stamina >= 18;
        if (E.wasPressed('dodge') && canDash) {
            p.stamina -= 18;
            p.dodgeTimer = 0.22;
            p.dodgeCooldown = eq.uniqueEffects.has('chrono_xp') ? 0.34 : 0.45;
            if (!p.onGround) p.airDashUsed = true;
            if (hasMovement('shadow_dash')) p.shadowPhaseTimer = Math.max(p.shadowPhaseTimer, 0.26);
            p.invulnTimer = Math.max(p.invulnTimer, eq.uniqueEffects.has('shadow_evade') ? 0.38 : 0.28);
            p.attackState = null;
            p.charging = false;
            p.vx = p.facing * 540;
            p.vy = 0;
            LD.Audio.playSFX('dodge');
            LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, hasMovement('shadow_dash') ? '#a855f7' : '#9aa3bd', 8, 110);
            if (eq.uniqueEffects.has('lightning_dash')) {
                const tier = LD.Inventory.getArtifactTier('art_storm_pendant');
                LD.Combat.areaAttack(p.x + p.w / 2 + p.facing * 32, p.y + p.h / 2, 110, Math.round(p.atk * (1.2 + tier * 0.25)), true);
                LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#fde047', 12, 180);
                LD.World.activateNearResonance(p.x + p.w / 2, p.y + p.h / 2, 140);
            }
            if (eq.uniqueEffects.has('dash_burn')) {
                for (const en of (LD.Enemies.list || [])) {
                    if (!en.dead && Math.hypot(en.x - p.x, en.y - p.y) < 110) en.burnTimer = 3.0;
                }
            }
        }

        // Crystal Dash [X]
        if (hasMovement('crystal_dash') && E.isDown('crystalDash') && p.dodgeTimer <= 0 && p.crystalDashTimer <= 0) {
            p.crystalDashCharging = true;
            p.crystalDashCharge += dt;
            p.vx *= 0.6;
            p.vy = Math.min(p.vy, 30);
            if (p.crystalDashCharge >= 0.42) {
                p.crystalDashCharging = false;
                p.crystalDashCharge = 0;
                p.crystalDashTimer = 0.85;
                p.crystalDashDir = p.facing;
                LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#38bdf8', 18, 210);
                LD.Audio.playSFX('dodge');
            }
        } else if (p.crystalDashCharging && !E.isDown('crystalDash')) {
            p.crystalDashCharging = false;
            p.crystalDashCharge = 0;
        }
        if (p.crystalDashTimer > 0) {
            p.vx = p.crystalDashDir * 820;
            p.vy = 0;
            LD.World.breakWallsInRadius(p.x + p.w / 2 + p.crystalDashDir * 24, p.y + p.h / 2, 56, false);
            if (E.wasPressed('jump') || E.wasPressed('light')) p.crystalDashTimer = 0;
        }

        // Directional & Aerial Attacks
        if (!p.attackState && !p.charging && !p.blocking) {
            if (E.wasPressed('light')) {
                if (p.dodgeTimer > 0) LD.Combat.startAttack('dash_slash');
                else if (E.isDown('up')) LD.Combat.startAttack('up_slash');
                else if (!p.onGround && E.isDown('down')) LD.Combat.startAttack('pogo');
                else LD.Combat.startAttack(p.onGround ? 'light' : 'air');
            } else if (E.wasPressed('heavy') && p.dodgeTimer <= 0) {
                if (!p.onGround && E.isDown('down')) {
                    p.groundSlamming = true;
                    p.vy = 780;
                    LD.Combat.startAttack('air');
                } else {
                    LD.Combat.startCharge();
                }
            } else if (E.wasPressed('special') && p.dodgeTimer <= 0) {
                LD.Combat.startAttack(p.onGround ? 'special' : 'air_spin');
            }
        }
        LD.Combat.updateCharge(dt);
        if (p.attackState) {
            LD.Combat.updatePlayerAttack(dt);
        }

        // Horizontal movement with smooth accel/decel, air control & icy traction
        if (p.dodgeTimer <= 0 && p.hurtTimer <= 0 && p.crystalDashTimer <= 0 && !p.crystalDashCharging) {
            const moveDir = (E.isDown('right') ? 1 : 0) - (E.isDown('left') ? 1 : 0);
            if (moveDir !== 0 && !p.attackState) p.facing = moveDir;
            const targetVx = moveDir * (p.charging ? p.speed * 0.2 : p.blocking ? p.speed * 0.45 : (p.attackState ? p.speed * 0.45 : p.speed));
            const icy = p.onGround && p.onIcy && !eq.uniqueEffects.has('ice_grip');
            const accel = icy ? 460 : (p.onGround ? 2200 : (eq.uniqueEffects.has('wall_climb') ? 1750 : 1480));
            if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
            else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);
        }

        // Wall Slide & Wall Climb
        if (!p.onGround && p.wallDir !== 0 && p.dodgeTimer <= 0 && p.crystalDashTimer <= 0) {
            if (hasMovement('wall_climb') && E.isDown('up')) {
                p.vy = -210;
            } else if ((hasMovement('wall_jump') || hasMovement('wall_climb')) && p.vy > 110) {
                p.vy = 110;
            }
        }

        // Jump buffering, Coyote Time, Super Jump, Wall Jump & Double/Phoenix Air Jump
        if (E.wasPressed('jump')) p.jumpBufferTimer = 0.14;
        if (p.jumpBufferTimer > 0 && p.dodgeTimer <= 0) {
            if (p.coyoteTimer > 0) {
                const isSuper = hasMovement('super_jump') && E.isDown('up');
                p.vy = p.gravityFlipTimer > 0 ? 590 : (isSuper ? -780 : -590);
                p.onGround = false;
                p.coyoteTimer = 0;
                p.jumpBufferTimer = 0;
                if (isSuper) LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h, '#fde047', 12, 160);
                LD.Audio.playSFX('jump');
            } else if (p.wallDir !== 0 && (hasMovement('wall_jump') || hasMovement('wall_climb'))) {
                p.vy = -570;
                p.vx = -p.wallDir * 330;
                p.facing = -p.wallDir;
                p.jumpBufferTimer = 0;
                p.airDashUsed = false;
                LD.Engine.spawnBurst(p.x + (p.wallDir > 0 ? p.w : 0), p.y + p.h / 2, '#9aa3bd', 6, 90);
                LD.Audio.playSFX('jump');
            } else if (p.airJumpsLeft > 0) {
                p.airJumpsLeft--;
                p.vy = p.gravityFlipTimer > 0 ? 540 : -555;
                p.jumpBufferTimer = 0;
                if (eq.uniqueEffects.has('phoenix_jump')) {
                    LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h, '#fb923c', 14, 150);
                } else {
                    LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h, '#fff', 8, 100);
                }
                LD.Audio.playSFX('jump');
            }
        }
        if (E.wasReleased('jump') && p.vy < -220 && p.gravityFlipTimer <= 0) {
            p.vy *= 0.52;
        }

        // Hover Glide, Fast Fall & Gravity Flip
        if (p.crystalDashTimer <= 0) {
            if (p.gravityFlipTimer > 0) {
                p.vy = Math.max(-780, p.vy - 1350 * dt);
            } else {
                const fastFall = !p.onGround && E.isDown('down') ? 850 : 0;
                p.vy = Math.min(p.groundSlamming ? 980 : 950, p.vy + (1480 + fastFall) * dt);
                if (!p.onGround && p.vy > 110 && E.isDown('jump') && eq.uniqueEffects.has('hover_glide')) {
                    p.vy = 110;
                }
            }
        }
        moveAndCollide(dt);
    }

    function moveAndCollide(dt) {
        const reg = LD.World.region;
        if (!reg) return;
        const eq = LD.Inventory.getEquipmentBonuses();

        // Horizontal
        p.x += p.vx * dt;
        p.wallDir = 0;
        const allWalls = [...(reg.walls || []), ...(LD.World.getActiveBreakableWalls ? LD.World.getActiveBreakableWalls() : [])];
        for (const wall of allWalls) {
            if (LD.Engine.rectOverlap(p.x, p.y, p.w, p.h, wall.x, wall.y, wall.w, wall.h)) {
                if (p.vx > 0) { p.x = wall.x - p.w; p.wallDir = 1; }
                else if (p.vx < 0) { p.x = wall.x + wall.w; p.wallDir = -1; }
                p.vx = 0;
                p.crystalDashTimer = 0;
            }
        }
        // Arena lock during boss fight
        if (LD.Bosses.active && !LD.Bosses.active.dead && LD.Bosses.active.arena) {
            const ar = LD.Bosses.active.arena;
            p.x = Math.max(ar.minX, Math.min(ar.maxX - p.w, p.x));
        }

        // Vertical (static, moving, crumbling, temporary crystal & revealed invisible platforms)
        const prevBottom = p.y + p.h;
        const prevTop = p.y;
        p.y += p.vy * dt;
        const wasOnGround = p.onGround;
        p.onGround = false;
        p.onIcy = false;

        const allPlats = LD.World.getAllSolidPlatforms ? LD.World.getAllSolidPlatforms() : (reg.platforms || []);
        for (const pl of allPlats) {
            const horiz = p.x + p.w > pl.x && p.x < pl.x + pl.w;
            if (!horiz) continue;
            if (pl.oneWay) {
                if (p.vy >= 0 && prevBottom <= pl.y + 10 && p.y + p.h >= pl.y) {
                    p.y = pl.y - p.h;
                    p.vy = 0;
                    p.onGround = true;
                    p.onIcy = !!pl.icy;
                    if (pl._crumbleRef) LD.World.triggerCrumble(pl._crumbleRef);
                    if (pl._dx) p.x += pl._dx;
                }
            } else {
                if (LD.Engine.rectOverlap(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h)) {
                    if (p.vy >= 0) {
                        p.y = pl.y - p.h;
                        p.vy = 0;
                        p.onGround = true;
                        p.onIcy = !!pl.icy;
                        if (pl._dx) p.x += pl._dx;
                    } else if (prevTop >= pl.y + pl.h - 12) {
                        p.y = pl.y + pl.h;
                        p.vy = 0;
                        if (p.gravityFlipTimer > 0) p.onGround = true;
                    }
                }
            }
        }
        p.y = Math.max(0, Math.min((reg.height || 760) - p.h, p.y));

        // Bounce Pads
        for (const bp of (reg.bouncePads || [])) {
            if (LD.Engine.rectOverlap(p.x, p.y, p.w, p.h, bp.x, bp.y, bp.w, bp.h)) {
                p.vy = -(bp.power || 780);
                p.onGround = false;
                p.airDashUsed = false;
                p.airJumpsLeft = (hasMovement('double_jump') ? 1 : 0) + (eq.uniqueEffects.has('phoenix_jump') ? 1 : 0);
                LD.Engine.spawnBurst(bp.x + bp.w / 2, bp.y, '#4ade80', 10, 140);
                LD.Audio.playSFX('jump');
            }
        }

        if (p.onGround) {
            p.coyoteTimer = 0.12;
            p.airDashUsed = false;
            p.airJumpsLeft = (hasMovement('double_jump') ? 1 : 0) + (eq.uniqueEffects.has('phoenix_jump') ? 1 : 0);
            if (!wasOnGround) {
                if (p.groundSlamming) {
                    p.groundSlamming = false;
                    LD.Combat.areaAttack(p.x + p.w / 2, p.y + p.h, 130, Math.round(p.atk * 1.9), true);
                    LD.Engine.addShake(7, 0.2);
                    LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h, '#f59e0b', 18, 220);
                    LD.Audio.playSFX('heavy');
                } else if (eq.uniqueEffects.has('phoenix_jump')) {
                    const tier = LD.Inventory.getArtifactTier('art_phoenix_heart');
                    LD.Combat.areaAttack(p.x + p.w / 2, p.y + p.h, 75 + tier * 20, Math.round(p.atk * (0.7 + tier * 0.25)), false);
                    LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h, '#fb923c', 10, 130);
                } else {
                    LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h, '#9aa3bd', 4, 60);
                }
            }
        }
    }

    function getPose() {
        if (p.dead) return 'death';
        if (p.hurtTimer > 0) return 'hurt';
        if (p.healTimer > 0) return 'heal';
        if (p.resonatorTimer > 0) return 'resonator';
        if (p.dodgeTimer > 0) return 'dodge';
        if (p.blocking) return 'block';
        if (p.attackState === 'light' || p.attackState === 'special' || p.attackState === 'riposte') return 'attack_light';
        if (p.attackState === 'heavy' || p.attackState === 'charged' || p.charging) return 'attack_heavy';
        if (p.attackState === 'air') return 'attack_air';
        if (!p.onGround) return p.vy < 0 ? 'jump' : 'fall';
        if (Math.abs(p.vx) > 25) return 'run';
        return 'idle';
    }

    function render(ctx) {
        const pose = getPose();
        const step = p.dead ? Math.min(3, Math.floor((p.animTime - (p.deathStarted ?? p.animTime)) * 6))
            : pose === 'hurt' ? Math.min(3, Math.floor((0.25 - p.hurtTimer) * 16))
            : pose === 'dodge' ? Math.min(3, Math.floor((0.24 - p.dodgeTimer) * 17))
            : p.attackState
            ? Math.min(3, Math.floor((1 - p.attackTimer / p.attackDuration) * 4))
            : Math.floor(p.animTime * (pose === 'run' ? 12 : 5)) % 4;
        const spr = LD.Sprites.getPlayerSprite(pose, p.charging ? Math.min(1, Math.floor(p.chargeTime * 3)) : step);

        ctx.save();
        if (p.invulnTimer > 0 && Math.floor(p.animTime * 20) % 2 === 0) {
            ctx.globalAlpha = 0.55;
        }
        const cx = Math.round(p.x + p.w / 2);
        const cy = Math.round(p.y + p.h);
        ctx.translate(cx, cy);
        ctx.scale(p.facing, 1);
        if (pose === 'hurt') {
            ctx.rotate(-0.12);
        } else if (pose === 'idle' || pose === 'block') {
            ctx.scale(1, 1 + Math.sin(p.animTime * 3) * 0.012);
        }
        ctx.drawImage(spr, -spr.width / 2, -spr.height);

        // Weapon slash trail visual
        if (p.attackState) {
            const cat = LD.Combat.getWeaponCategory();
            ctx.strokeStyle = p.attackState === 'heavy' ? '#ff9d76' : '#fff3b0';
            ctx.lineWidth = p.attackState === 'heavy' ? 5 : 3;
            ctx.beginPath();
            ctx.arc(14, -32, cat.range * 0.55, -0.9, 0.9);
            ctx.stroke();
        }
        ctx.restore();

        // Active Solar Shield / Absorption aura
        if (p.charging || p.riposteTimer > 0) {
            ctx.fillStyle = '#0b1528';ctx.fillRect(p.x - 8, p.y - 12, 48, 5);
            ctx.fillStyle = p.riposteTimer > 0 ? '#7ae3e9' : p.chargeTime >= 0.45 ? '#ffdc7f' : '#ba8a4c';
            ctx.fillRect(p.x - 8, p.y - 12, 48 * (p.charging ? Math.min(1, p.chargeTime / 0.45) : p.riposteTimer / 1.2), 5);
        }
        if (p.shieldTimer > 0) {
            ctx.strokeStyle = 'rgba(245, 185, 66, 0.75)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 38, 0, Math.PI * 2);
            ctx.stroke();
        }
        if (p.absorbTimer > 0) {
            ctx.strokeStyle = 'rgba(72, 201, 232, 0.85)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 42, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    return Object.assign(p, {
        ABILITIES,
        SKILL_MAX_RANK,
        getSkillUpgradeCost,
        reset,
        resetMotion,
        recalcStats,
        fullRestore,
        gainXP,
        upgradeSkill,
        unlockAbility,
        hasMovement,
        unlockMovement,
        pogoBounce,
        selectAbility,
        heal,
        gainSolar,
        useQuickPotion,
        castResonator,
        takeDamage,
        update,
        render
    });
})();
