window.LD = window.LD || {};

/* Magical Artifact Active Powers, Cycling & Tier Upgrading */
LD.Artifacts = (() => {
    const cooldowns = {};

    function getEquippedArtifacts() {
        return (LD.Inventory.ARTIFACT_SLOTS || ['artifact1', 'artifact2', 'artifact3', 'artifact4'])
            .map(slot => ({ slot, id: LD.Inventory.equipped[slot], item: LD.Items.get(LD.Inventory.equipped[slot]) }))
            .filter(e => e.item);
    }

    function getEquippedActive() {
        const actives = getEquippedArtifacts().filter(e => e.item.active);
        if (!actives.length) return null;
        const selected = actives.find(e => e.slot === LD.Inventory.state.activeArtifactSlot);
        return selected || actives[0];
    }

    function cycleActive() {
        const actives = getEquippedArtifacts().filter(e => e.item.active);
        if (!actives.length) {
            LD.UI.toast('No active Artifact equipped (equip one in Character [C]!).');
            return null;
        }
        const idx = actives.findIndex(e => e.slot === LD.Inventory.state.activeArtifactSlot);
        const next = actives[(idx + 1) % actives.length];
        LD.Inventory.state.activeArtifactSlot = next.slot;
        LD.Audio.playSFX('ui');
        LD.UI.toast(`Active Artifact: ${next.item.name} [G]`);
        return next;
    }

    function getUpgradeCost(itemId) {
        const item = LD.Items.get(itemId);
        if (!item || item.type !== 'artifact') return null;
        const tier = LD.Inventory.getArtifactTier(itemId);
        const maxT = item.maxTier || 3;
        if (tier >= maxT) return null;
        return {
            tier,
            shards: tier === 1 ? 80 : 160,
            mats: tier === 1 ? { prism_crystal: 2 } : { prism_crystal: 2, star_dust: 2 }
        };
    }

    function upgradeArtifact(itemId) {
        const cost = getUpgradeCost(itemId);
        if (!cost) {
            LD.UI.toast('Artifact is already at Max Tier!');
            return false;
        }
        if (LD.Inventory.shards < cost.shards) {
            LD.UI.toast(`Need ${cost.shards} Solar Shards to upgrade!`);
            return false;
        }
        for (const [m, q] of Object.entries(cost.mats)) {
            if (!LD.Inventory.has(m, q)) {
                LD.UI.toast(`Missing ${LD.Items.get(m)?.name || m} x${q}!`);
                return false;
            }
        }
        LD.Inventory.addShards(-cost.shards);
        for (const [m, q] of Object.entries(cost.mats)) {
            LD.Inventory.remove(m, q);
        }
        const newTier = cost.tier + 1;
        LD.Inventory.state.artifactLevels[itemId] = newTier;
        LD.Player.recalcStats();
        LD.Audio.playSFX('levelup');
        LD.UI.toast(`${LD.Items.get(itemId).name} upgraded to Tier ${newTier}!`);
        return true;
    }

    function getCooldown(id) {
        return Math.max(0, cooldowns[id] || 0);
    }

    function update(dt) {
        for (const k of Object.keys(cooldowns)) {
            if (cooldowns[k] > 0) cooldowns[k] = Math.max(0, cooldowns[k] - dt);
        }
    }

    function useActive() {
        const entry = getEquippedActive();
        if (!entry) {
            LD.UI.toast('Equip an Active Artifact in [C] to use [G]!');
            return false;
        }
        const art = entry.item;
        const p = LD.Player;
        const tier = LD.Inventory.getArtifactTier(art.id);
        const eq = p.eqBonuses || LD.Inventory.getEquipmentBonuses();
        const syns = eq.activeSynergies || new Set();

        const cdLeft = getCooldown(art.id);
        if (cdLeft > 0) {
            LD.UI.toast(`${art.name} recharging (${cdLeft.toFixed(1)}s)...`);
            return false;
        }
        const cost = syns.has('syn_architect') ? Math.ceil((art.solarCost || 10) * 0.5) : (art.solarCost || 10);
        if (p.solar < cost) {
            LD.UI.toast(`Need ${cost} Solar Energy for ${art.name}!`);
            return false;
        }
        p.solar -= cost;

        let cd = art.cooldown || 6;
        if (eq.uniqueEffects.has('quick_cooldown')) cd *= 0.7;
        if (art.uniqueEffect === 'shadow_phase' && syns.has('syn_phantom')) cd *= 0.7;
        cooldowns[art.id] = cd;

        const cx = p.x + p.w / 2;
        const cy = p.y + p.h / 2;

        switch (art.uniqueEffect) {
            case 'shadow_phase': {
                p.shadowPhaseTimer = 1.6 + tier * 0.4;
                p.invulnTimer = Math.max(p.invulnTimer, p.shadowPhaseTimer);
                LD.Engine.spawnBurst(cx, cy, '#a855f7', 20, 160);
                if (syns.has('syn_phantom')) {
                    LD.Combat.areaAttack(cx, cy, 120, Math.round(p.atk * 1.4), true);
                }
                LD.UI.toast('Shadow Phase: Pass safely through enemies & lasers!');
                break;
            }
            case 'gravity_flip': {
                p.gravityFlipTimer = p.gravityFlipTimer > 0 ? 0 : (3.2 + tier * 0.6);
                p.vy = 0;
                LD.Engine.spawnBurst(cx, cy, '#38bdf8', 18, 150);
                LD.UI.toast(p.gravityFlipTimer > 0 ? 'Gravity Reversed!' : 'Gravity Restored!');
                break;
            }
            case 'time_slow': {
                LD.World.state.timeSlowTimer = 4.2 + tier * 0.8 + (syns.has('syn_rift') ? 1.5 : 0);
                LD.Engine.spawnBurst(cx, cy, '#67e8f9', 24, 200);
                LD.UI.toast('Time Fragment: World hazards & foes slowed!');
                break;
            }
            case 'void_pulse': {
                const dmg = Math.round(p.atk * (1.8 + tier * 0.35));
                LD.Combat.areaAttack(cx, cy, 165, dmg, true);
                LD.World.breakWallsInRadius(cx, cy, 165, true);
                LD.Engine.addShake(7, 0.22);
                LD.UI.toast('Void Heart Nova!');
                break;
            }
            case 'solar_lance': {
                const dmg = Math.round(p.atk * (1.7 + tier * 0.35) * (syns.has('syn_supernova') ? 1.35 : 1));
                LD.Engine.spawnProjectile({
                    team: 'player', x: cx, y: cy - 4,
                    vx: p.facing * 720, vy: 0, r: 9, dmg, color: '#facc15', life: 1.1, pierce: true, damageKind: 'solar'
                });
                LD.World.breakWallsInRadius(cx + p.facing * 60, cy, 90, false);
                LD.Audio.playSFX('solar');
                break;
            }
            case 'crystal_platform': {
                LD.World.spawnTempPlatform(p.x - 42, p.y + p.h + 2, 124, 16, 7 + tier * 2);
                LD.Engine.spawnBurst(cx, p.y + p.h, '#60a5fa', 14, 120);
                LD.UI.toast('Crystal Platform conjured!');
                break;
            }
            case 'echo_reveal': {
                LD.World.state.echoRevealTimer = 10 + tier * 3;
                LD.World.activateNearResonance(cx, cy, 220);
                for (const e of (LD.Enemies.list || [])) {
                    if (Math.hypot((e.x + e.w / 2) - cx, (e.y + e.h / 2) - cy) < 240) {
                        e.mercy = Math.min(100, e.mercy + 20);
                    }
                }
                LD.Engine.spawnBurst(cx, cy, '#a5f3fc', 24, 220);
                LD.UI.toast('Echo Bell rings! Hidden paths & secret walls revealed!');
                break;
            }
            case 'dawn_cataclysm': {
                const dmg = Math.round(p.atk * (2.6 + tier * 0.5));
                LD.Combat.areaAttack(cx, cy, 230, dmg, true);
                if (LD.Engine.state.projectiles) {
                    for (let i = LD.Engine.state.projectiles.length - 1; i >= 0; i--) {
                        if (LD.Engine.state.projectiles[i].team !== 'player') LD.Engine.state.projectiles.splice(i, 1);
                    }
                }
                LD.Engine.addShake(11, 0.35);
                LD.UI.toast('FIRST LIGHT SMITE!');
                break;
            }
            case 'votive_ward': {
                const radius = 150 + tier * 20;
                const projectiles = LD.Engine.state.projectiles || [];
                for (let i = projectiles.length - 1; i >= 0; i--) {
                    const shot = projectiles[i];
                    if (shot.team !== 'player' && Math.hypot(shot.x - cx, shot.y - cy) <= radius) projectiles.splice(i, 1);
                }
                p.invulnTimer = Math.max(p.invulnTimer, 0.65 + tier * 0.18);
                p.shieldTimer = Math.max(p.shieldTimer, 2.2 + tier * 0.6);
                p.heal(10 + tier * 5);
                LD.Engine.spawnBurst(cx, cy, '#c4b5fd', 24, 200);
                LD.Audio.playSFX('solar');
                LD.UI.toast('The Votive Seal rings. Hostile shots fade inside its quiet ward.');
                break;
            }
        }
        LD.Audio.playSFX('resonator');
        return true;
    }

    return {
        getEquippedArtifacts,
        getEquippedActive,
        cycleActive,
        getUpgradeCost,
        upgradeArtifact,
        getCooldown,
        update,
        useActive
    };
})();
