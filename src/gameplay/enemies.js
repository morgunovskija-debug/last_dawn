window.LD = window.LD || {};

LD.Enemies = (() => {
    const TEMPLATES = {
        corrupted_wolf:   { name: 'Corrupted Hound',   w: 36, h: 32, hp: 50,  dmg: 11, spd: 145, detect: 320, xp: 24, shards: [8, 15],  loot: ['healing_potion', 'ancient_gear'], behavior: 'melee' },
        ancient_sentinel: { name: 'Ancient Sentinel',  w: 40, h: 48, hp: 90,  dmg: 16, spd: 95,  detect: 360, xp: 40, shards: [14, 24], loot: ['ancient_gear', 'sentinel_helm'], behavior: 'shield_melee' },
        solar_wisp:       { name: 'Solar Flare Wisp',  w: 34, h: 34, hp: 65,  dmg: 14, spd: 115, detect: 420, xp: 35, shards: [12, 20], loot: ['solar_vial', 'amber_charm'], behavior: 'ranged_fly' },
        shadow_lurker:    { name: 'Shadow Lurker',     w: 38, h: 42, hp: 105, dmg: 19, spd: 155, detect: 380, xp: 52, shards: [18, 28], loot: ['shadow_core', 'solar_vial'], behavior: 'ambush' },
        ash_raider:       { name: 'Ash Faction Raider',w: 38, h: 48, hp: 115, dmg: 20, spd: 130, detect: 400, xp: 55, shards: [20, 32], loot: ['ash_hatchet', 'healing_potion', 'iron_band'], behavior: 'melee' },
        elite_warden:     { name: 'Elite Brass Warden',w: 48, h: 56, hp: 175, dmg: 24, spd: 105, detect: 380, xp: 90, shards: [35, 50], loot: ['spark_gauntlets', 'greater_potion', 'ancient_gear'], behavior: 'elite' },
        solar_titan:      { name: 'Solar Titan',       w: 52, h: 58, hp: 220, dmg: 28, spd: 95,  detect: 420, xp: 110,shards: [42, 60], loot: ['phoenix_ash', 'crimson_loop', 'greater_potion'], behavior: 'ranged_heavy' },
        void_harbinger:   { name: 'Void Harbinger',    w: 48, h: 56, hp: 210, dmg: 26, spd: 120, detect: 440, xp: 115,shards: [44, 65], loot: ['shadow_core', 'greater_potion'], behavior: 'ranged_fly' }
    };

    let list = [];

    function spawnForRegion(reg) {
        list = [];
        for (const sp of reg.enemies || []) {
            const t = TEMPLATES[sp.type];
            if (!t) continue;
            const corrScale = 1 + (LD.World.state.corruption / 250);
            list.push({
                type: sp.type,
                name: t.name,
                x: sp.x, y: sp.y,
                spawnX: sp.x,
                w: t.w, h: t.h,
                vx: 0, vy: 0,
                facing: -1,
                hp: Math.round(t.hp * corrScale),
                maxHp: Math.round(t.hp * corrScale),
                dmg: Math.round(t.dmg * corrScale),
                spd: t.spd,
                detect: t.detect,
                xp: t.xp,
                shards: t.shards,
                loot: t.loot,
                behavior: t.behavior,
                shielded: false,
                attackTimer: 0.6 + Math.random(),
                windupTimer: 0,
                hurtTimer: 0,
                burnTimer: 0,
                animTime: Math.random() * 4,
                dead: false
            });
        }
    }

    function update(dt) {
        const reg = LD.World.region;
        const p = LD.Player;
        if (!reg) return;

        for (const en of list) {
            if (en.dead) continue;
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
                if (dist < en.detect) {
                    en.facing = dx >= 0 ? 1 : -1;

                    // Shield behavior
                    en.shielded = (en.behavior === 'shield_melee' || en.behavior === 'elite') && en.windupTimer <= 0 && dist > 90 && Math.sin(en.animTime * 2) > 0.35;

                    if (en.behavior === 'ranged_fly' || en.behavior === 'ranged_heavy') {
                        if (dist > 220) en.vx = en.facing * en.spd;
                        else if (dist < 130) en.vx = -en.facing * en.spd * 0.7;
                        else en.vx = 0;

                        en.attackTimer -= dt;
                        if (en.attackTimer <= 0) {
                            en.attackTimer = 2.0;
                            const ang = Math.atan2(dy, dx);
                            LD.Engine.spawnProjectile({
                                x: en.x + en.w / 2,
                                y: en.y + en.h * 0.4,
                                vx: Math.cos(ang) * 320,
                                vy: Math.sin(ang) * 320,
                                r: 6,
                                dmg: en.dmg,
                                team: 'enemy',
                                life: 2.2,
                                color: en.type === 'void_harbinger' ? '#a76df2' : '#ff6438'
                            });
                        }
                    } else {
                        // Melee / Ambush / Elite
                        if (Math.abs(dx) > 42) {
                            en.vx = en.facing * (en.behavior === 'ambush' && dist < 180 ? en.spd * 1.3 : en.spd);
                        } else {
                            en.vx = 0;
                            en.attackTimer -= dt;
                            if (en.attackTimer <= 0 && en.windupTimer <= 0) {
                                en.windupTimer = 0.35; // telegraph before hit
                            }
                        }

                        if (en.windupTimer > 0) {
                            en.windupTimer -= dt;
                            if (en.windupTimer <= 0) {
                                en.attackTimer = 1.25;
                                if (Math.abs(dx) < 62 && Math.abs(dy) < 56) {
                                    p.takeDamage(en.dmg, en.facing);
                                }
                            }
                        }
                    }
                } else {
                    // Gentle patrol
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

    function kill(en) {
        if (en.dead) return;
        en.dead = true;
        LD.Engine.spawnBurst(en.x + en.w / 2, en.y + en.h / 2, '#ff6b6b', 16, 170);
        LD.Player.gainXP(en.xp);

        const shardAmt = en.shards[0] + Math.floor(Math.random() * (en.shards[1] - en.shards[0] + 1));
        const dropItem = Math.random() < 0.42 ? en.loot[Math.floor(Math.random() * en.loot.length)] : null;
        LD.World.dropLoot(en.x + en.w / 2, en.y + en.h / 2, dropItem, shardAmt);

        const regId = LD.World.state.currentRegionId;
        if (regId === 'forgotten_lands') LD.Quests.incrementObjective('q_awakening', 'slay_r1');
        if (regId === 'city_last_light') LD.Quests.incrementObjective('q_evacuation', 'slay_city');
    }

    function render(ctx) {
        for (const en of list) {
            if (en.dead) continue;
            const frame = Math.floor(en.animTime * 5) % 2;
            const spr = LD.Sprites.getEnemySprite(en.type, frame);

            ctx.save();
            ctx.translate(Math.round(en.x + en.w / 2), Math.round(en.y + en.h));
            ctx.scale(en.facing, 1);
            const stride = Math.sin(en.animTime * (Math.abs(en.vx) > 20 ? 12 : 3));
            ctx.scale(1 + stride * 0.025, 1 - stride * 0.025);
            ctx.rotate(en.windupTimer > 0 ? -0.12 : stride * 0.025);
            if (en.hurtTimer > 0) ctx.filter = 'brightness(2)';
            ctx.drawImage(spr, -spr.width / 2, -spr.height);
            ctx.restore();

            // Windup warning indicator
            if (en.windupTimer > 0) {
                ctx.fillStyle = '#ff4d4d';
                ctx.font = 'bold 16px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('!', en.x + en.w / 2, en.y - 16);
                ctx.textAlign = 'left';
            }
            if (en.shielded) {
                ctx.strokeStyle = '#5aa9ff';
                ctx.lineWidth = 2;
                ctx.strokeRect(en.x - 3, en.y - 3, en.w + 6, en.h + 6);
            }

            // Health bar
            ctx.fillStyle = 'rgba(0,0,0,0.65)';
            ctx.fillRect(en.x, en.y - 10, en.w, 5);
            ctx.fillStyle = '#e95b68';
            ctx.fillRect(en.x, en.y - 10, en.w * Math.max(0, en.hp / en.maxHp), 5);
        }
    }

    return {
        get list() { return list; },
        spawnForRegion,
        update,
        kill,
        render
    };
})();
