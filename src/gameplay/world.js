window.LD = window.LD || {};

LD.World = (() => {
    const state = {
        currentRegionId: 'forgotten_lands',
        region: null,
        unlockedRegions: ['hq', 'forgotten_lands'],
        flags: {},
        hqLevels: {
            workshop: 0, research: 0, training: 0, medical: 0, reactor: 0, archive: 0, defenses: 0
        },
        allyTrust: { argos: 50, solara: 50, nyx: 50 },
        corruption: 28,
        openedChests: [],
        activatedMechanisms: [],
        groundLoot: [],
        stormTimer: 0,
        hazardCooldown: 0,
        nearbyInteractable: null
    };

    function reset() {
        state.region = null;
        state.stormTimer = 0;
        state.hazardCooldown = 0;
        state.nearbyInteractable = null;
        state.currentRegionId = 'forgotten_lands';
        state.unlockedRegions = ['hq', 'forgotten_lands'];
        state.flags = {};
        state.hqLevels = { workshop: 0, research: 0, training: 0, medical: 0, reactor: 0, archive: 0, defenses: 0 };
        state.allyTrust = { argos: 50, solara: 50, nyx: 50 };
        state.corruption = 28;
        state.openedChests = [];
        state.activatedMechanisms = [];
        state.groundLoot = [];
    }

    function recalcCorruption() {
        let base = 30;
        if (state.flags.argos_outcome === 'kill') base += 12;
        if (state.flags.argos_outcome === 'free') base -= 8;
        if (state.flags.solara_outcome === 'kill') base += 18;
        if (state.flags.solara_outcome === 'free') base -= 14;
        if (state.flags.nyx_outcome === 'kill') base += 10;
        if (state.flags.nyx_outcome === 'free') base -= 6;
        base -= state.hqLevels.reactor * 7;
        state.corruption = Math.max(5, Math.min(95, base));
    }

    function loadRegion(regionId, spawnX = null) {
        const reg = LD.REGIONS[regionId];
        if (!reg) return;
        state.currentRegionId = regionId;
        state.region = reg;
        if (!state.unlockedRegions.includes(regionId)) {
            state.unlockedRegions.push(regionId);
        }

        LD.Engine.state.projectiles = [];
        state.groundLoot = [];
        LD.Bosses.clear();
        LD.Enemies.spawnForRegion(reg);

        const p = LD.Player;
        p.resetMotion();
        p.x = spawnX !== null ? spawnX : reg.spawn.x;
        p.y = reg.spawn.y;
        p.vx = 0;
        p.vy = 0;

        LD.UI.showRegionBanner(reg.name, reg.subtitle);
        LD.Audio.playMusic(reg.music || 'explore_forest');

        // Quest region visit hooks
        if (regionId === 'ashen_desert') {
            LD.Quests.start('q_sun_phoenix', true);
            LD.Quests.completeObjective('q_sun_phoenix', 'visit_desert');
        } else if (regionId === 'underground_kingdom') {
            LD.Quests.start('q_devourer', true);
            LD.Quests.completeObjective('q_devourer', 'visit_caves');
        } else if (regionId === 'city_last_light') {
            LD.Quests.start('q_heart_dawn', true);
            LD.Quests.completeObjective('q_heart_dawn', 'visit_city');
        } else if (regionId === 'heart_of_sun') {
            LD.Quests.start('q_heart_dawn', true);
            LD.Quests.completeObjective('q_heart_dawn', 'visit_heart');
        }
    }

    function dropLoot(x, y, itemId = null, shards = 0) {
        state.groundLoot.push({
            x, y,
            vy: -190,
            vx: (Math.random() - 0.5) * 90,
            itemId,
            shards
        });
    }

    function getNearestInteractable() {
        const reg = state.region;
        if (!reg) return null;
        const px = LD.Player.x + LD.Player.w / 2;
        const py = LD.Player.y + LD.Player.h / 2;
        let best = null;
        let bestDist = 78;

        for (const it of reg.interactables || []) {
            const d = Math.hypot(px - it.x, py - it.y);
            if (d < bestDist) {
                bestDist = d;
                best = { kind: 'interactable', data: it, label: it.label };
            }
        }
        for (const npc of reg.npcs || []) {
            if (npc.requiresFlag && !state.flags[npc.requiresFlag]) continue;
            const d = Math.hypot(px - npc.x, py - npc.y);
            if (d < bestDist) {
                bestDist = d;
                best = { kind: 'npc', data: npc, label: `[E] Talk to ${npc.name}` };
            }
        }
        for (const ch of reg.chests || []) {
            if (state.openedChests.includes(ch.id)) continue;
            const d = Math.hypot(px - ch.x, py - ch.y);
            if (d < bestDist) {
                bestDist = d;
                best = { kind: 'chest', data: ch, label: `[E] Open ${ch.isSecret ? 'Secret Cache' : 'Chest'}` };
            }
        }
        for (const m of reg.mechanisms || []) {
            if (state.activatedMechanisms.includes(m.id)) continue;
            const d = Math.hypot(px - m.x, py - m.y);
            if (d < bestDist) {
                bestDist = d;
                best = { kind: 'mechanism', data: m, label: `[E / Q] ${m.label}` };
            }
        }
        return best;
    }

    function interact() {
        const target = getNearestInteractable();
        if (!target) return false;
        LD.Player.interactTimer = 0.25;

        if (target.kind === 'npc') {
            LD.Dialogue.start(target.data.dlg);
            return true;
        }

        if (target.kind === 'chest') {
            const ch = target.data;
            state.openedChests.push(ch.id);
            LD.Audio.playSFX('loot');
            LD.Engine.spawnBurst(ch.x, ch.y, '#f5b942', 16, 170);
            if (ch.shards) {
                LD.Inventory.addShards(ch.shards);
                LD.Engine.spawnText(ch.x, ch.y - 25, `+${ch.shards} Shards`, '#f5b942');
            }
            for (const itemId of ch.items || []) {
                LD.Inventory.add(itemId, 1);
            }
            if (ch.isSecret) LD.UI.toast('Secret Cache Discovered!');
            return true;
        }

        if (target.kind === 'mechanism') {
            activateMechanism(target.data);
            return true;
        }

        if (target.kind === 'interactable') {
            const it = target.data;
            if (it.type === 'shrine') {
                LD.Player.fullRestore();
                LD.Audio.playSFX('solar');
                LD.Engine.spawnBurst(it.x, it.y, '#54d68c', 18, 160);
                LD.SaveSystem.autosave();
                LD.UI.toast('Health, Stamina & Solar restored. Progress autosaved.');
            } else if (it.type === 'hq_terminal') {
                LD.UI.openPanel('hq');
            } else if (it.type === 'lore') {
                LD.Inventory.unlockDocument(it.docId);
                const doc = LD.Items.get(it.docId);
                LD.UI.toast(`Recovered ${doc.name}`);
                LD.Quests.onDocumentRead();
            } else if (it.type === 'portal') {
                if (it.requiresBoss && !state.flags[`${it.requiresBoss}_resolved`]) {
                    LD.UI.toast(`Defeat or resolve ${it.requiresBoss.toUpperCase()} first!`);
                    return true;
                }
                if (it.requiresFlag && !state.flags[it.requiresFlag]) {
                    LD.UI.toast('This path is sealed.');
                    return true;
                }
                LD.Audio.playSFX('solar');
                loadRegion(it.targetRegion, it.targetX);
            } else if (it.type === 'final_console') {
                if (it.requiresBoss && !state.flags[`${it.requiresBoss}_resolved`]) {
                    LD.UI.toast('Defeat the Solaris Containment Vessel first!');
                    return true;
                }
                LD.Dialogue.start('final_choice');
            }
            return true;
        }
        return false;
    }

    function activateMechanism(m) {
        if (state.activatedMechanisms.includes(m.id)) return;
        state.activatedMechanisms.push(m.id);
        if (m.flag) state.flags[m.flag] = true;
        if (m.rewardItem) LD.Inventory.add(m.rewardItem, 1);
        if (m.rewardAbility) LD.Player.unlockAbility(m.rewardAbility);
        if (m.rewardItem === 'sun_cipher') {
            LD.Quests.start('q_nyx_truth', true);
            LD.Quests.completeObjective('q_nyx_truth', 'find_cipher');
        }
        LD.Audio.playSFX('levelup');
        LD.Engine.spawnBurst(m.x, m.y, '#48c9e8', 20, 200);
        LD.UI.toast(`Mechanism Activated: ${m.label}`);
    }

    function update(dt) {
        const reg = state.region;
        if (!reg) return;

        // Ambient solar ash / ember particles based on corruption
        state.stormTimer += dt;
        const spawnChance = 0.08 + (state.corruption / 100) * 0.25;
        if (Math.random() < spawnChance) {
            const cam = LD.Engine.state.camera;
            const px = cam.x + Math.random() * cam.w;
            const py = cam.y + Math.random() * cam.h * 0.6;
            const col = state.corruption > 55 ? '#ff5454' : reg.palette.accent;
            LD.Engine.spawnParticle(px, py, -22 - state.corruption * 0.3, 24, col, 3, 1.4, 0);
        }

        // Boss trigger check
        if (reg.bossTrigger && !state.flags[`${reg.bossTrigger.bossId}_resolved`] && !LD.Bosses.active) {
            if (LD.Player.x >= reg.bossTrigger.triggerX) {
                LD.Bosses.spawn(reg.bossTrigger);
            }
        }

        // Ground loot physics & pickup
        const p = LD.Player;
        for (let i = state.groundLoot.length - 1; i >= 0; i--) {
            const l = state.groundLoot[i];
            l.vy += 800 * dt;
            l.x += l.vx * dt;
            l.y += l.vy * dt;
            if (l.y >= reg.groundY - 10) {
                l.y = reg.groundY - 10;
                l.vy = 0;
                l.vx *= 0.8;
            }
            if (Math.hypot((p.x + p.w / 2) - l.x, (p.y + p.h / 2) - l.y) < 42) {
                if (l.shards) {
                    LD.Inventory.addShards(l.shards);
                    LD.Engine.spawnText(l.x, l.y - 16, `+${l.shards} Shards`, '#f5b942');
                }
                if (l.itemId) LD.Inventory.add(l.itemId, 1);
                LD.Audio.playSFX('loot');
                state.groundLoot.splice(i, 1);
            }
        }

        // Environmental hazards
        if (state.hazardCooldown > 0) state.hazardCooldown -= dt;
        for (const hz of reg.hazards || []) {
            if (LD.Engine.rectOverlap(p.x, p.y, p.w, p.h, hz.x, hz.y, hz.w, hz.h)) {
                if (state.hazardCooldown <= 0) {
                    p.takeDamage(hz.dmg, p.facing * -1);
                    state.hazardCooldown = 0.85;
                }
            }
        }

        state.nearbyInteractable = getNearestInteractable();
        LD.UI.setInteractPrompt(state.nearbyInteractable ? state.nearbyInteractable.label : null);
    }

    function renderMenuSky(ctx, w, h) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#131626');
        g.addColorStop(1, '#3b212a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = 'rgba(245, 185, 66, 0.25)';
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.35, 120, 0, Math.PI * 2);
        ctx.fill();
    }

    function renderBackground(ctx, cam, w, h) {
        const pal = state.region ? state.region.palette : LD.REGIONS.forgotten_lands.palette;
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, pal.skyTop);
        g.addColorStop(1, pal.skyBot);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        const background = { ashen_desert: 'desert', underground_kingdom: 'cavern', heart_of_sun: 'core' }[state.currentRegionId] || 'landscape';
        const landscape = LD.Art.images[background];
        if (landscape) {
            const width = Math.max(w * 1.15, h * landscape.naturalWidth / landscape.naturalHeight);
            const height = width * landscape.naturalHeight / landscape.naturalWidth;
            const progress = Math.max(0, Math.min(1, cam.x / Math.max(1, (state.region?.width || w) - cam.w)));
            ctx.drawImage(landscape, -(width - w) * progress, -(height - h) * 0.3, width, height);
            ctx.fillStyle = state.currentRegionId === 'hq' ? 'rgba(10,25,44,0.3)' : 'rgba(7,15,22,0.12)';
            ctx.fillRect(0, 0, w, h);
            if (state.corruption > 35) {
                ctx.fillStyle = `rgba(160,25,40,${(state.corruption - 35) / 220})`;
                ctx.fillRect(0, 0, w, h);
            }
            return;
        }

        // Solar corruption crimson veil
        if (state.corruption > 35) {
            ctx.fillStyle = `rgba(180, 30, 45, ${((state.corruption - 35) / 100) * 0.32})`;
            ctx.fillRect(0, 0, w, h);
        }

        // Dying Sun Orb in background
        const sunX = w * 0.74 - cam.x * 0.04;
        const sunY = h * 0.24;
        ctx.fillStyle = 'rgba(245, 185, 66, 0.16)';
        ctx.beginPath();
        ctx.arc(sunX, sunY, 92, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.sun;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
        ctx.fill();

        // Parallax layer 1: Distant mountains/spires
        ctx.fillStyle = 'rgba(14, 16, 28, 0.45)';
        const p1 = -(cam.x * 0.15) % 320;
        for (let x = p1 - 320; x < w + 320; x += 160) {
            ctx.beginPath();
            ctx.moveTo(x, h);
            ctx.lineTo(x + 80, h * 0.48);
            ctx.lineTo(x + 160, h);
            ctx.fill();
        }

        // Parallax layer 2: Midground silhouettes
        ctx.fillStyle = 'rgba(10, 12, 22, 0.55)';
        const p2 = -(cam.x * 0.35) % 240;
        for (let x = p2 - 240; x < w + 240; x += 120) {
            ctx.fillRect(x + 20, h * 0.58, 18, h * 0.42);
            ctx.fillRect(x + 12, h * 0.56, 34, 10);
        }
    }

    function renderWorld(ctx, cam) {
        const reg = state.region;
        if (!reg) return;
        const time = state.stormTimer;

        function glow(x, y, color, radius) {
            ctx.save();
            ctx.globalAlpha = 0.12 + Math.sin(time * 3 + x) * 0.035;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.ellipse(x, y, radius, radius * 0.7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Platforms & Ground
        for (const pl of reg.platforms) {
            if (pl.x + pl.w < cam.x - 40 || pl.x > cam.x + cam.w + 40) continue;
            ctx.fillStyle = reg.palette.ground;
            ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
            ctx.fillStyle = reg.palette.trim;
            ctx.fillRect(pl.x, pl.y, pl.w, 6);
            // Pixel brick/stone texture notches
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            for (let tx = pl.x; tx < pl.x + pl.w; tx += 32) {
                ctx.fillRect(tx, pl.y + 8, 2, Math.min(10, pl.h - 8));
            }
            // Deterministic stone courses keep the foreground readable against the painted scenery.
            ctx.save();
            ctx.beginPath();
            ctx.rect(pl.x, pl.y, pl.w, pl.h);
            ctx.clip();
            ctx.strokeStyle = 'rgba(6,12,18,0.3)';
            ctx.lineWidth = 1;
            const left = Math.max(pl.x, Math.floor(cam.x / 56) * 56 - 56);
            const right = Math.min(pl.x + pl.w, cam.x + cam.w + 56);
            for (let row = 0; row < Math.min(pl.h, cam.h) / 24; row++) {
                const y = pl.y + 12 + row * 24;
                ctx.beginPath();
                ctx.moveTo(left, y);
                ctx.lineTo(right, y);
                for (let x = left - (row % 2) * 28; x < right; x += 56) {
                    ctx.moveTo(x, y);
                    ctx.lineTo(x, y + 24);
                }
                ctx.stroke();
            }
            ctx.fillStyle = 'rgba(170,195,160,0.23)';
            for (let x = left; x < right; x += 13) {
                const height = 2 + Math.abs(Math.sin(x * 7.1)) * 4;
                ctx.fillRect(x, pl.y, 5, height);
            }
            const shade = ctx.createLinearGradient(0, pl.y + 6, 0, pl.y + Math.min(180, pl.h));
            shade.addColorStop(0, 'rgba(4,9,15,0)');
            shade.addColorStop(1, 'rgba(4,9,15,0.72)');
            ctx.fillStyle = shade;
            ctx.fillRect(pl.x, pl.y + 6, pl.w, pl.h);
            ctx.restore();
        }

        // HQ Stations visual structures
        if (reg.id === 'hq') {
            for (const st of LD.HQ_STATIONS) {
                const lvl = state.hqLevels[st.id] || 0;
                ctx.fillStyle = lvl > 0 ? '#2b3a55' : '#1b2030';
                ctx.fillRect(st.x - 36, st.y - 34, 72, 86);
                ctx.strokeStyle = lvl > 0 ? '#f5b942' : '#4a5370';
                ctx.lineWidth = 2;
                ctx.strokeRect(st.x - 36, st.y - 34, 72, 86);
                ctx.fillStyle = lvl > 0 ? '#f5b942' : '#8e97b3';
                ctx.font = 'bold 11px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(`${st.name} (Lv ${lvl})`, st.x, st.y - 42);
                ctx.textAlign = 'left';
            }
        }

        // Hazards
        for (const hz of reg.hazards || []) {
            ctx.fillStyle = hz.type === 'thorns' ? '#7d2038' : (hz.type === 'void' ? '#572ca3' : '#e84a27');
            ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
            ctx.fillStyle = '#fff3b0';
            for (let sx = hz.x + 6; sx < hz.x + hz.w; sx += 16) {
                ctx.fillRect(sx, hz.y - 4, 4, 4);
            }
        }

        // Mechanisms
        for (const m of reg.mechanisms || []) {
            const done = state.activatedMechanisms.includes(m.id);
            glow(m.x, m.y, done ? '#48c9e8' : '#f5b942', 38);
            if (LD.Art.drawProp(ctx, 'pillar', m.x, m.y + 40, 70, 105)) continue;
            ctx.fillStyle = done ? '#48c9e8' : '#58627a';
            ctx.fillRect(m.x - 12, m.y - 24, 24, 60);
            ctx.fillStyle = done ? '#fff' : '#f5b942';
            ctx.fillRect(m.x - 5, m.y - 16, 10, 10);
        }

        // Chests
        for (const ch of reg.chests || []) {
            const opened = state.openedChests.includes(ch.id);
            if (!opened) glow(ch.x, ch.y + 6, ch.isSecret ? '#a76df2' : '#f5b942', 30);
            if (LD.Art.drawProp(ctx, opened ? 'open' : 'closed', ch.x, ch.y + 28, 66, 74)) continue;
            ctx.fillStyle = opened ? '#3e3a32' : (ch.isSecret ? '#7e4cc7' : '#8c5a2b');
            ctx.fillRect(ch.x - 16, ch.y, 32, 22);
            ctx.fillStyle = opened ? '#666' : '#f5b942';
            ctx.fillRect(ch.x - 16, ch.y, 32, 4);
            ctx.fillRect(ch.x - 3, ch.y + 6, 6, 6);
        }

        // Interactables
        for (const it of reg.interactables || []) {
            if (it.type === 'portal') {
                glow(it.x, it.y, '#48c9e8', 54);
                ctx.save();
                ctx.translate(it.x, it.y);
                ctx.strokeStyle = '#8ff6ff';
                ctx.lineWidth = 2;
                for (let i = 0; i < 7; i++) {
                    const angle = time * 1.8 + i * Math.PI * 2 / 7;
                    const x = Math.cos(angle) * 25;
                    const y = Math.sin(angle) * 43;
                    ctx.fillStyle = '#c7fbff';
                    ctx.fillRect(x - 1, y - 1, 3, 3);
                }
                ctx.beginPath();
                ctx.ellipse(0, 0, 23 + Math.sin(time * 3) * 2, 43, 0, time, time + Math.PI * 1.5);
                ctx.stroke();
                ctx.restore();
                ctx.fillStyle = 'rgba(72, 201, 232, 0.28)';
                ctx.beginPath();
                ctx.ellipse(it.x, it.y, 20, 40, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#48c9e8';
                ctx.lineWidth = 2;
                ctx.stroke();
            } else if (it.type === 'shrine') {
                glow(it.x, it.y, '#54d68c', 46);
                if (LD.Art.drawProp(ctx, 'shrine', it.x, it.y + 55, 86, 110)) continue;
                ctx.fillStyle = '#44c788';
                ctx.fillRect(it.x - 8, it.y - 14, 16, 42);
                ctx.fillStyle = '#fff3b0';
                ctx.fillRect(it.x - 4, it.y - 24, 8, 8);
            } else if (it.type === 'lore') {
                glow(it.x, it.y, '#5aa9ff', 30);
                if (LD.Art.drawProp(ctx, 'lore', it.x, it.y + 30, 55, 65)) continue;
                ctx.fillStyle = '#5aa9ff';
                ctx.fillRect(it.x - 10, it.y - 10, 20, 28);
                ctx.fillStyle = '#fff';
                ctx.fillRect(it.x - 6, it.y - 4, 12, 3);
            } else {
                glow(it.x, it.y, '#f5b942', 42);
                if (LD.Art.drawProp(ctx, 'terminal', it.x, it.y + 56, 90, 100)) continue;
                ctx.fillStyle = '#f5b942';
                ctx.fillRect(it.x - 14, it.y - 18, 28, 44);
                ctx.fillStyle = '#111';
                ctx.fillRect(it.x - 9, it.y - 12, 18, 12);
            }
        }

        // NPCs
        for (const npc of reg.npcs || []) {
            if (npc.requiresFlag && !state.flags[npc.requiresFlag]) continue;
            const spr = LD.Sprites.getNpcSprite(npc.sprite);
            ctx.save();
            ctx.translate(npc.x, npc.y + 64);
            ctx.scale(1, 1 + Math.sin(time * 2 + npc.x) * 0.015);
            ctx.drawImage(spr, -spr.width / 2, -spr.height);
            ctx.restore();
            ctx.fillStyle = '#f5b942';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(npc.name, npc.x, npc.y - spr.height + 56);
            ctx.textAlign = 'left';
        }

        // Ground Loot
        for (const l of state.groundLoot) {
            const bob = Math.sin(time * 4 + l.x) * 3;
            glow(l.x, l.y, l.itemId ? '#5aa9ff' : '#f5b942', 16);
            ctx.save();
            ctx.translate(l.x, l.y + bob);
            ctx.rotate(time * 1.5);
            ctx.fillStyle = l.itemId ? '#5aa9ff' : '#f5b942';
            ctx.fillRect(-5, -5, 10, 10);
            ctx.fillStyle = '#fff';
            ctx.fillRect(-2, -2, 4, 4);
            ctx.restore();
        }
    }

    return {
        state,
        get region() { return state.region; },
        reset,
        recalcCorruption,
        loadRegion,
        dropLoot,
        interact,
        activateMechanism,
        update,
        renderMenuSky,
        renderBackground,
        renderWorld
    };
})();
