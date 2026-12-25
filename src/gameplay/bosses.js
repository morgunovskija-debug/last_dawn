window.LD = window.LD || {};

LD.Bosses = (() => {
    const CONFIG = {
        argos: {
            id: 'argos',
            name: 'ARGOS — THE LAST GUARDIAN',
            w: 96, h: 112, hp: 460, xp: 220, shards: 140,
            acts: [
                { label: 'Remind Argos of the Kingdom of Asterion\'s oath', mercy: 35, reply: '"Asterion... I remember golden banners... why am I striking you?"' },
                { label: 'Channel your Solar Resonator gently toward his chest core', mercy: 40, reply: '"That warmth... it loosens the Architect control lock!"' },
                { label: 'Promise not to harm the innocent on this world', mercy: 35, reply: '"You speak like the Wardens of old... I do not wish to fight."' }
            ]
        },
        solara: {
            id: 'solara',
            name: 'SOLARA — THE SUN PHOENIX',
            w: 104, h: 104, hp: 620, xp: 320, shards: 200,
            acts: [
                { label: 'Absorb the painful unstable flares around her wings', mercy: 36, reply: 'Solara cries softly—her burning feathers cool for a moment!' },
                { label: 'Hum the Sanctuary Melody from the Desert Prism', mercy: 38, reply: 'She folds one wing, listening in wonder to the ancient song.' },
                { label: 'Vow to restore the balance of light together', mercy: 36, reply: 'Solara lowers her gaze peacefully, no longer wishing to defend!' }
            ]
        },
        nyx: {
            id: 'nyx',
            name: 'NYX — THE DEVOURER OF LIGHT',
            w: 96, h: 112, hp: 760, xp: 400, shards: 240,
            acts: [
                { label: 'Acknowledge that darkness shelters life from blinding flares', mercy: 36, reply: '"Few surface-dwellers ever understood what shadows protect..."' },
                { label: 'Ask Nyx about the Architects\' secret inside the Sun', mercy: 38, reply: '"You seek truth rather than slaughter? Perhaps you can be trusted."' },
                { label: 'Lower your weapon completely in trust', mercy: 36, reply: 'Nyx dissipates her illusions and ceases her defense!' }
            ]
        },
        solaris_vessel: {
            id: 'solaris_vessel',
            name: 'SOLARIS CONTAINMENT VESSEL',
            w: 108, h: 118, hp: 920, xp: 550, shards: 320,
            acts: [
                { label: 'Transmit peaceful Architect Authorization via Resonator', mercy: 35, reply: 'VESSEL AUDIO: Non-hostile Resonator signature verified...' },
                { label: 'Synchronize with all beings you spared along the way', mercy: 40, reply: 'VESSEL CORE: Empathy harmonic exceeds threat threshold...' },
                { label: 'Request access to the Containment Console peacefully', mercy: 35, reply: 'PROTOCOL OVERRIDE: Defense routines halted. Console unlocked.' }
            ]
        }
    };

    if (LD.BOSS_CATALOGUE) {
        Object.assign(CONFIG, LD.BOSS_CATALOGUE);
    }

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
            x: trigger.spawnX, y: trigger.spawnY,
            vx: 0, vy: 0, facing: -1,
            arena: {
                minX: trigger.arenaMinX ?? 40,
                maxX: trigger.arenaMaxX ?? (LD.World.region ? LD.World.region.width - 40 : 2800)
            },
            maxHp: cfg.hp, hp: cfg.hp,
            mercy: 0,
            actCount: 0,
            actAwaitingDamage: false,
            actDamageRequired: Math.max(16, Math.ceil(cfg.hp * 0.1)),
            damageSinceAct: 0,
            nearlyDead: false,
            pacified: false,
            phase: 1,
            stateTimer: 1.4,
            telegraph: cfg.intro || 'Tip: Fight OR press [T] to Talk & Pacify!',
            pendingAttack: null,
            warnTimer: 0, hurtTimer: 0, animTime: 0,
            illusions: [],
            dead: false
        };
        LD.Audio.playMusic('boss');
        LD.Journal.record(trigger.bossId);
        LD.UI.showRegionBanner(cfg.isMini ? `MINI-BOSS: ${cfg.name}` : `BOSS: ${cfg.name}`, cfg.intro || 'Multi-phase Guardian Encounter');
        LD.UI.updateBossHUD(active);
    }

    function damage(dmg, isCrit) {
        if (!active || active.dead) return;
        active.hp = Math.max(0, active.hp - dmg);
        recordDamageAfterAct(active, dmg);
        active.hurtTimer = 0.14;
        LD.Audio.playSFX(isCrit ? 'crit' : 'hit');
        LD.Engine.spawnBurst(active.x + active.w / 2, active.y + active.h / 2, isCrit ? '#ffbe42' : '#ff6b6b', 10, 170);
        LD.Engine.spawnText(active.x + active.w / 2, active.y - 12, isCrit ? `${dmg}!` : `${dmg}`, isCrit ? '#ffbe42' : '#fff', isCrit ? 20 : 16);

        const ratio = active.hp / active.maxHp;
        if (active.hp > 0 && ratio <= 0.1 && !active.nearlyDead) {
            active.nearlyDead = true;
            active.telegraph = 'EXHAUSTED! Continue the ACT and damage cycle to spare.';
            LD.UI.toast(`${active.name} is exhausted, but still needs Mercy and the damage cycle before surrendering.`);
        }
        if (ratio <= 0.35 && active.phase < 3) enterPhase(3);
        else if (ratio <= 0.70 && active.phase < 2) enterPhase(2);

        LD.UI.updateBossHUD(active);
        if (active.hp <= 0) {
            onKilled();
        }
    }

    function recordDamageAfterAct(b, amount) {
        if (!b.actAwaitingDamage || b.hp <= 0) return;
        b.damageSinceAct = Math.min(b.actDamageRequired, b.damageSinceAct + amount);
        if (b.damageSinceAct < b.actDamageRequired) return;

        b.actAwaitingDamage = false;
        b.actDamageReady = true;
        const readyToSpare = b.mercy >= 100 && b.actCount >= 2;
        b.telegraph = readyToSpare
            ? 'PACIFIED! Press [T] to spare.'
            : 'OPENING! Press [T] to ACT again.';
        LD.UI.toast(readyToSpare
            ? `${b.name} is ready to be spared! Press [T] nearby.`
            : `${b.name} is open to another ACT. Press [T] nearby.`);
        LD.UI.updateBossHUD(b);
    }

    function enterPhase(nextPhase) {
        active.phase = nextPhase;
        LD.Engine.addShake(9, 0.35);
        LD.Engine.spawnBurst(active.x + active.w / 2, active.y + active.h / 2, '#f5b942', 30, 260);
        LD.Audio.playSFX('solar');
        if (!active.nearlyDead) {
            active.telegraph = `PHASE ${nextPhase}! You can still press [T] to Talk!`;
        }
    }

    function openTalk() {
        if (!active || active.dead) return false;
        const b = active;
        if (b.actAwaitingDamage) {
            const remaining = Math.max(0, Math.ceil(b.actDamageRequired - b.damageSinceAct));
            const finishStep = b.mercy >= 100 && b.actCount >= 2 ? ' before you can spare.' : ' before the next ACT.';
            LD.UI.toast(`${b.name}: deal ${remaining} more HP damage${finishStep}`);
            return true;
        }
        if (b.mercy >= 100 && b.actCount >= 2) {
            onSpared();
            return true;
        }
        const hasHalo = LD.Inventory.getEquipmentBonuses().uniqueEffects.has('mercy_boost');
        const mercyMult = hasHalo ? 1.35 : 1.0;

        LD.UI.openCustomModal(`BOSS ACT / MERCY — ${b.name}`, (body) => {
            function draw() {
                const canSpare = b.mercy >= 100 && b.actCount >= 2 && !b.actAwaitingDamage;
                body.innerHTML = `
                    <div class="act-box">
                        <div class="act-header">
                            <canvas id="bossPortrait" width="76" height="76" class="act-portrait"></canvas>
                            <div style="flex:1">
                                <div style="font-weight:700;color:${canSpare ? '#facc15' : '#fff'}">${b.name}</div>
                                <div class="small-note">HP: ${Math.ceil(b.hp)}/${b.maxHp} · Pacify Resolve: ${Math.min(100, Math.round(b.mercy))}%</div>
                                <div class="stat-bar stam-bar" style="margin-top:6px"><div class="bar-fill" style="width:${Math.min(100, b.mercy)}%"></div></div>
                                <div class="act-cycle-note">Choose one ACT, then deal ${b.actDamageRequired} HP damage before another. Use at least two ACTs, then damage once more and press T to spare.</div>
                            </div>
                        </div>
                        <p class="act-reply">"${b.lastReply || (b.nearlyDead ? 'Wounded and kneeling, they await your choice—help them rise, or finish the battle.' : 'They glare across the arena—yet hesitate as your Resonator hums.')}"</p>
                        <div id="bossActChoices" class="dlg-choices"></div>
                    </div>`;
                const ctx = body.querySelector('#bossPortrait').getContext('2d');
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(LD.Sprites.getBossSprite(b.id, b.phase, 0), 0, 0, 76, 76);

                const ch = body.querySelector('#bossActChoices');
                if (b.mercy < 100 || b.actCount < 2) {
                    for (const act of b.acts) {
                        const btn = document.createElement('button');
                        btn.className = 'dlg-choice-btn';
                        btn.textContent = `[TALK] ${act.label}`;
                        btn.onclick = () => {
                            b.mercy = Math.min(100, b.mercy + Math.round(act.mercy * mercyMult));
                            b.lastReply = act.reply;
                            b.actCount++;
                            b.actAwaitingDamage = true;
                            b.actDamageReady = false;
                            b.damageSinceAct = 0;
                            b.actDamageRequired = Math.max(20, Math.ceil(b.maxHp * 0.1));
                            b.stateTimer = 1.6;
                            LD.Audio.playSFX('mercy');
                            if (b.mercy >= 100) {
                                b.pacified = true;
                                b.telegraph = `PACIFIED! Deal ${b.actDamageRequired} HP damage, then press [T] for ${b.actCount >= 2 ? 'spare' : 'another ACT'}.`;
                            }
                            LD.UI.closeModal();
                            LD.UI.toast(b.mercy >= 100 && b.actCount >= 2
                                ? `${b.name} is pacified. Deal ${b.actDamageRequired} HP damage, then press [T] to spare.`
                                : b.mercy >= 100
                                    ? `${b.name} has full Mercy. Deal ${b.actDamageRequired} HP damage, then press [T] for one more ACT.`
                                : `${b.name} heard you. Deal ${b.actDamageRequired} HP damage before the next ACT.`);
                        };
                        ch.appendChild(btn);
                    }
                }

                if (canSpare) {
                    const helpBtn = document.createElement('button');
                    helpBtn.className = 'dlg-choice-btn';
                    helpBtn.style.borderColor = '#4ade80';
                    helpBtn.style.color = '#4ade80';
                    helpBtn.textContent = b.nearlyDead
                        ? `★ [HELP & SPARE] Mend ${b.name} and end the battle peacefully`
                        : `★ [SPARE] Accept their surrender — no blood shed!`;
                    helpBtn.onclick = () => {
                        LD.UI.closeModal();
                        onSpared();
                    };
                    ch.appendChild(helpBtn);
                }

                if (b.nearlyDead) {
                    const killBtn = document.createElement('button');
                    killBtn.className = 'dlg-choice-btn';
                    killBtn.style.borderColor = '#fb7185';
                    killBtn.style.color = '#fb7185';
                    killBtn.textContent = '✕ [EXECUTE] Return to combat and strike the final blow';
                    killBtn.onclick = () => LD.UI.closeModal();
                    ch.appendChild(killBtn);
                }
            }
            draw();
        });
        return true;
    }

    function update(dt) {
        if (!active || active.dead) return;
        const p = LD.Player;
        const reg = LD.World.region;
        active.animTime += dt;
        for (const illusion of active.illusions) illusion.life -= dt;
        if (active.hurtTimer > 0) active.hurtTimer -= dt;

        // If pacified via Talk (100% Resolve) or staggered nearlyDead, boss stops attacking!
        if (active.pacified) {
            active.vx = 0;
            active.warnTimer = 0;
            const remaining = Math.max(0, Math.ceil(active.actDamageRequired - active.damageSinceAct));
            active.telegraph = active.actAwaitingDamage
                ? `PACIFIED! Deal ${remaining} more HP damage, then press [T] to ${active.actCount >= 2 ? 'spare' : 'ACT again'}.`
                : active.actCount >= 2 ? 'PACIFIED! Press [T] to spare.' : 'PACIFIED! Press [T] for another ACT.';
            LD.UI.updateBossHUD(active);
            return;
        }

        const dx = (p.x + p.w / 2) - (active.x + active.w / 2);
        const dy = (p.y + p.h / 2) - (active.y + active.h / 2);
        active.facing = dx >= 0 ? 1 : -1;

        if (active.warnTimer > 0) {
            active.warnTimer -= dt;
            if (active.warnTimer <= 0 && active.pendingAttack) {
                executeBossAttack(active.pendingAttack);
                active.pendingAttack = null;
                if (!active.nearlyDead) active.telegraph = '';
            }
        } else {
            const slowMult = active.nearlyDead ? 0.45 : 1.0;
            const moveSpd = (active.id === 'solara' ? 165 : (active.phase === 3 ? 150 : 110)) * slowMult;
            if (Math.abs(dx) > 75) active.vx = active.facing * moveSpd;
            else active.vx = 0;

            active.stateTimer -= dt;
            if (active.stateTimer <= 0) chooseAttack();
        }

        if (active.id === 'solara' || active.id === 'first_light' || active.id === 'void_seraph' || active.id === 'prism_colossus') {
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

        const minX = active.arena ? active.arena.minX : (reg.bossTrigger ? reg.bossTrigger.arenaMinX : 40);
        const maxX = (active.arena ? active.arena.maxX : (reg.bossTrigger ? reg.bossTrigger.arenaMaxX : reg.width - 40)) - active.w;
        active.x = Math.max(minX, Math.min(maxX, active.x + active.vx * dt));
        LD.UI.updateBossHUD(active);
    }

    function chooseAttack() {
        const b = active;
        b.stateTimer = (b.nearlyDead ? 2.2 : Math.max(0.9, 1.9 - b.phase * 0.35));

        if (b.id === 'argos' || b.id === 'ash_warlord' || b.id === 'royal_thornguard') {
            const pool = b.phase === 1 ? ['heavy_slash', 'shockwave'] : ['heavy_slash', 'shockwave', 'core_blast', 'dive_strike'];
            queueAttack(pool[Math.floor(Math.random() * pool.length)], 0.58);
        } else if (b.id === 'solara' || b.id === 'frost_matriarch' || b.id === 'glacial_knight') {
            const pool = b.phase === 1 ? ['fire_volley', 'dive_strike'] : ['fire_volley', 'dive_strike', 'solar_wave', 'summon_minion'];
            queueAttack(pool[Math.floor(Math.random() * pool.length)], 0.58);
        } else if (b.id === 'nyx' || b.id === 'hollow_executioner' || b.id === 'abyssal_monarch' || b.id === 'rooftop_duelist' || b.id === 'ink_wraith') {
            const pool = b.phase === 1 ? ['shadow_bolt', 'teleport_strike']
                : (b.phase === 2 ? ['shadow_bolt', 'teleport_strike', 'illusions'] : ['shadow_bolt', 'shockwave', 'solar_wave', 'teleport_strike']);
            queueAttack(pool[Math.floor(Math.random() * pool.length)], 0.54);
        } else if (b.id === 'forgotten_king' || b.id === 'overgrown_behemoth' || b.id === 'archive_curator' || b.id === 'clockwork_titan') {
            const pool = b.phase === 1 ? ['heavy_slash', 'core_blast', 'summon_minion'] : ['heavy_slash', 'shockwave', 'core_blast', 'summon_minion'];
            queueAttack(pool[Math.floor(Math.random() * pool.length)], 0.58);
        } else if (b.id === 'solar_architect' || b.id === 'first_light' || b.id === 'crystal_guardian' || b.id === 'last_astronomer') {
            const pool = b.phase === 1 ? ['fire_volley', 'core_blast'] : ['fire_volley', 'solar_wave', 'laser_sweep', 'teleport_strike'];
            queueAttack(pool[Math.floor(Math.random() * pool.length)], 0.62);
        } else {
            const pool = ['core_blast', 'shockwave', 'fire_volley'];
            queueAttack(pool[Math.floor(Math.random() * pool.length)], 0.56);
        }
    }

    function queueAttack(kind, warnSec) {
        active.pendingAttack = kind;
        active.warnTimer = warnSec;
        if (active.nearlyDead) return;
        const labels = {
            heavy_slash: 'WARNING: Heavy Cleave!',
            shockwave: 'WARNING: Ground Shockwave — Jump!',
            core_blast: 'WARNING: Solar Core Burst!',
            fire_volley: 'WARNING: Phoenix Fire Volley!',
            dive_strike: 'WARNING: Blazing Dive Attack!',
            solar_wave: 'WARNING: Unstable Energy Wave!',
            shadow_bolt: 'WARNING: Dark Projectiles!',
            teleport_strike: 'WARNING: Shadow Blink Strike!',
            illusions: 'WARNING: Shadow Illusions!',
            summon_minion: 'WARNING: Summoning Reinforcements!',
            laser_sweep: 'WARNING: Celestial Beam Barrage!'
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
            if (Math.abs(pCx - (cx + b.facing * 50)) < 95 && Math.abs(pCy - cy) < 85) p.takeDamage(18 + b.phase * 4, b.facing);
        } else if (kind === 'shockwave') {
            LD.Audio.playSFX('heavy');
            LD.Engine.addShake(7, 0.25);
            for (const dir of [-1, 1]) {
                LD.Engine.spawnProjectile({ x: cx, y: LD.World.region.groundY - 12, vx: dir * 340, vy: 0, r: 10, dmg: 16 + b.phase * 3, team: 'enemy', life: 1.8, color: '#f5b942' });
            }
        } else if (kind === 'core_blast' || kind === 'solar_wave') {
            LD.Audio.playSFX('solar');
            const count = 4 + b.phase * 2;
            for (let i = 0; i < count; i++) {
                const ang = (Math.PI * 2 / count) * i;
                LD.Engine.spawnProjectile({ x: cx, y: cy, vx: Math.cos(ang) * 260, vy: Math.sin(ang) * 260, r: 8, dmg: 15 + b.phase * 3, team: 'enemy', life: 2.2, color: '#ff6438' });
            }
        } else if (kind === 'fire_volley' || kind === 'shadow_bolt') {
            LD.Audio.playSFX('bow');
            const baseAng = Math.atan2(pCy - cy, pCx - cx);
            const col = kind === 'shadow_bolt' ? '#a76df2' : '#ff9f43';
            for (let offset = -1; offset <= 1; offset++) {
                const ang = baseAng + offset * 0.22;
                LD.Engine.spawnProjectile({ x: cx, y: cy, vx: Math.cos(ang) * 340, vy: Math.sin(ang) * 340, r: 7, dmg: 14 + b.phase * 3, team: 'enemy', life: 2.3, color: col });
            }
        } else if (kind === 'dive_strike') {
            b.x += b.facing * 180;
            LD.Engine.addShake(6, 0.2);
            LD.Engine.spawnBurst(b.x + b.w / 2, LD.World.region.groundY - 10, '#ff6438', 18, 220);
            if (Math.hypot(pCx - (b.x + b.w / 2), pCy - (b.y + b.h / 2)) < 95) p.takeDamage(22 + b.phase * 4, b.facing);
        } else if (kind === 'teleport_strike') {
            const arMin = b.arena ? b.arena.minX : 40;
            const arMax = (b.arena ? b.arena.maxX : LD.World.region.width - 40) - b.w;
            b.x = Math.max(arMin, Math.min(arMax, p.x - b.facing * 95));
            LD.Engine.spawnBurst(b.x + b.w / 2, b.y + b.h / 2, '#a76df2', 14, 150);
            if (Math.abs(pCx - (b.x + b.w / 2)) < 90) p.takeDamage(20 + b.phase * 3, b.facing);
        } else if (kind === 'illusions') {
            b.illusions = [{ x: b.x - 160, y: b.y, life: 4 }, { x: b.x + 160, y: b.y, life: 4 }];
        } else if (kind === 'summon_minion') {
            const activeCount = (LD.Enemies.list || []).filter(e => !e.dead && e.isSummon).length;
            if (activeCount < 2 && b.summonType) {
                LD.Enemies.spawnSummon(b.summonType, cx - 120, b.y);
            } else {
                for (const dir of [-1, 1]) LD.Engine.spawnProjectile({ x: cx, y: cy, vx: dir * 310, vy: -90, gravity: 420, r: 9, dmg: 16, team: 'enemy', life: 2.0, color: b.tint || '#facc15' });
            }
        } else if (kind === 'laser_sweep') {
            LD.Audio.playSFX('solar');
            for (let i = -2; i <= 2; i++) {
                LD.Engine.spawnProjectile({ x: cx, y: cy - 10, vx: b.facing * 430, vy: i * 95, r: 8, dmg: 18 + b.phase * 3, team: 'enemy', life: 1.8, color: '#fef08a' });
            }
        }
    }

    function finishBossQuest(bossId) {
        if (bossId === 'argos') LD.Quests.completeObjective('q_awakening', 'boss_argos');
        if (bossId === 'solara') LD.Quests.completeObjective('q_sun_phoenix', 'boss_solara');
        if (bossId === 'nyx') LD.Quests.completeObjective('q_devourer', 'boss_nyx');
        if (bossId === 'solaris_vessel') LD.Quests.completeObjective('q_heart_dawn', 'boss_vessel');
        if (bossId === 'overgrown_behemoth') LD.Quests.completeObjective('q_wilds_spire', 'boss_overgrown_behemoth');
        if (bossId === 'crystal_guardian') LD.Quests.completeObjective('q_crystal_deep', 'boss_crystal_guardian');
        if (bossId === 'archive_curator') LD.Quests.completeObjective('q_sunken_lore', 'boss_archive_curator');
        if (bossId === 'solar_architect') LD.Quests.completeObjective('q_observatory_sky', 'boss_solar_architect');
        if (bossId === 'abyssal_monarch') LD.Quests.completeObjective('q_abyss_depths', 'boss_abyssal_monarch');
    }

    function onSpared() {
        const b = active;
        if (!b) return;
        b.dead = true;
        LD.Audio.playSFX('mercy');
        LD.Engine.spawnBurst(b.x + b.w / 2, b.y + b.h / 2, '#facc15', 36, 240);
        LD.Player.gainXP(Math.round(b.xp * 0.75));
        LD.Inventory.addShards(Math.round(b.shards * 0.45));
        finishBossQuest(b.id);
        applyBossOutcome(b.id, 'free');
        clear();
        LD.Audio.playMusic(LD.World.region.music);
    }

    function onKilled() {
        const b = active;
        if (!b) return;
        b.dead = true;
        LD.Engine.addShake(12, 0.45);
        LD.Engine.spawnBurst(b.x + b.w / 2, b.y + b.h / 2, '#f5b942', 40, 280);
        LD.Player.gainXP(Math.round(b.xp * 1.85));
        LD.Inventory.addShards(Math.round(b.shards * 2.7));
        finishBossQuest(b.id);
        applyBossOutcome(b.id, 'kill');
        clear();
        LD.Audio.playMusic(LD.World.region.music);
    }

    function applyBossOutcome(bossId, outcome) {
        LD.Journal.record(bossId, outcome === 'kill' ? 'kill' : 'spare');
        LD.Companions.gainXP(40);
        const flags = LD.World.state.flags;
        flags[`${bossId}_resolved`] = true;
        flags[`${bossId}_outcome`] = outcome;

        if (outcome === 'kill') LD.World.recordKill();
        else LD.World.recordSpare();

        if (bossId === 'argos') {
            if (outcome === 'kill') {
                LD.Inventory.add('argos_greatblade', 1);
                LD.Inventory.add('asterion_stone', 2);
                LD.UI.toast('Killed Argos — Obtained Corebreaker of Asterion!');
            } else {
                flags.argos_ally = true;
                LD.World.state.allyTrust.argos = 80;
                LD.Inventory.remove('control_matrix', 1);
                LD.Player.recalcStats();
                LD.UI.toast('Spared & Freed Argos! He joined your HQ as an Ally!');
            }
        } else if (bossId === 'solara') {
            if (outcome === 'kill') {
                LD.Inventory.add('solara_flarebow', 1);
                LD.Inventory.add('phoenix_ash', 2);
                LD.UI.toast('Killed Solara — Obtained Dawnfeather Longbow!');
            } else {
                flags.solara_ally = true;
                LD.World.state.allyTrust.solara = 85;
                LD.Player.unlockAbility('light_manip');
                LD.UI.toast('Spared & Freed Solara! Unlocked Light Manipulation!');
            }
        } else if (bossId === 'nyx') {
            if (outcome === 'kill') {
                LD.Inventory.add('nyx_voidstaff', 1);
                LD.Inventory.add('shadow_mantle', 1);
                LD.UI.toast('Killed Nyx — Obtained Eclipse Conduit & Mantle of the Deep!');
            } else {
                flags.nyx_ally = true;
                LD.World.state.allyTrust.nyx = 85;
                LD.UI.toast('Spared & Allied Nyx! Visit her at HQ for the True Origin!');
            }
        } else if (bossId === 'solaris_vessel') {
            LD.UI.toast(outcome === 'kill'
                ? 'Vessel Destroyed! Approach the Containment Core Console.'
                : 'Vessel Pacified! Approach the Containment Core Console.');
        }

        const cfg = CONFIG[bossId];
        if (cfg && cfg.rewardArtifact) {
            if (!LD.Inventory.has(cfg.rewardArtifact, 1) && !Object.values(LD.Inventory.equipped).includes(cfg.rewardArtifact)) {
                LD.Inventory.add(cfg.rewardArtifact, 1);
            }
            LD.Inventory.add('greater_potion', 1);
            LD.UI.toast(`${outcome === 'kill' ? 'Defeated' : 'Spared'} ${cfg.name} — Obtained ${LD.Items.get(cfg.rewardArtifact)?.name || cfg.rewardArtifact}!`);
        } else if (cfg && !['argos', 'solara', 'nyx', 'solaris_vessel'].includes(bossId)) {
            LD.UI.toast(`${outcome === 'kill' ? 'Defeated' : 'Spared'} ${cfg.name}!`);
        }

        LD.World.recalcCorruption();
        LD.SaveSystem.autosave();
    }

    function render(ctx) {
        if (!active || active.dead) return;
        const frame = Math.floor(active.animTime * (active.warnTimer > 0 ? 10 : 5 + active.phase)) % 4;
        const spr = LD.Sprites.getBossSprite(active.id, active.phase, frame);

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
        if (active.hurtTimer > 0) ctx.filter = 'brightness(2.2)';
        ctx.drawImage(spr, -spr.width / 2, -spr.height);
        ctx.restore();

        if (active.warnTimer > 0 && !active.pacified) {
            ctx.strokeStyle = '#ff4d4d';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(active.x + active.w / 2, active.y + active.h / 2, 62 + Math.sin(active.animTime * 20) * 6, 0, Math.PI * 2);
            ctx.stroke();
        }
        {
            const progress = Math.floor(active.damageSinceAct || 0);
            const canSpare = active.mercy >= 100 && active.actCount >= 2;
            const label = active.actAwaitingDamage
                ? `DAMAGE ${progress}/${active.actDamageRequired} - ${canSpare ? 'SPARE' : 'ACT'}`
                : canSpare ? '[T] SPARE' : '[T] ACT';
            const color = canSpare && !active.actAwaitingDamage ? '#ffe07a' : active.actAwaitingDamage ? '#ffb78d' : '#a9f1dc';
            ctx.font = '16px "Dawn Pixel", monospace';
            ctx.textAlign = 'center';
            const labelWidth = ctx.measureText(label).width + 16;
            ctx.fillStyle = '#071222ef';
            ctx.fillRect(active.x + active.w / 2 - labelWidth / 2, active.y - 42, labelWidth, 22);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1;
            ctx.strokeRect(active.x + active.w / 2 - labelWidth / 2, active.y - 42, labelWidth, 22);
            ctx.fillStyle = color;
            ctx.fillText(label, active.x + active.w / 2, active.y - 26);
            ctx.textAlign = 'left';
        }
    }

    return {
        get catalogue() { return CONFIG; },
        get active() { return active; },
        clear,
        spawn,
        damage,
        openTalk,
        update,
        applyBossOutcome,
        render
    };
})();
