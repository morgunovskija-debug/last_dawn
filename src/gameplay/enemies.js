window.LD = window.LD || {};

LD.Enemies = (() => {
    const TEMPLATES = {
        pip_slime:        { name: 'Pip (Moss Slime)',    w: 36, h: 32, hp: 28,  dmg: 4,  spd: 55,  detect: 240, xp: 20, shards: [12, 18], loot: ['slime_sabre', 'moss_vest'], behavior: 'timid', isStarterDuo: true,
                            acts: [
                                { label: 'Smile and offer a warm greeting', mercy: 60, reply: '*Bloop!* Y-you aren\'t going to squish me?!' },
                                { label: 'Hum softly with the Solar Resonator', mercy: 100, reply: '*Happy wiggle!* That song feels like warm sunshine! Can I come with you?' },
                                { label: 'Check Pip\'s feelings', mercy: 25, reply: 'Pip is shivering from the strange red sky. Loves kindness & moss.' }
                            ] },
        stray_drone:      { name: 'Bzz-7 (Scout Drone)', w: 36, h: 36, hp: 32,  dmg: 5,  spd: 75,  detect: 260, xp: 24, shards: [15, 22], loot: ['drone_bow', 'drone_helm'], behavior: 'timid', isStarterDuo: true,
                            acts: [
                                { label: 'Wave peacefully and lower your weapon', mercy: 55, reply: '*BEEP?* Threat level dropping... You are not a raider!' },
                                { label: 'Sync your Solar Resonator frequency', mercy: 100, reply: '*CHIME!* Resonator recognized! Ally protocol ready—let me join you!' },
                                { label: 'Inspect Bzz-7\'s chassis', mercy: 25, reply: 'Bzz-7\'s battery is low and lonely after its crew vanished.' }
                            ] },
        corrupted_wolf:   { name: 'Corrupted Hound',   w: 36, h: 32, hp: 50,  dmg: 11, spd: 145, detect: 320, xp: 24, shards: [8, 15],  loot: ['healing_potion', 'slime_gel', 'ancient_gear'], behavior: 'melee',
                            acts: [
                                { label: 'Pet carefully & soothe the solar flare burn', mercy: 50, reply: 'The hound\'s red glare softens into a quiet whimper.' },
                                { label: 'Play a calming Resonator chime', mercy: 65, reply: 'Its trembling stops; it tilts its head curiously.' }
                            ] },
        ancient_sentinel: { name: 'Ancient Sentinel',  w: 40, h: 48, hp: 90,  dmg: 16, spd: 95,  detect: 360, xp: 40, shards: [14, 24], loot: ['ancient_gear', 'sentinel_helm', 'supply_crate'], behavior: 'shield_melee',
                            acts: [
                                { label: 'Present your Solar Resonator crest', mercy: 55, reply: 'SENTINEL OPTICS: Architect crest detected... standing down.' },
                                { label: 'Recite the Asterion Peace Protocol', mercy: 70, reply: 'The sentinel lowers its spear in salute.' }
                            ] },
        solar_wisp:       { name: 'Solar Flare Wisp',  w: 34, h: 34, hp: 65,  dmg: 14, spd: 115, detect: 420, xp: 35, shards: [12, 20], loot: ['solar_vial', 'star_dust', 'amber_charm'], behavior: 'ranged_fly',
                            acts: [
                                { label: 'Absorb excess static gently', mercy: 60, reply: 'The flickering wisp dims into a cheerful golden spark!' },
                                { label: 'Spin your Resonator in rhythm', mercy: 60, reply: 'The wisp dances happily around your shoulders.' }
                            ] },
        shadow_lurker:    { name: 'Shadow Lurker',     w: 38, h: 42, hp: 105, dmg: 19, spd: 155, detect: 380, xp: 52, shards: [18, 28], loot: ['shadow_core', 'solar_vial', 'prism_crystal'], behavior: 'ambush',
                            acts: [
                                { label: 'Dim your light to show no hostility', mercy: 55, reply: 'The shadow creature steps back, surprised by your courtesy.' },
                                { label: 'Promise to protect the cavern\'s quiet', mercy: 65, reply: 'It nods slowly from the violet mist.' }
                            ] },
        ash_raider:       { name: 'Ash Faction Raider',w: 38, h: 48, hp: 115, dmg: 20, spd: 130, detect: 400, xp: 55, shards: [20, 32], loot: ['ash_hatchet', 'healing_potion', 'iron_band'], behavior: 'melee',
                            acts: [
                                { label: 'Tell them about the shelter evacuation', mercy: 55, reply: '"Wait... there\'s really room in the Citadel bunkers?"' },
                                { label: 'Offer a spare Solar Tonic', mercy: 70, reply: '"Hmph. Maybe not all wanderers are scavengers."' }
                            ] },
        elite_warden:     { name: 'Elite Brass Warden',w: 48, h: 56, hp: 175, dmg: 24, spd: 105, detect: 380, xp: 90, shards: [35, 50], loot: ['spark_gauntlets', 'greater_potion', 'ancient_gear'], behavior: 'elite',
                            acts: [
                                { label: 'Show Asterion Override Frequency', mercy: 50, reply: 'WARDEN CORE: Peace sub-routine awakening...' },
                                { label: 'Honor its long vigil', mercy: 60, reply: 'The massive warden bows one knee.' }
                            ] },
        solar_titan:      { name: 'Solar Titan',       w: 52, h: 58, hp: 220, dmg: 28, spd: 95,  detect: 420, xp: 110,shards: [42, 60], loot: ['phoenix_ash', 'crimson_loop', 'greater_potion'], behavior: 'ranged_heavy',
                            acts: [
                                { label: 'Vent its overheating plasma ring', mercy: 55, reply: 'The titan lets out a grateful steam sigh!' },
                                { label: 'Play the Sun Phoenix harmony', mercy: 60, reply: 'Its blazing fists cool down.' }
                            ] },
        void_harbinger:   { name: 'Void Harbinger',    w: 48, h: 56, hp: 210, dmg: 26, spd: 120, detect: 440, xp: 115,shards: [44, 65], loot: ['shadow_core', 'greater_potion', 'prism_crystal'], behavior: 'ranged_fly',
                            acts: [
                                { label: 'Acknowledge the Sun\'s dark burden', mercy: 55, reply: 'The harbinger\'s purple eyes blink in recognition.' },
                                { label: 'Share Nyx\'s peaceful resonance', mercy: 65, reply: 'It folds its void wings calmly.' }
                            ] }
    };

    let list = [];

    function spawnForRegion(reg) {
        list = [];
        for (const sp of reg.enemies || []) {
            if (sp.uniqueId && LD.World.state.flags[`${sp.uniqueId}_resolved`]) continue;
            const t = TEMPLATES[sp.type];
            if (!t) continue;
            const corrScale = t.isStarterDuo ? 1 : (1 + (LD.World.state.corruption / 260));
            list.push({
                type: sp.type,
                uniqueId: sp.uniqueId || null,
                name: t.name,
                x: sp.x, y: sp.y,
                spawnX: sp.x,
                w: t.w, h: t.h,
                vx: 0, vy: 0,
                facing: -1,
                hp: Math.round(t.hp * corrScale),
                maxHp: Math.round(t.hp * corrScale),
                mercy: 0,
                dmg: Math.round(t.dmg * corrScale),
                spd: t.spd,
                detect: t.detect,
                xp: t.xp,
                shards: t.shards,
                loot: t.loot,
                acts: t.acts || [],
                isStarterDuo: !!t.isStarterDuo,
                behavior: t.behavior,
                shielded: false,
                attackTimer: 0.9 + Math.random(),
                windupTimer: 0,
                hurtTimer: 0,
                burnTimer: 0,
                animTime: Math.random() * 4,
                dead: false,
                spared: false
            });
        }
    }

    function update(dt) {
        const reg = LD.World.region;
        const p = LD.Player;
        if (!reg) return;

        for (const en of list) {
            if (en.dead || en.spared) continue;
            en.animTime += dt;
            if (en.hurtTimer > 0) en.hurtTimer -= dt;
            if (en.burnTimer > 0) {
                en.burnTimer -= dt;
                en.hp -= 6 * dt;
                if (en.hp <= 0) { kill(en); continue; }
            }

            const dx = (p.x + p.w / 2) - (en.x + en.w / 2);
            const dy = (p.y + p.h / 2) - (en.y + en.h / 2);
            const dist = Math.hypot(dx, dy);

            if (en.hurtTimer <= 0) {
                if (en.behavior === 'timid') {
                    en.facing = dx >= 0 ? 1 : -1;
                    en.vx = Math.sin(en.animTime * 1.4) * 24;
                    if (dist < 75 && en.mercy < 100) {
                        en.attackTimer -= dt;
                        if (en.attackTimer <= 0) {
                            en.attackTimer = 2.6;
                            // Weak playful bump only if player stands right on top of them
                            if (Math.abs(dx) < 34 && Math.abs(dy) < 40) {
                                p.takeDamage(en.dmg, en.facing);
                            }
                        }
                    }
                } else if (dist < en.detect) {
                    en.facing = dx >= 0 ? 1 : -1;
                    en.shielded = (en.behavior === 'shield_melee' || en.behavior === 'elite') && en.windupTimer <= 0 && dist > 90 && Math.sin(en.animTime * 2) > 0.35;

                    if (en.behavior === 'ranged_fly' || en.behavior === 'ranged_heavy') {
                        if (dist > 220) en.vx = en.facing * en.spd;
                        else if (dist < 130) en.vx = -en.facing * en.spd * 0.7;
                        else en.vx = 0;

                        en.attackTimer -= dt;
                        if (en.attackTimer <= 0) {
                            en.attackTimer = 2.1;
                            const ang = Math.atan2(dy, dx);
                            LD.Engine.spawnProjectile({
                                x: en.x + en.w / 2, y: en.y + en.h * 0.4,
                                vx: Math.cos(ang) * 300, vy: Math.sin(ang) * 300,
                                r: 6, dmg: en.dmg, team: 'enemy', life: 2.2,
                                color: en.type === 'void_harbinger' ? '#a76df2' : '#ff6438'
                            });
                        }
                    } else {
                        if (Math.abs(dx) > 42) {
                            en.vx = en.facing * (en.behavior === 'ambush' && dist < 180 ? en.spd * 1.3 : en.spd);
                        } else {
                            en.vx = 0;
                            en.attackTimer -= dt;
                            if (en.attackTimer <= 0 && en.windupTimer <= 0) {
                                en.windupTimer = 0.38;
                            }
                        }

                        if (en.windupTimer > 0) {
                            en.windupTimer -= dt;
                            if (en.windupTimer <= 0) {
                                en.attackTimer = 1.3;
                                if (Math.abs(dx) < 62 && Math.abs(dy) < 56) {
                                    p.takeDamage(en.dmg, en.facing);
                                }
                            }
                        }
                    }
                } else {
                    en.vx = Math.sin(en.animTime * 0.8) * en.spd * 0.35;
                    if (Math.abs(en.vx) > 5) en.facing = en.vx > 0 ? 1 : -1;
                }
            }

            if (en.behavior === 'ranged_fly') {
                en.y += Math.sin(en.animTime * 3) * 28 * dt;
            } else {
                en.vy = Math.min(800, en.vy + 1400 * dt);
                en.y += en.vy * dt;
                if (en.y + en.h >= reg.groundY) {
                    en.y = reg.groundY - en.h;
                    en.vy = 0;
                }
            }

            en.x = Math.max(40, Math.min(reg.width - en.w - 40, en.x + en.vx * dt));
        }
    }

    function openTalkNearest() {
        const p = LD.Player;
        let best = null;
        let bestD = 150;
        for (const en of list) {
            if (en.dead || en.spared) continue;
            const d = Math.hypot((p.x + p.w / 2) - (en.x + en.w / 2), (p.y + p.h / 2) - (en.y + en.h / 2));
            if (d < bestD) { bestD = d; best = en; }
        }
        if (!best) return false;
        openTalk(best);
        return true;
    }

    function openTalk(en) {
        const hasHalo = LD.Inventory.getEquipmentBonuses().uniqueEffects.has('mercy_boost');
        const mercyMult = hasHalo ? 1.35 : 1.0;

        LD.UI.openCustomModal(`ACT / TALK — ${en.name}`, (body) => {
            function drawAct() {
                const spareReady = en.mercy >= 100 || en.hp <= en.maxHp * 0.25;
                body.innerHTML = `
                    <div class="act-box">
                        <div class="act-header">
                            <canvas id="actPortrait" width="64" height="64" class="act-portrait"></canvas>
                            <div style="flex:1">
                                <div style="font-weight:700;color:${spareReady ? '#facc15' : '#fff'}">${en.name} ${spareReady ? '★ SPAREABLE!' : ''}</div>
                                <div class="small-note">HP: ${Math.ceil(en.hp)}/${en.maxHp} · Mercy: ${Math.min(100, Math.round(en.mercy))}%</div>
                                <div class="stat-bar stam-bar" style="margin-top:6px"><div class="bar-fill" style="width:${Math.min(100, en.mercy)}%"></div></div>
                            </div>
                        </div>
                        <p id="actReply" class="act-reply">"${en.lastReply || (en.isStarterDuo ? 'It looks at you nervously, unsure if you are friend or foe.' : 'It watches your Solar Resonator closely.')}"</p>
                        <div id="actChoices" class="dlg-choices"></div>
                    </div>`;
                const pCtx = body.querySelector('#actPortrait').getContext('2d');
                pCtx.imageSmoothingEnabled = false;
                const spr = LD.Sprites.getEnemySprite(en.type, 0);
                pCtx.drawImage(spr, 0, 0, 64, 64);

                const chBox = body.querySelector('#actChoices');
                for (const act of en.acts) {
                    const b = document.createElement('button');
                    b.className = 'dlg-choice-btn';
                    b.textContent = `[ACT] ${act.label}`;
                    b.onclick = () => {
                        en.mercy = Math.min(100, en.mercy + Math.round(act.mercy * mercyMult));
                        en.lastReply = act.reply;
                        LD.Audio.playSFX('mercy');
                        drawAct();
                    };
                    chBox.appendChild(b);
                }

                const spareBtn = document.createElement('button');
                spareBtn.className = 'dlg-choice-btn';
                spareBtn.style.borderColor = spareReady ? '#facc15' : '#475569';
                spareBtn.style.color = spareReady ? '#facc15' : '#94a3b8';
                spareBtn.disabled = !spareReady;
                spareBtn.textContent = spareReady
                    ? (en.isStarterDuo ? `★ [SPARE & RECRUIT] Befriend ${en.name}` : `★ [SPARE] Let ${en.name} go peacefully`)
                    : '[SPARE] (Raise Mercy to 100% or lower HP below 25%)';
                spareBtn.onclick = () => {
                    LD.UI.closeModal();
                    spare(en);
                };
                chBox.appendChild(spareBtn);
            }
            drawAct();
        });
    }

    function spare(en) {
        if (en.dead || en.spared) return;
        en.spared = true;
        LD.Audio.playSFX('mercy');
        LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h / 2, '#facc15', 18, 170);
        LD.Engine.spawnText(en.x + en.w / 2, en.y - 16, 'SPARED!', '#facc15', 16);
        LD.Player.gainXP(en.xp);
        LD.Inventory.addShards(en.shards[1]);
        LD.World.recordSpare();

        if (en.uniqueId) {
            LD.World.state.flags[`${en.uniqueId}_resolved`] = true;
            LD.World.state.flags[`${en.uniqueId}_ally`] = true;
            LD.World.recruitCompanion(en.uniqueId);
            LD.Quests.incrementObjective('q_first_contact', 'meet_duo');
            LD.UI.toast(`${en.name} joined you as a Companion!`);
        } else {
            LD.UI.toast(`Spared ${en.name}! (+${en.xp} XP, +${en.shards[1]} Shards)`);
        }
        if (LD.World.state.currentRegionId === 'city_last_light') {
            LD.Quests.incrementObjective('q_evacuation', 'slay_city');
        }
    }

    function kill(en) {
        if (en.dead || en.spared) return;
        en.dead = true;
        LD.World.recordKill();
        LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h / 2, '#ff6b6b', 16, 170);
        LD.Player.gainXP(en.xp);

        const shardAmt = en.shards[0] + Math.floor(Math.random() * (en.shards[1] - en.shards[0] + 1));
        if (en.uniqueId) {
            LD.World.state.flags[`${en.uniqueId}_resolved`] = true;
            // Guaranteed Weapon & Armor drop when killing the two opening enemies
            for (const gearId of en.loot) {
                LD.World.dropLoot(en.x + en.w / 2, en.y + en.h / 2, gearId, 0);
            }
            LD.World.dropLoot(en.x + en.w / 2, en.y + en.h / 2, null, shardAmt);
            LD.Quests.incrementObjective('q_first_contact', 'meet_duo');
            LD.UI.toast(`Defeated ${en.name} and looted their Weapons & Armor!`);
        } else {
            const dropItem = Math.random() < 0.50 ? en.loot[Math.floor(Math.random() * en.loot.length)] : null;
            LD.World.dropLoot(en.x + en.w / 2, en.y + en.h / 2, dropItem, shardAmt);
        }

        const regId = LD.World.state.currentRegionId;
        if (regId === 'city_last_light') LD.Quests.incrementObjective('q_evacuation', 'slay_city');
    }

    function render(ctx) {
        for (const en of list) {
            if (en.dead || en.spared) continue;
            const frame = Math.floor(en.animTime * (Math.abs(en.vx) > 20 ? 9 : 5)) % 4;
            const spr = LD.Sprites.getEnemySprite(en.type, frame);

            ctx.save();
            ctx.translate(Math.round(en.x + en.w / 2), Math.round(en.y + en.h));
            ctx.scale(en.facing, 1);
            const stride = Math.sin(en.animTime * (Math.abs(en.vx) > 20 ? 12 : 3));
            ctx.scale(1 + stride * 0.025, 1 - stride * 0.025);
            if (en.hurtTimer > 0) ctx.filter = 'brightness(2)';
            ctx.drawImage(spr, -spr.width / 2, -spr.height);
            ctx.restore();

            if (en.windupTimer > 0) {
                ctx.fillStyle = '#ff4d4d';
                ctx.font = 'bold 16px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('!', en.x + en.w / 2, en.y - 18);
                ctx.textAlign = 'left';
            }
            if (en.mercy >= 100 || en.hp <= en.maxHp * 0.25) {
                ctx.fillStyle = '#facc15';
                ctx.font = 'bold 11px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('[T] SPARE', en.x + en.w / 2, en.y - 16);
                ctx.textAlign = 'left';
            }

            // HP + Mercy micro-bars
            ctx.fillStyle = 'rgba(0,0,0,0.7)';
            ctx.fillRect(en.x, en.y - 11, en.w, 7);
            ctx.fillStyle = '#e95b68';
            ctx.fillRect(en.x, en.y - 11, en.w * Math.max(0, en.hp / en.maxHp), 4);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(en.x, en.y - 7, en.w * Math.min(1, en.mercy / 100), 3);
        }
    }

    return {
        get list() { return list; },
        spawnForRegion,
        update,
        openTalkNearest,
        openTalk,
        spare,
        kill,
        render
    };
})();
