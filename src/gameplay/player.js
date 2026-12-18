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
        p.activeAbilityIdx = 0;
        p.shieldTimer = 0;
        recalcStats();
        p.hp = p.maxHp; p.stamina = p.maxStamina; p.solar = 60;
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
        if (p.dead || p.invulnTimer > 0) return;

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
            LD.Engine.spawnText(p.x + p.w / 2, p.y - 30, 'J: RIPOSTE', '#76dfeb', 14);
            return;
        }

        let dmg = Math.max(1, rawDmg - Math.floor(p.def * 0.65));
        if (p.blocking) {
            dmg = Math.max(1, Math.round(dmg * 0.3));
            p.stamina = Math.max(0, p.stamina - 12);
        }
        if (p.shieldTimer > 0) dmg = Math.max(1, Math.round(dmg * 0.4));

        p.hp = Math.max(0, p.hp - dmg);
        p.hurtTimer = 0.25;
        p.invulnTimer = 0.65;
        p.vx = knockDir * 210;
        p.vy = -170;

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
        if (p.riposteTimer > 0) p.riposteTimer -= dt;
        if (p.resonantTimer > 0) p.resonantTimer -= dt;
        if (p.comboDisplayTimer > 0) p.comboDisplayTimer -= dt;
        if (p.comboResetTimer > 0) {
            p.comboResetTimer -= dt;
            if (p.comboResetTimer <= 0) p.comboStep = 0;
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
        if (E.wasPressed('pip')) LD.Companions.assist('pip');
        if (E.wasPressed('bzz7')) LD.Companions.assist('bzz7');

        // Block & Parry
        const wasBlocking = p.blocking;
        p.blocking = E.isDown('block') && p.dodgeTimer <= 0 && !p.attackState && !p.charging && p.stamina > 5;
        if (p.blocking && !wasBlocking) p.parryWindow = 0.22;

        // Dodge
        if (E.wasPressed('dodge') && p.dodgeCooldown <= 0 && p.stamina >= 18) {
            p.stamina -= 18;
            p.dodgeTimer = 0.22;
            p.dodgeCooldown = 0.45;
            p.invulnTimer = LD.Inventory.getEquipmentBonuses().uniqueEffects.has('shadow_evade') ? 0.38 : 0.28;
            p.attackState = null;
            p.charging = false;
            p.vx = p.facing * 520;
            LD.Audio.playSFX('dodge');
            LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h, '#9aa3bd', 6, 90);
        }

        // Attacks
        if (!p.attackState && !p.charging && p.dodgeTimer <= 0 && !p.blocking) {
            if (E.wasPressed('light')) LD.Combat.startAttack(p.onGround ? 'light' : 'air');
            else if (E.wasPressed('heavy')) LD.Combat.startCharge();
            else if (E.wasPressed('special')) LD.Combat.startAttack('special');
        }
        LD.Combat.updateCharge(dt);
        if (p.attackState) {
            LD.Combat.updatePlayerAttack(dt);
        }

        // Horizontal movement with smooth accel/decel & air control
        if (p.dodgeTimer <= 0 && p.hurtTimer <= 0) {
            const moveDir = (E.isDown('right') ? 1 : 0) - (E.isDown('left') ? 1 : 0);
            if (moveDir !== 0 && !p.attackState) p.facing = moveDir;
            const targetVx = moveDir * (p.charging ? p.speed * 0.2 : p.blocking ? p.speed * 0.45 : (p.attackState ? p.speed * 0.35 : p.speed));
            const accel = p.onGround ? 2100 : 1400;
            if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
            else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);
        }

        // Jump buffering & coyote time
        if (E.wasPressed('jump')) p.jumpBufferTimer = 0.14;
        if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0 && p.dodgeTimer <= 0) {
            p.vy = -590;
            p.onGround = false;
            p.coyoteTimer = 0;
            p.jumpBufferTimer = 0;
            LD.Audio.playSFX('jump');
        }
        if (E.wasReleased('jump') && p.vy < -220) {
            p.vy *= 0.52; // variable jump height
        }

        // Gravity & Physics Collision
        p.vy = Math.min(950, p.vy + 1480 * dt);
        moveAndCollide(dt);
    }

    function moveAndCollide(dt) {
        const reg = LD.World.region;
        if (!reg) return;

        // Horizontal
        p.x += p.vx * dt;
        for (const wall of reg.walls || []) {
            if (LD.Engine.rectOverlap(p.x, p.y, p.w, p.h, wall.x, wall.y, wall.w, wall.h)) {
                if (p.vx > 0) p.x = wall.x - p.w;
                else if (p.vx < 0) p.x = wall.x + wall.w;
                p.vx = 0;
            }
        }
        // Arena lock during boss fight
        if (LD.Bosses.active && !LD.Bosses.active.dead && reg.bossTrigger) {
            p.x = Math.max(reg.bossTrigger.arenaMinX, Math.min(reg.bossTrigger.arenaMaxX - p.w, p.x));
        }

        // Vertical
        const prevBottom = p.y + p.h;
        p.y += p.vy * dt;
        const wasOnGround = p.onGround;
        p.onGround = false;

        for (const pl of reg.platforms || []) {
            const horiz = p.x + p.w > pl.x && p.x < pl.x + pl.w;
            if (!horiz) continue;
            if (pl.oneWay) {
                if (p.vy >= 0 && prevBottom <= pl.y + 8 && p.y + p.h >= pl.y) {
                    p.y = pl.y - p.h;
                    p.vy = 0;
                    p.onGround = true;
                }
            } else {
                if (LD.Engine.rectOverlap(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h)) {
                    if (p.vy >= 0) {
                        p.y = pl.y - p.h;
                        p.vy = 0;
                        p.onGround = true;
                    } else {
                        p.y = pl.y + pl.h;
                        p.vy = 0;
                    }
                }
            }
        }

        if (p.onGround) {
            p.coyoteTimer = 0.12;
            if (!wasOnGround && p.vy === 0) {
                LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h, '#9aa3bd', 4, 60);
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
