window.LD = window.LD || {};

LD.Bosses = (() => {
    // Each encounter gets its own three-phase attack language. Shared primitives
    // keep the controls readable while the patterns, spacing, and safe responses vary.
    const ATTACK_POOLS = {
        argos: [['heavy_slash', 'shockwave'], ['heavy_slash', 'blade_rain', 'shockwave'], ['blade_rain', 'shockwave', 'core_blast']],
        forgotten_king: [['heavy_slash', 'blade_rain'], ['blade_rain', 'shockwave', 'heavy_slash'], ['blade_rain', 'core_blast', 'dive_strike']],
        overgrown_behemoth: [['root_sweep', 'summon_minion'], ['root_sweep', 'shockwave', 'summon_minion'], ['root_sweep', 'blade_rain', 'summon_minion']],
        crystal_guardian: [['crystal_fan', 'crystal_spikes'], ['crystal_fan', 'crystal_spikes', 'core_blast'], ['crystal_spikes', 'crystal_fan', 'solar_wave']],
        archive_curator: [['ink_mirror', 'teleport_strike'], ['ink_mirror', 'illusions', 'summon_minion'], ['ink_mirror', 'illusions', 'blade_rain']],
        solara: [['fire_volley', 'dive_strike'], ['fire_volley', 'solar_wave', 'dive_strike'], ['fire_volley', 'solar_wave', 'dive_strike', 'summon_minion']],
        ash_warlord: [['cinder_charge', 'heavy_slash'], ['cinder_charge', 'shockwave', 'heavy_slash'], ['cinder_charge', 'shockwave', 'fire_volley']],
        clockwork_titan: [['gear_spiral', 'summon_minion'], ['gear_spiral', 'shockwave', 'summon_minion'], ['gear_spiral', 'laser_lattice', 'summon_minion']],
        frost_matriarch: [['icicle_line', 'ice_wave'], ['icicle_line', 'ice_wave', 'dive_strike'], ['icicle_line', 'ice_wave', 'solar_wave']],
        nyx: [['shadow_bolt', 'void_well'], ['shadow_bolt', 'void_well', 'illusions'], ['void_well', 'illusions', 'teleport_strike']],
        hollow_executioner: [['blink_combo', 'shadow_bolt'], ['blink_combo', 'teleport_strike', 'shadow_bolt'], ['blink_combo', 'void_well', 'teleport_strike']],
        solar_architect: [['laser_lattice', 'laser_sweep'], ['laser_lattice', 'laser_sweep', 'core_blast'], ['laser_lattice', 'containment_grid', 'laser_sweep']],
        abyssal_monarch: [['void_well', 'gravity_ring'], ['void_well', 'gravity_ring', 'shadow_bolt'], ['void_well', 'gravity_ring', 'illusions', 'solar_wave']],
        solaris_vessel: [['containment_grid', 'core_blast'], ['containment_grid', 'laser_sweep', 'summon_minion'], ['containment_grid', 'laser_lattice', 'core_blast', 'summon_minion']],
        first_light: [['constellation', 'laser_lattice'], ['constellation', 'gravity_ring', 'solar_wave'], ['constellation', 'gravity_ring', 'laser_lattice', 'solar_wave']],
        last_priest: [['votive_arc', 'blade_rain'], ['votive_arc', 'laser_lattice', 'illusions'], ['votive_arc', 'gravity_ring', 'containment_grid']],
        moss_alpha: [['root_sweep', 'dive_strike'], ['root_sweep', 'shockwave', 'dive_strike'], ['root_sweep', 'blade_rain', 'dive_strike']],
        royal_thornguard: [['heavy_slash', 'root_sweep'], ['heavy_slash', 'root_sweep', 'shockwave'], ['heavy_slash', 'root_sweep', 'blade_rain']],
        prism_colossus: [['crystal_fan', 'crystal_spikes'], ['crystal_fan', 'crystal_spikes', 'core_blast'], ['crystal_spikes', 'crystal_fan', 'laser_sweep']],
        ink_wraith: [['ink_mirror', 'shadow_bolt'], ['ink_mirror', 'illusions', 'shadow_bolt'], ['ink_mirror', 'illusions', 'void_well']],
        cinder_hound_lord: [['cinder_charge', 'fire_volley'], ['cinder_charge', 'shockwave', 'fire_volley'], ['cinder_charge', 'solar_wave', 'fire_volley']],
        gear_warden: [['gear_spiral', 'heavy_slash'], ['gear_spiral', 'shockwave', 'heavy_slash'], ['gear_spiral', 'laser_lattice', 'shockwave']],
        glacial_knight: [['icicle_line', 'heavy_slash'], ['icicle_line', 'ice_wave', 'heavy_slash'], ['icicle_line', 'ice_wave', 'dive_strike']],
        rooftop_duelist: [['blink_combo', 'dive_strike'], ['blink_combo', 'shadow_bolt', 'dive_strike'], ['blink_combo', 'teleport_strike', 'void_well']],
        last_astronomer: [['gravity_ring', 'constellation'], ['gravity_ring', 'constellation', 'laser_lattice'], ['gravity_ring', 'constellation', 'containment_grid']],
        void_seraph: [['void_well', 'fire_volley'], ['void_well', 'gravity_ring', 'fire_volley'], ['void_well', 'gravity_ring', 'constellation']]
    };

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
        if (active.id === 'last_priest') {
            const minX = active.arena.minX;
            const ground = LD.World.region.groundY;
            const life = nextPhase === 2 ? 10 : 14;
            const y = ground - (nextPhase === 2 ? 155 : 225);
            LD.World.spawnTempPlatform(minX + 150, y, 118, 16, life);
            LD.World.spawnTempPlatform(minX + 365, y - 54, 118, 16, life);
            LD.World.spawnTempPlatform(minX + 580, y, 118, 16, life);
            LD.UI.toast(nextPhase === 2 ? 'The nave rises in three places. The Priest leaves the floor to you.' : 'The final vow breaks the nave open. Platforms will not hold for long!');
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
        const phases = ATTACK_POOLS[b.id] || [['heavy_slash', 'core_blast'], ['shockwave', 'core_blast'], ['shockwave', 'solar_wave']];
        const pool = phases[Math.min(b.phase - 1, phases.length - 1)];
        const choices = pool.length > 1 ? pool.filter(kind => kind !== b.lastAttack) : pool;
        const kind = choices[Math.floor(Math.random() * choices.length)];
        b.lastAttack = kind;
        queueAttack(kind, b.phase === 1 ? 0.68 : b.phase === 2 ? 0.58 : 0.5);
    }

    function queueAttack(kind, warnSec) {
        active.pendingAttack = kind;
        active.warnTimer = warnSec;
        active.attackAimX = LD.Player.x + LD.Player.w / 2;
        active.attackAimY = LD.Player.y + LD.Player.h / 2;
        if (active.nearlyDead) return;
        const labels = {
            votive_arc: 'WARNING: Votive Ring - Find the Quiet Gap!',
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
            laser_sweep: 'WARNING: Celestial Beam Barrage!',
            blade_rain: 'WARNING: Royal Blades Incoming â€” Move!',
            root_sweep: 'WARNING: Briar Sweep â€” Jump!',
            crystal_fan: 'WARNING: Refracted Shards â€” Dodge!',
            crystal_spikes: 'WARNING: Crystal Spires â€” Move!',
            ink_mirror: 'WARNING: Mirrored Ink Bolts â€” Break the Line!',
            cinder_charge: 'WARNING: Cinder Charge â€” Evade!',
            gear_spiral: 'WARNING: Gear Spiral â€” Find a Gap!',
            icicle_line: 'WARNING: Falling Rime â€” Move!',
            ice_wave: 'WARNING: Glacial Wave â€” Jump!',
            void_well: 'WARNING: Converging Void â€” Break Away!',
            blink_combo: 'WARNING: Executioner Blink â€” Turn and Dodge!',
            laser_lattice: 'WARNING: Orrery Lattice â€” Change Height!',
            containment_grid: 'WARNING: Containment Columns â€” Move!',
            constellation: 'WARNING: Star Pattern â€” Find a Gap!',
            gravity_ring: 'WARNING: Falling Star Ring â€” Keep Moving!'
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
        } else if (kind === 'blade_rain' || kind === 'icicle_line' || kind === 'containment_grid') {
            LD.Audio.playSFX(kind === 'blade_rain' ? 'heavy' : 'solar');
            const spacing = kind === 'containment_grid' ? 100 : 68;
            const count = kind === 'containment_grid' ? 3 : 5;
            const startX = Math.max(45, Math.min(LD.World.region.width - 45, b.attackAimX || pCx));
            for (let i = 0; i < count; i++) {
                const offset = (i - (count - 1) / 2) * spacing;
                LD.Engine.spawnProjectile({
                    x: Math.max(36, Math.min(LD.World.region.width - 36, startX + offset)),
                    y: kind === 'blade_rain' ? 24 : 30,
                    vx: 0,
                    vy: kind === 'containment_grid' ? 560 : 470 + (i % 2) * 55,
                    r: kind === 'containment_grid' ? 12 : 8,
                    dmg: 16 + b.phase * 4,
                    team: 'enemy', life: 1.3, color: kind === 'blade_rain' ? '#facc15' : kind === 'icicle_line' ? '#bae6fd' : '#fef08a'
                });
            }
        } else if (kind === 'crystal_spikes') {
            LD.Audio.playSFX('heavy');
            LD.Engine.addShake(4, 0.16);
            const startX = Math.max(70, Math.min(LD.World.region.width - 70, b.attackAimX || pCx));
            for (const offset of [-120, -40, 40, 120]) {
                LD.Engine.spawnProjectile({
                    x: Math.max(45, Math.min(LD.World.region.width - 45, startX + offset)),
                    y: LD.World.region.groundY - 12,
                    vx: 0, vy: -430, r: 12, dmg: 20 + b.phase * 4,
                    team: 'enemy', life: 1.15, color: '#7dd3fc'
                });
            }
        } else if (kind === 'root_sweep' || kind === 'ice_wave') {
            LD.Audio.playSFX('heavy');
            LD.Engine.addShake(5, 0.18);
            const color = kind === 'root_sweep' ? '#4ade80' : '#7dd3fc';
            const count = b.phase + 2;
            for (let i = 0; i < count; i++) {
                LD.Engine.spawnProjectile({
                    x: cx + b.facing * i * 58,
                    y: LD.World.region.groundY - 14,
                    vx: b.facing * (kind === 'ice_wave' ? 410 : 350), vy: 0,
                    r: kind === 'ice_wave' ? 11 : 13,
                    dmg: 16 + b.phase * 4, team: 'enemy', life: 1.6, color
                });
            }
        } else if (kind === 'crystal_fan' || kind === 'ink_mirror') {
            LD.Audio.playSFX(kind === 'crystal_fan' ? 'solar' : 'bow');
            const aim = Math.atan2((b.attackAimY || pCy) - cy, (b.attackAimX || pCx) - cx);
            const count = kind === 'crystal_fan' ? 5 + b.phase : 3 + b.phase * 2;
            const spread = kind === 'crystal_fan' ? 0.22 : 0.15;
            const color = kind === 'crystal_fan' ? '#7dd3fc' : '#818cf8';
            for (let i = 0; i < count; i++) {
                const angle = aim + (i - (count - 1) / 2) * spread;
                const speed = kind === 'ink_mirror' && i % 2 ? 275 : 345;
                LD.Engine.spawnProjectile({ x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: 7, dmg: 15 + b.phase * 3, team: 'enemy', life: 2.4, color });
            }
        } else if (kind === 'cinder_charge' || kind === 'blink_combo') {
            LD.Audio.playSFX(kind === 'cinder_charge' ? 'heavy' : 'dodge');
            const arMin = b.arena ? b.arena.minX : 40;
            const arMax = (b.arena ? b.arena.maxX : LD.World.region.width - 40) - b.w;
            const oldX = b.x;
            const targetX = b.attackAimX || pCx;
            b.facing = targetX >= cx ? 1 : -1;
            b.x = Math.max(arMin, Math.min(arMax, targetX - b.facing * (kind === 'blink_combo' ? 86 : 132)));
            LD.Engine.spawnBurst(oldX + b.w / 2, cy, kind === 'cinder_charge' ? '#fb923c' : '#a855f7', 14, 180);
            LD.Engine.spawnBurst(b.x + b.w / 2, cy, kind === 'cinder_charge' ? '#fb923c' : '#a855f7', 16, 200);
            const reach = kind === 'blink_combo' ? 100 : 128;
            if (Math.abs(pCx - (b.x + b.w / 2)) < reach && Math.abs(pCy - cy) < 82) p.takeDamage((kind === 'blink_combo' ? 21 : 24) + b.phase * 4, b.facing);
            if (kind === 'cinder_charge') {
                for (let i = 0; i < 3; i++) LD.Engine.spawnProjectile({ x: b.x + b.w / 2 + b.facing * (40 + i * 42), y: LD.World.region.groundY - 12, vx: b.facing * 300, vy: 0, r: 8, dmg: 13 + b.phase * 3, team: 'enemy', life: 1.1, color: '#fb923c' });
            }
        } else if (kind === 'gear_spiral' || kind === 'gravity_ring' || kind === 'constellation') {
            LD.Audio.playSFX('solar');
            const count = kind === 'constellation' ? 8 + b.phase * 2 : kind === 'gear_spiral' ? 8 : 6 + b.phase;
            const rotation = kind === 'gear_spiral' ? b.animTime * 0.65 : kind === 'gravity_ring' ? Math.PI / count : 0;
            const color = kind === 'gear_spiral' ? '#f59e0b' : kind === 'gravity_ring' ? '#a78bfa' : '#fff1a8';
            for (let i = 0; i < count; i++) {
                const angle = rotation + Math.PI * 2 * i / count;
                const speed = kind === 'constellation' && i % 2 ? 360 : 270;
                LD.Engine.spawnProjectile({
                    x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                    gravity: kind === 'gravity_ring' ? 180 : 0,
                    r: kind === 'gear_spiral' ? 8 : 7, dmg: 14 + b.phase * 3,
                    team: 'enemy', life: 2.2, color
                });
            }
        } else if (kind === 'void_well') {
            LD.Audio.playSFX('bow');
            const aim = Math.atan2((b.attackAimY || pCy) - cy, (b.attackAimX || pCx) - cx);
            for (let i = -1; i <= 1; i++) {
                const angle = aim + i * 0.34;
                LD.Engine.spawnProjectile({ x: cx, y: cy, vx: Math.cos(angle) * 245, vy: Math.sin(angle) * 245, r: 13, dmg: 20 + b.phase * 3, team: 'enemy', life: 3, color: '#7c3aed' });
            }
        } else if (kind === 'laser_lattice') {
            LD.Audio.playSFX('solar');
            const dir = pCx >= (b.arena.minX + b.arena.maxX) / 2 ? 1 : -1;
            const x = dir > 0 ? b.arena.minX + 8 : b.arena.maxX - 8;
            const heights = [LD.World.region.groundY - 62, LD.World.region.groundY - 170, LD.World.region.groundY - 278];
            heights.slice(0, b.phase + 1).forEach((y, i) => {
                LD.Engine.spawnProjectile({ x, y, vx: dir * 360, vy: 0, r: 9, dmg: 18 + b.phase * 3, team: 'enemy', life: 2.4, color: i === 1 ? '#facc15' : '#fef08a' });
            });
        } else if (kind === 'votive_arc') {
            LD.Audio.playSFX('solar');
            const count = 10 + b.phase * 2;
            const safeAngle = Math.atan2((b.attackAimY || pCy) - cy, (b.attackAimX || pCx) - cx);
            for (let i = 0; i < count; i++) {
                const angle = Math.PI * 2 * i / count;
                const difference = Math.atan2(Math.sin(angle - safeAngle), Math.cos(angle - safeAngle));
                if (Math.abs(difference) < 0.32) continue;
                const speed = 260 + (i % 2) * 55;
                LD.Engine.spawnProjectile({ x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: 8, dmg: 17 + b.phase * 4, team: 'enemy', life: 2.3, color: '#c4b5fd' });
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
        if (bossId === 'last_priest') LD.Quests.completeObjective('q_last_vow', 'boss_last_priest');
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

            const kind = active.pendingAttack;
            const ground = LD.World.region.groundY;
            const aimX = active.attackAimX || active.x + active.w / 2;
            ctx.save();
            ctx.globalAlpha = 0.24 + Math.sin(active.animTime * 24) * 0.06;
            ctx.fillStyle = '#ff4d4d';
            ctx.strokeStyle = '#ff7b72';
            if (kind === 'blade_rain' || kind === 'icicle_line' || kind === 'containment_grid') {
                const spacing = kind === 'containment_grid' ? 100 : 68;
                const count = kind === 'containment_grid' ? 3 : 5;
                for (let i = 0; i < count; i++) {
                    const x = aimX + (i - (count - 1) / 2) * spacing;
                    ctx.fillRect(x - 8, 24, 16, ground - 24);
                }
            } else if (kind === 'root_sweep' || kind === 'ice_wave') {
                ctx.fillRect(0, ground - 21, LD.World.region.width, 16);
            } else if (kind === 'laser_lattice') {
                for (const y of [ground - 62, ground - 170, ground - 278]) ctx.fillRect(0, y - 5, LD.World.region.width, 10);
            } else if (kind === 'cinder_charge' || kind === 'blink_combo') {
                ctx.setLineDash([12, 9]);
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.moveTo(active.x + active.w / 2, active.y + active.h / 2);
                ctx.lineTo(aimX, active.y + active.h / 2);
                ctx.stroke();
                ctx.setLineDash([]);
            } else if (kind === 'crystal_spikes') {
                for (const offset of [-120, -40, 40, 120]) {
                    const x = aimX + offset;
                    ctx.beginPath();
                    ctx.moveTo(x - 13, ground - 8);
                    ctx.lineTo(x, ground - 48);
                    ctx.lineTo(x + 13, ground - 8);
                    ctx.closePath();
                    ctx.fill();
                }
            } else if (kind === 'votive_arc') {
                const centerX = active.x + active.w / 2;
                const centerY = active.y + active.h / 2;
                const angle = Math.atan2((active.attackAimY || centerY) - centerY, aimX - centerX);
                ctx.globalAlpha = 0.72;
                ctx.strokeStyle = '#86efac';
                ctx.lineWidth = 8;
                ctx.beginPath();
                ctx.moveTo(centerX, centerY);
                ctx.lineTo(centerX + Math.cos(angle) * 260, centerY + Math.sin(angle) * 260);
                ctx.stroke();
            }
            ctx.restore();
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
