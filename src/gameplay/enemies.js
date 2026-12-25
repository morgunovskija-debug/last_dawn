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

    if (LD.ENEMY_CATALOGUE) {
        for (const [k, v] of Object.entries(LD.ENEMY_CATALOGUE)) {
            TEMPLATES[k] = {
                ...v,
                acts: (TEMPLATES[k] && TEMPLATES[k].acts) || v.acts || [
                    { label: `Observe ${v.name}'s pattern and step calmly`, mercy: 55, reply: `${v.name} hesitates as your Resonator hums peacefully.` },
                    { label: `Extend a Resonator harmony toward ${v.name}`, mercy: 65, reply: `${v.name} lowers its guard, calmed by the steady light.` }
                ]
            };
        }
    }

    let list = [];

    function spawnSummon(type, x, y) {
        const reg = LD.World.region;
        const t = TEMPLATES[type];
        if (!reg || !t || list.length >= 24) return null;
        const en = {
            type,
            uniqueId: null,
            spawnKey: null,
            name: t.name,
            x: Math.max(60, Math.min(reg.width - 80, x)),
            y,
            spawnX: x,
            w: t.w, h: t.h,
            vx: 0, vy: 0,
            facing: -1,
            hp: Math.round(t.hp * 0.65),
            maxHp: Math.round(t.hp * 0.65),
            mercy: 0, actCount: 0, actAwaitingDamage: false,
            actDamageRequired: Math.max(6, Math.ceil(t.hp * 0.08)),
            damageSinceAct: 0,
            dmg: Math.round(t.dmg * 0.85),
            spd: t.spd, detect: t.detect, xp: Math.round(t.xp * 0.5),
            shards: [6, 12], loot: t.loot, acts: t.acts,
            summonType: t.summonType || null,
            isStarterDuo: false, behavior: t.behavior,
            shielded: false, attackTimer: 0.9, windupTimer: 0, hurtTimer: 0, burnTimer: 0,
            animTime: Math.random() * 4, dead: false, spared: false, isSummon: true
        };
        list.push(en);
        LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h / 2, '#a855f7', 10, 130);
        return en;
    }

    function spawnForRegion(reg) {
        list = [];
        (reg.enemies || []).forEach((sp, idx) => {
            const spawnKey = sp.uniqueId || `${reg.id}_e${idx}`;
            if (sp.uniqueId && LD.World.state.flags[`${sp.uniqueId}_resolved`]) return;
            if (LD.World.state.resolvedEnemies.includes(spawnKey)) return;
            const t = TEMPLATES[sp.type];
            if (!t) return;
            const corruptionScale = 1 + (LD.World.state.corruption / 260);
            const corrScale = t.isStarterDuo ? 1 : corruptionScale * 1.12;
            const damageScale = t.isStarterDuo ? 1 : corruptionScale * 1.16;
            list.push({
                type: sp.type,
                uniqueId: sp.uniqueId || null,
                spawnKey,
                name: t.name,
                x: sp.x, y: sp.y,
                spawnX: sp.x,
                w: t.w, h: t.h,
                vx: 0, vy: 0,
                facing: -1,
                hp: Math.round(t.hp * corrScale),
                maxHp: Math.round(t.hp * corrScale),
                mercy: 0,
                actCount: 0,
                actAwaitingDamage: false,
                actDamageRequired: Math.max(6, Math.ceil(t.hp * corrScale * 0.1)),
                damageSinceAct: 0,
                dmg: Math.round(t.dmg * damageScale),
                spd: t.spd,
                detect: t.detect,
                xp: t.xp,
                shards: t.shards,
                loot: t.loot,
                acts: t.acts || [],
                summonType: t.summonType || null,
                isStarterDuo: !!t.isStarterDuo,
                behavior: t.behavior,
                shielded: false,
                attackTimer: t.isStarterDuo ? 0.9 + Math.random() : 0.72 + Math.random() * 0.78,
                windupTimer: 0,
                hurtTimer: 0,
                burnTimer: 0,
                animTime: Math.random() * 4,
                dead: false,
                spared: false
            });
        });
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
                recordDamageAfterAct(en, 6 * dt);
                if (en.hp <= 0) { kill(en); continue; }
            }

            const dx = (p.x + p.w / 2) - (en.x + en.w / 2);
            const dy = (p.y + p.h / 2) - (en.y + en.h / 2);
            const dist = Math.hypot(dx, dy);

            if (!en.isStarterDuo) {
                LD.EnemyTactics.update(en, dt, p, reg);
            } else if (en.hurtTimer <= 0) {
                en.facing = dx >= 0 ? 1 : -1;
                en.vx = Math.sin(en.animTime * 1.4) * 24;
                if (dist < 75 && en.mercy < 100) {
                    en.attackTimer -= dt;
                    if (en.attackTimer <= 0) {
                        en.attackTimer = 2.6;
                        if (Math.abs(dx) < 34 && Math.abs(dy) < 40) p.takeDamage(en.dmg, en.facing);
                    }
                }
            }

            if (en.behavior === 'ranged_fly' || en.behavior === 'swooper') {
                en.y += Math.sin(en.animTime * 3) * 28 * dt;
                en.y = Math.max(120, Math.min((reg.groundY || 520) - en.h - 24, en.y));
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
        if (best.actAwaitingDamage) {
            const remaining = Math.max(0, Math.ceil(best.actDamageRequired - best.damageSinceAct));
            const finishStep = best.mercy >= 100 && best.actCount >= 2 ? ' before you can spare.' : ' before the next ACT.';
            LD.UI.toast(`${best.name}: deal ${remaining} more HP damage${finishStep}`);
            return true;
        }
        if (best.mercy >= 100 && best.actCount >= 2) {
            spare(best);
            return true;
        }
        openTalk(best);
        return true;
    }

    function recordDamageAfterAct(en, amount) {
        if (!en.actAwaitingDamage || en.hp <= 0) return;
        en.damageSinceAct = Math.min(en.actDamageRequired, en.damageSinceAct + amount);
        if (en.damageSinceAct < en.actDamageRequired) return;

        en.actAwaitingDamage = false;
        en.actDamageReady = true;
        const readyToSpare = en.mercy >= 100 && en.actCount >= 2;
        const message = readyToSpare
            ? `${en.name} is ready to be spared! Press [T] nearby.`
            : `${en.name} opens up again! Press [T] to ACT.`;
        LD.Engine.spawnText(en.x + en.w / 2, en.y - 30, readyToSpare ? 'READY TO SPARE' : 'ACT READY', readyToSpare ? '#ffe07a' : '#9ee8d7', 14);
        LD.UI.toast(message);
    }

    function openTalk(en) {
        if (en.actAwaitingDamage) {
            var remaining = Math.max(0, Math.ceil(en.actDamageRequired - en.damageSinceAct));
            LD.UI.toast("Deal " + remaining + " more HP damage before ACTing again.");
            return false;
        }
        if (en.mercy >= 100 && en.actCount >= 2) {
            spare(en);
            return true;
        }

        var hasHalo = LD.Inventory.getEquipmentBonuses().uniqueEffects.has("mercy_boost");
        var mercyMult = hasHalo ? 1.35 : 1.0;
        LD.UI.openCustomModal("ACT / TALK - " + en.name, function(body) {
            body.innerHTML =
                '<div class="act-box">' +
                    '<div class="act-header">' +
                        '<canvas id="actPortrait" width="64" height="64" class="act-portrait"></canvas>' +
                        '<div style="flex:1">' +
                            '<div style="font-weight:700;color:#fff">' + en.name + '</div>' +
                            '<div class="small-note">HP: ' + Math.ceil(en.hp) + '/' + en.maxHp + ' | Mercy: ' + Math.min(100, Math.round(en.mercy)) + '% | ACTs: ' + en.actCount + '</div>' +
                            '<div class="stat-bar stam-bar" style="margin-top:6px"><div class="bar-fill" style="width:' + Math.min(100, en.mercy) + '%"></div></div>' +
                            '<div class="act-cycle-note">Choose one ACT, then deal ' + en.actDamageRequired + ' HP damage before your next ACT. Use at least two ACTs; after full Mercy, hit once more and press T to spare.</div>' +
                        '</div>' +
                    '</div>' +
                    '<p class="act-reply">"' + (en.lastReply || (en.isStarterDuo ? "It looks at you nervously, unsure if you are friend or foe." : "It watches your Solar Resonator closely.")) + '"</p>' +
                    '<div id="actChoices" class="dlg-choices"></div>' +
                '</div>';
            var portrait = body.querySelector("#actPortrait").getContext("2d");
            portrait.imageSmoothingEnabled = false;
            portrait.drawImage(LD.Sprites.getEnemySprite(en.type, 0), 0, 0, 64, 64);

            var choices = body.querySelector("#actChoices");
            for (var i = 0; i < en.acts.length; i++) {
                (function(act) {
                    var button = document.createElement("button");
                    button.className = "dlg-choice-btn";
                    button.textContent = "[ACT] " + act.label;
                    button.onclick = function() {
                        en.mercy = Math.min(100, en.mercy + Math.round(act.mercy * mercyMult));
                        en.lastReply = act.reply;
                        en.actCount++;
                        en.actAwaitingDamage = true;
                        en.actDamageReady = false;
                        en.damageSinceAct = 0;
                        en.actDamageRequired = Math.max(6, Math.ceil(en.maxHp * 0.1));
                        LD.Audio.playSFX("mercy");
                        LD.UI.closeModal();
                        LD.UI.toast(en.mercy >= 100 && en.actCount >= 2
                            ? en.name + " is at full Mercy. Deal " + en.actDamageRequired + " HP damage, then press [T] to spare."
                            : en.mercy >= 100
                                ? en.name + " has full Mercy. Deal " + en.actDamageRequired + " HP damage, then press [T] for one more ACT."
                            : en.name + " heard you. Deal " + en.actDamageRequired + " HP damage before the next ACT.");
                    };
                    choices.appendChild(button);
                })(en.acts[i]);
            }

            var spareButton = document.createElement("button");
            spareButton.className = "dlg-choice-btn";
            spareButton.style.borderColor = "#475569";
            spareButton.style.color = "#94a3b8";
            spareButton.disabled = true;
            spareButton.textContent = "[SPARE] Complete an ACT and damage cycle first";
            choices.appendChild(spareButton);
        });
    }

    function spare(en) {
        if (en.dead || en.spared) return;
        en.spared = true;
        if (en.spawnKey && !LD.World.state.resolvedEnemies.includes(en.spawnKey)) {
            LD.World.state.resolvedEnemies.push(en.spawnKey);
        }
        LD.Journal.record(en.type, 'spare');
        LD.Companions.gainXP(16);
        LD.Audio.playSFX('mercy');
        LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h / 2, '#facc15', 18, 170);
        LD.Engine.spawnText(en.x + en.w / 2, en.y - 16, 'SPARED!', '#facc15', 16);
        const spareXp = Math.round(en.xp * 0.7);
        const spareShards = en.shards[0];
        LD.Player.gainXP(spareXp);
        LD.Inventory.addShards(spareShards);
        LD.World.recordSpare();

        if (en.uniqueId) {
            LD.World.state.flags[`${en.uniqueId}_resolved`] = true;
            LD.World.state.flags[`${en.uniqueId}_ally`] = true;
            LD.World.recruitCompanion(en.uniqueId);
            LD.Quests.incrementObjective('q_first_contact', 'meet_duo');
            LD.UI.toast(`${en.name} joined you as a Companion!`);
        } else {
            LD.UI.toast(`Spared ${en.name}! (+${spareXp} XP, +${spareShards} Shards)`);
        }
        if (LD.World.state.currentRegionId === 'city_last_light') {
            LD.Quests.incrementObjective('q_evacuation', 'slay_city');
        }
        LD.Companions.refreshQuests();
    }

    function kill(en) {
        if (en.dead || en.spared) return;
        en.dead = true;
        if (LD.Inventory.getEquipmentBonuses().uniqueEffects.has('kill_siphon')) {
            LD.Player.heal(12);
        }
        if (en.behavior === 'exploder') {
            for (let i = 0; i < 6; i++) {
                const a = (Math.PI * 2 / 6) * i;
                LD.Engine.spawnProjectile({
                    x: en.x + en.w / 2, y: en.y + en.h / 2,
                    vx: Math.cos(a) * 240, vy: Math.sin(a) * 240,
                    r: 7, dmg: Math.round(en.dmg * 0.85), team: 'enemy', life: 1.5, color: '#fb923c'
                });
            }
        }
        if (en.spawnKey && !LD.World.state.resolvedEnemies.includes(en.spawnKey)) {
            LD.World.state.resolvedEnemies.push(en.spawnKey);
        }
        LD.Journal.record(en.type, 'kill');
        LD.Companions.gainXP(10);
        LD.World.recordKill();
        LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h / 2, '#ff6b6b', 16, 170);
        LD.Player.gainXP(Math.round(en.xp * 1.9));

        const shardAmt = Math.round(en.shards[1] * 3.5);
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
            const dropItem = Math.random() < 0.65 ? en.loot[Math.floor(Math.random() * en.loot.length)] : null;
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
            const centerX = en.x + en.w / 2;
            const groundY = LD.World.region?.groundY || en.y + en.h;
            const isWindingUp = en.windupTimer > 0;

            // A crisp contact shadow and a pulsing charge halo make attacks and height easier to read.
            ctx.save();
            ctx.globalAlpha = en.behavior === 'ranged_fly' ? 0.22 : 0.32;
            ctx.fillStyle = '#030817';
            ctx.beginPath();
            ctx.ellipse(centerX, groundY + 1, en.w * 0.7, en.behavior === 'ranged_fly' ? 5 : 7, 0, 0, Math.PI * 2);
            ctx.fill();
            if (isWindingUp || en.mercy > 0 || en.actDamageReady) {
                const aura = isWindingUp ? '#ff795f' : en.mercy > 0 ? '#facc15' : '#66d9d4';
                ctx.globalAlpha = isWindingUp ? 0.16 + Math.sin(en.animTime * 18) * 0.06 : 0.18;
                ctx.fillStyle = aura;
                ctx.beginPath();
                ctx.ellipse(centerX, en.y + en.h * 0.58, en.w * (isWindingUp ? 0.9 : 0.78), en.h * 0.62, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 0.7;
                ctx.strokeStyle = aura;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.ellipse(centerX, en.y + en.h * 0.58, en.w * 0.62, en.h * 0.5, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.restore();

            ctx.save();
            const windupShake = isWindingUp ? Math.sin(en.animTime * 42) * 1.5 : 0;
            ctx.translate(Math.round(centerX + windupShake), Math.round(en.y + en.h));
            ctx.scale(en.facing, 1);
            const stride = Math.sin(en.animTime * (Math.abs(en.vx) > 20 ? 12 : 3));
            const chargePulse = isWindingUp ? Math.sin(en.animTime * 16) * 0.035 : 0;
            ctx.scale(1 + stride * 0.025 + chargePulse, 1 - stride * 0.025 - chargePulse);
            if (en.hurtTimer > 0) ctx.filter = 'brightness(2)';
            ctx.drawImage(spr, -spr.width / 2, -spr.height);
            ctx.restore();

            const player = LD.Player;
            const closeEnough = Math.hypot((player.x + player.w / 2) - centerX, (player.y + player.h / 2) - (en.y + en.h / 2)) < 150;
            const awaitingDamage = !!en.actAwaitingDamage;
            if (closeEnough) {
                const progress = Math.floor(en.damageSinceAct || 0);
                const canSpare = en.mercy >= 100 && en.actCount >= 2;
                const label = awaitingDamage
                    ? "DAMAGE " + progress + "/" + en.actDamageRequired + " - " + (canSpare ? "SPARE" : "ACT")
                    : canSpare ? "[T] SPARE" : "[T] ACT";
                const color = canSpare && !awaitingDamage ? "#ffe07a" : awaitingDamage ? "#ffb78d" : "#a9f1dc";
                ctx.font = '16px "Dawn Pixel", monospace';
                ctx.textAlign = "center";
                const width = ctx.measureText(label).width + 16;
                const tagY = en.y - 62;
                ctx.fillStyle = "#071222ef";
                ctx.fillRect(centerX - width / 2, tagY - 15, width, 19);
                ctx.strokeStyle = color;
                ctx.lineWidth = 1;
                ctx.strokeRect(centerX - width / 2, tagY - 15, width, 19);
                ctx.fillStyle = color;
                ctx.fillText(label, centerX, tagY - 1);
                ctx.textAlign = "left";
            }

            // The warning, guard state and slim health bars remain readable over any background.
            LD.EnemyTactics.renderWarning(ctx, en);
            const barX = en.x - 2;
            const barY = en.y - 12;
            const barW = en.w + 4;
            ctx.fillStyle = '#050b17';
            ctx.fillRect(barX - 1, barY - 1, barW + 2, 9);
            ctx.strokeStyle = '#b7c8d6';
            ctx.lineWidth = 1;
            ctx.strokeRect(barX - 1, barY - 1, barW + 2, 9);
            ctx.fillStyle = '#351b31';
            ctx.fillRect(barX, barY, barW, 4);
            ctx.fillStyle = '#e95b68';
            ctx.fillRect(barX, barY, barW * Math.max(0, en.hp / en.maxHp), 4);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(barX, barY + 5, barW * Math.min(1, en.mercy / 100), 2);
            if (en.shielded) {
                ctx.fillStyle = '#8ed8eb';
                ctx.beginPath();
                ctx.moveTo(barX + barW + 5, barY - 2);
                ctx.lineTo(barX + barW + 9, barY + 2);
                ctx.lineTo(barX + barW + 5, barY + 6);
                ctx.lineTo(barX + barW + 1, barY + 2);
                ctx.closePath();
                ctx.fill();
            }
        }
    }

    return {
        get catalogue() { return TEMPLATES; },
        get list() { return list; },
        spawnForRegion,
        spawnSummon,
        update,
        recordDamageAfterAct,
        openTalkNearest,
        openTalk,
        spare,
        kill,
        render
    };
})();
