window.LD = window.LD || {};

LD.World = (() => {
    const state = {
        currentRegionId: 'solar_lab',
        region: null,
        unlockedRegions: ['solar_lab'],
        flags: {},
        hqLevels: {
            workshop: 0, research: 0, training: 0, medical: 0, reactor: 0, archive: 0, defenses: 0
        },
        allyTrust: { argos: 50, solara: 50, nyx: 50 },
        companions: [],
        companionProgress: {},
        journal: LD.Journal.fresh(),
        kills: 0,
        spares: 0,
        puzzlesSolved: 0,
        dayRemaining: 7,
        corruption: 25,
        openedChests: [],
        activatedMechanisms: [],
        resolvedEnemies: [],
        groundLoot: [],
        stormTimer: 0,
        timeSlowTimer: 0,
        echoRevealTimer: 0,
        brokenWalls: [],
        tempPlatforms: [],
        movingPlatStates: [],
        crumbleStates: {},
        fallingHazardStates: [],
        companionTick: 0,
        hazardCooldown: 0,
        nearbyInteractable: null
    };

    function reset() {
        state.region = null;
        state.stormTimer = 0;
        state.timeSlowTimer = 0;
        state.echoRevealTimer = 0;
        state.brokenWalls = [];
        state.tempPlatforms = [];
        state.movingPlatStates = [];
        state.crumbleStates = {};
        state.fallingHazardStates = [];
        state.companionTick = 0;
        state.hazardCooldown = 0;
        state.nearbyInteractable = null;
        state.currentRegionId = 'solar_lab';
        state.unlockedRegions = ['solar_lab'];
        state.flags = {};
        state.hqLevels = { workshop: 0, research: 0, training: 0, medical: 0, reactor: 0, archive: 0, defenses: 0 };
        state.allyTrust = { argos: 50, solara: 50, nyx: 50 };
        state.companions = [];
        state.companionProgress = {};
        state.journal = LD.Journal.fresh();
        state.kills = 0;
        state.spares = 0;
        state.puzzlesSolved = 0;
        state.dayRemaining = 7;
        state.corruption = 25;
        state.openedChests = [];
        state.activatedMechanisms = [];
        state.resolvedEnemies = [];
        state.groundLoot = [];
    }

    function recordKill() {
        state.kills++;
        recalcCorruption();
    }

    function recordSpare() {
        state.spares++;
        recalcCorruption();
    }

    function recruitCompanion(id) {
        if (!state.companions.includes(id)) {
            state.companions.push(id);
            LD.Companions.recruit(id);
        }
    }

    function recalcCorruption() {
        let base = 26 + state.kills * 4 - state.spares * 3;
        if (state.flags.argos_outcome === 'kill') base += 10;
        if (state.flags.argos_outcome === 'free') base -= 8;
        if (state.flags.solara_outcome === 'kill') base += 16;
        if (state.flags.solara_outcome === 'free') base -= 12;
        if (state.flags.nyx_outcome === 'kill') base += 10;
        if (state.flags.nyx_outcome === 'free') base -= 8;
        base -= state.hqLevels.reactor * 8;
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
        if (typeof reg.dayNumber === 'number') {
            state.dayRemaining = Math.min(state.dayRemaining, reg.dayNumber);
        }

        LD.Engine.state.projectiles = [];
        state.groundLoot = [];
        state.tempPlatforms = [];
        state.crumbleStates = {};
        state.movingPlatStates = (reg.movingPlatforms || []).map(mp => ({ ...mp, _dx: 0 }));
        state.fallingHazardStates = (reg.fallingHazards || []).map((fh, i) => ({
            ...fh, active: false, fallY: fh.y, timer: 1.0 + i * 0.7
        }));
        LD.Bosses.clear();
        LD.Enemies.spawnForRegion(reg);

        const p = LD.Player;
        p.resetMotion();
        p.x = spawnX !== null ? spawnX : reg.spawn.x;
        p.y = reg.spawn.y;
        p.vx = 0;
        p.vy = 0;
        state.nearbyInteractable = null;
        LD.UI.setInteractPrompt(null);
        const camera = LD.Engine.state.camera;
        camera.x = Math.max(0, Math.min(Math.max(0, reg.width - camera.w), p.x + p.w / 2 - camera.w / 2));
        camera.y = Math.max(0, Math.min(Math.max(0, reg.height - camera.h), p.y + p.h / 2 - camera.h * 0.62));

        LD.UI.showRegionBanner(reg.name, `${reg.subtitle} · ${state.dayRemaining} Day${state.dayRemaining === 1 ? '' : 's'} Remaining`);
        LD.Audio.playMusic(reg.music || 'explore_forest');

        if (regionId === 'aetheris_landing') {
            LD.Quests.start('q_first_contact', true);
        } else if (regionId === 'forgotten_lands') {
            LD.Quests.start('q_awakening', true);
        } else if (regionId === 'overgrown_wilds') {
            LD.Quests.start('q_wilds_spire', true);
        } else if (regionId === 'crystal_caverns') {
            LD.Quests.start('q_crystal_deep', true);
        } else if (regionId === 'sunken_archives') {
            LD.Quests.start('q_sunken_lore', true);
        } else if (regionId === 'solar_observatory') {
            LD.Quests.start('q_observatory_sky', true);
        } else if (regionId === 'the_abyss') {
            LD.Quests.start('q_abyss_depths', true);
        } else if (regionId === 'ashen_desert') {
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

    function getActiveBreakableWalls() {
        const reg = state.region;
        if (!reg) return [];
        return (reg.breakableWalls || []).filter(bw => !state.brokenWalls.includes(bw.id));
    }

    function breakWallsInRadius(cx, cy, r, voidOnly = false) {
        const reg = state.region;
        if (!reg) return 0;
        let broken = 0;
        for (const bw of (reg.breakableWalls || [])) {
            if (state.brokenWalls.includes(bw.id)) continue;
            if (!voidOnly && bw.requiresVoid) continue;
            const bwx = bw.x + bw.w / 2;
            const bwy = bw.y + bw.h / 2;
            if (Math.hypot(cx - bwx, cy - bwy) <= r + Math.max(bw.w, bw.h) * 0.5) {
                state.brokenWalls.push(bw.id);
                broken++;
                LD.Engine.spawnBurst(bwx, bwy, '#fbbf24', 18, 200);
                LD.Audio.playSFX('heavy');
                LD.UI.toast('Secret Passage Uncovered!');
            }
        }
        return broken;
    }

    function spawnTempPlatform(x, y, w, h, life = 7) {
        state.tempPlatforms.push({ x, y, w, h, oneWay: true, life, maxLife: life });
    }

    function triggerCrumble(cr) {
        const st = state.crumbleStates[cr.id];
        if (!st) {
            state.crumbleStates[cr.id] = { phase: 'shaking', timer: 0.7 };
        }
    }

    function activateNearResonance(cx, cy, r = 180) {
        const reg = state.region;
        if (!reg) return;
        for (const m of (reg.mechanisms || [])) {
            const pos = getObjectBounds(m, 'mechanism');
            if (Math.hypot(cx - pos.x, cy - pos.y) <= r) activateMechanism(m);
        }
        breakWallsInRadius(cx, cy, r, false);
    }

    function getAllSolidPlatforms() {
        const reg = state.region;
        if (!reg) return [];
        const list = [...(reg.platforms || [])];
        for (const mp of state.movingPlatStates) {
            list.push({ x: mp.x, y: mp.y, w: mp.w, h: mp.h, oneWay: true, _dx: mp._dx });
        }
        for (const cr of (reg.crumblingPlatforms || [])) {
            const st = state.crumbleStates[cr.id];
            if (!st || st.phase !== 'gone') {
                list.push({ x: cr.x, y: cr.y, w: cr.w, h: cr.h, oneWay: true, _crumbleRef: cr });
            }
        }
        for (const tp of state.tempPlatforms) {
            list.push({ x: tp.x, y: tp.y, w: tp.w, h: tp.h, oneWay: true });
        }
        if (state.echoRevealTimer > 0) {
            for (const ip of (reg.invisiblePlatforms || [])) {
                list.push({ x: ip.x, y: ip.y, w: ip.w, h: ip.h, oneWay: true });
            }
        }
        return list;
    }

    function dropLoot(x, y, itemId = null, shards = 0) {
        state.groundLoot.push({ x, y, vy: -190, vx: (Math.random() - 0.5) * 90, itemId, shards });
    }

    function surfaceY(x, referenceY, region = state.region) {
        if (!region) return referenceY;
        const surfaces = (region.platforms || []).filter(platform => x >= platform.x && x <= platform.x + platform.w);
        return surfaces.reduce((best, platform) => Math.abs(platform.y - referenceY) < Math.abs(best - referenceY) ? platform.y : best, region.groundY);
    }

    function getObjectBounds(object, kind, region = state.region) {
        const size = kind === 'mechanism' ? [64, 80] : kind === 'chest' ? [52, 52]
            : kind === 'station' ? [88, 88] : kind === 'npc'
            ? (['argos_npc', 'solara_npc', 'nyx_npc'].includes(object.sprite) ? [144, 144]
                : ['pip_npc', 'bzz7_npc'].includes(object.sprite) ? [48, 48] : [64, 64])
            : object.type === 'portal' ? [96, 96] : [72, 72];
        const offset = { mechanism: 58, chest: 34, station: 52, npc: 64 }[kind] ?? 54;
        const baseline = surfaceY(object.x, object.y + offset, region);
        return { x: object.x, y: baseline - size[1] / 2, baseline, width: size[0], height: size[1] };
    }

    function getNearestInteractable() {
        const reg = state.region;
        if (!reg) return null;
        const px = LD.Player.x + LD.Player.w / 2;
        const py = LD.Player.y + LD.Player.h / 2;
        let best = null;
        let bestDist = 78;

        for (const it of reg.interactables || []) {
            const position = getObjectBounds(it, 'interactable');
            const d = Math.hypot(px - position.x, py - position.y);
            if (d < bestDist) {
                bestDist = d;
                best = { kind: 'interactable', data: it, label: `[E] ${it.label}` };
            }
        }
        for (const npc of reg.npcs || []) {
            if (npc.requiresFlag && !state.flags[npc.requiresFlag]) continue;
            const position = getObjectBounds(npc, 'npc');
            const d = Math.hypot(px - position.x, py - position.y);
            if (d < bestDist) {
                bestDist = d;
                best = { kind: 'npc', data: npc, label: `[E] Talk to ${npc.name}` };
            }
        }
        for (const ch of reg.chests || []) {
            if (state.openedChests.includes(ch.id)) continue;
            const position = getObjectBounds(ch, 'chest');
            const d = Math.hypot(px - position.x, py - position.y);
            if (d < bestDist) {
                bestDist = d;
                best = { kind: 'chest', data: ch, label: `[E] Open ${ch.isSecret ? 'Secret Cache' : 'Chest'}` };
            }
        }
        for (const m of reg.mechanisms || []) {
            if (state.activatedMechanisms.includes(m.id)) continue;
            const position = getObjectBounds(m, 'mechanism');
            const d = Math.hypot(px - position.x, py - position.y);
            if (d < bestDist) {
                bestDist = d;
                best = { kind: 'mechanism', data: m, label: `[E] ${m.label}` };
            }
        }
        return best;
    }

    function interact() {
        const target = getNearestInteractable();
        if (!target) return false;
        LD.Journal.reveal(target.data.id);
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
                const archiveMult = 1 + (state.hqLevels.archive || 0) * 0.1;
                const bonusShards = Math.round(ch.shards * archiveMult);
                LD.Inventory.addShards(bonusShards);
                LD.Engine.spawnText(ch.x, ch.y - 25, `+${bonusShards} Shards`, '#f5b942');
            }
            for (const itemId of ch.items || []) LD.Inventory.add(itemId, 1);
            if (ch.isSecret) LD.UI.toast('Secret Cache Discovered!');
            return true;
        }

        if (target.kind === 'mechanism') {
            if (target.data.type === 'puzzle_node') {
                LD.Puzzles.open(target.data);
            } else {
                completeMechanismPuzzle(target.data);
            }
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
            } else if (it.type === 'crafting_bench') {
                LD.UI.openPanel('crafting');
            } else if (it.type === 'hq_terminal') {
                LD.UI.openPanel('hq');
            } else if (it.type === 'lore') {
                LD.Inventory.unlockDocument(it.docId);
                const doc = LD.Items.get(it.docId);
                LD.UI.toast(`Recovered ${doc.name}`);
                LD.Quests.onDocumentRead();
            } else if (it.type === 'lab_finale') {
                if (!state.flags.lab_fix_1 || !state.flags.lab_fix_2 || !state.flags.lab_fix_3) {
                    LD.UI.toast('Repair all 3 Lab Systems (left platforms) before booting the Main Terminal!');
                    return true;
                }
                LD.Quests.completeObjective('q_lab_escape', 'use_terminal');
                LD.Cutscene.playLabCollapseAndSleep(() => {
                    loadRegion('aetheris_landing');
                    LD.SaveSystem.autosave();
                    LD.UI.toast('You woke up on Planet Aetheris! Talk [T] to Pip & Bzz-7 or fight them!');
                });
            } else if (it.type === 'ability_shrine') {
                LD.Player.unlockMovement(it.ability, it.label.replace(/^[^:]+:\s*/, ''));
                state.flags[`learned_${it.ability}`] = true;
                if (it.ability === 'wall_jump') LD.Quests.completeObjective('q_wilds_spire', 'learn_wall_jump');
                LD.Engine.spawnBurst(it.x, it.y, '#38bdf8', 24, 210);
            } else if (it.type === 'boss_altar') {
                if (it.requiresBoss && !state.flags[`${it.requiresBoss}_resolved`]) {
                    LD.UI.toast(`Resolve ${it.requiresBoss.toUpperCase()} first before challenging this altar!`);
                    return true;
                }
                if (state.flags[`${it.bossId}_resolved`]) {
                    LD.UI.toast('This guardian challenge has already been resolved.');
                    return true;
                }
                LD.Bosses.spawn({
                    bossId: it.bossId,
                    arenaMinX: Math.max(0, it.x - 420),
                    arenaMaxX: Math.min(state.region.width, it.x + 560),
                    spawnX: Math.min(state.region.width - 140, it.x + 260),
                    spawnY: it.y - 40
                });
            } else if (it.type === 'portal') {
                if (it.requiresBoss && !state.flags[`${it.requiresBoss}_resolved`]) {
                    LD.UI.toast(`Resolve ${it.requiresBoss.toUpperCase()} first (Spare or Defeat)!`);
                    return true;
                }
                if (it.requiresFlag && !state.flags[it.requiresFlag]) {
                    LD.UI.toast('Solve the gate puzzle nearby first!');
                    return true;
                }
                if (it.requiresAbility && !LD.Player.hasMovement(it.requiresAbility)) {
                    LD.UI.toast(`Requires movement ability: ${it.requiresAbility.replace('_', ' ')}!`);
                    return true;
                }
                LD.Audio.playSFX('solar');
                loadRegion(it.targetRegion, it.targetX);
            } else if (it.type === 'final_console') {
                if (it.requiresBoss && !state.flags[`${it.requiresBoss}_resolved`]) {
                    LD.UI.toast('Resolve the Solaris Containment Vessel first!');
                    return true;
                }
                LD.Dialogue.start('final_choice');
            }
            return true;
        }
        return false;
    }

    function activateMechanism(m) {
        if (!m || state.activatedMechanisms.includes(m.id)) return false;
        // Resonator hits reveal puzzle nodes; only solving their puzzle awards progress.
        if (m.type === 'puzzle_node') {
            const position = getObjectBounds(m, 'mechanism');
            LD.Engine.spawnBurst(position.x, position.y, '#48c9e8', 6, 80);
            return false;
        }
        completeMechanismPuzzle(m);
        return true;
    }

    function completeMechanismPuzzle(m) {
        if (state.activatedMechanisms.includes(m.id)) return;
        state.activatedMechanisms.push(m.id);
        state.puzzlesSolved++;
        LD.Companions.gainXP(20);
        if (m.flag) state.flags[m.flag] = true;
        if (m.rewardItem) LD.Inventory.add(m.rewardItem, 1);
        if (m.rewardShards) LD.Inventory.addShards(m.rewardShards);
        if (m.rewardAbility) LD.Player.unlockAbility(m.rewardAbility);

        LD.Player.gainXP(55);
        LD.Audio.playSFX('levelup');
        LD.Engine.spawnBurst(m.x, m.y, '#48c9e8', 22, 200);

        if (m.id === 'lab_circuit_1') LD.Quests.completeObjective('q_lab_escape', 'fix_circuit');
        if (m.id === 'lab_freq_2') LD.Quests.completeObjective('q_lab_escape', 'fix_freq');
        if (m.id === 'lab_seq_3') LD.Quests.completeObjective('q_lab_escape', 'fix_seq');
        if (m.id === 'aeth_balance_1') LD.Quests.completeObjective('q_first_contact', 'open_gate');
        if (m.rewardItem === 'sun_cipher') {
            LD.Quests.start('q_nyx_truth', true);
            LD.Quests.completeObjective('q_nyx_truth', 'find_cipher');
        }
        LD.UI.toast(`Puzzle Solved: ${m.puzzleTitle || m.label}! (+55 XP)`);
        LD.Companions.refreshQuests();
    }

    function update(dt, worldDt = dt) {
        const reg = state.region;
        if (!reg) return;

        state.stormTimer += dt;
        if (state.timeSlowTimer > 0) state.timeSlowTimer = Math.max(0, state.timeSlowTimer - dt);
        if (state.echoRevealTimer > 0) state.echoRevealTimer = Math.max(0, state.echoRevealTimer - dt);

        // Moving platforms update
        for (const mp of state.movingPlatStates) {
            const oldX = mp.x;
            mp.x += (mp.vx || 0) * worldDt;
            mp.y += (mp.vy || 0) * worldDt;
            if (mp.x <= mp.minX) { mp.x = mp.minX; mp.vx = Math.abs(mp.vx || 0); }
            if (mp.x >= mp.maxX) { mp.x = mp.maxX; mp.vx = -Math.abs(mp.vx || 0); }
            if (mp.y <= mp.minY) { mp.y = mp.minY; mp.vy = Math.abs(mp.vy || 0); }
            if (mp.y >= mp.maxY) { mp.y = mp.maxY; mp.vy = -Math.abs(mp.vy || 0); }
            mp._dx = mp.x - oldX;
        }
        // Crumbling platforms update
        for (const id of Object.keys(state.crumbleStates)) {
            const st = state.crumbleStates[id];
            st.timer -= dt;
            if (st.phase === 'shaking' && st.timer <= 0) {
                st.phase = 'gone';
                st.timer = 2.4;
            } else if (st.phase === 'gone' && st.timer <= 0) {
                delete state.crumbleStates[id];
            }
        }
        // Temp crystal platforms update
        for (let i = state.tempPlatforms.length - 1; i >= 0; i--) {
            state.tempPlatforms[i].life -= dt;
            if (state.tempPlatforms[i].life <= 0) state.tempPlatforms.splice(i, 1);
        }
        // Falling hazards update
        const p = LD.Player;
        for (const fh of state.fallingHazardStates) {
            if (!fh.active) {
                fh.timer -= worldDt;
                if (fh.timer <= 0 && Math.abs((p.x + p.w / 2) - fh.x) < 420) {
                    fh.active = true;
                    fh.fallY = fh.y;
                }
            } else {
                fh.fallY += 420 * worldDt;
                if (LD.Engine.rectOverlap(p.x, p.y, p.w, p.h, fh.x - fh.w / 2, fh.fallY, fh.w, 34)) {
                    p.takeDamage(fh.dmg || 16, p.facing * -1);
                    fh.active = false;
                    fh.timer = fh.period || 3.0;
                } else if (fh.fallY > reg.groundY) {
                    LD.Engine.spawnBurst(fh.x, reg.groundY, '#7dd3fc', 8, 120);
                    fh.active = false;
                    fh.timer = fh.period || 3.0;
                }
            }
        }

        const spawnChance = 0.08 + (state.corruption / 100) * 0.25;
        if (Math.random() < spawnChance) {
            const cam = LD.Engine.state.camera;
            const px = cam.x + Math.random() * cam.w;
            const py = cam.y + Math.random() * cam.h * 0.6;
            const col = state.corruption > 55 ? '#ff5454' : reg.palette.accent;
            LD.Engine.spawnParticle(px, py, -22 - state.corruption * 0.3, 24, col, 3, 1.4, 0);
        }

        // Major & Mini Boss trigger checks
        if (reg.bossTrigger && !state.flags[`${reg.bossTrigger.bossId}_resolved`] && !LD.Bosses.active) {
            if (LD.Player.x >= reg.bossTrigger.triggerX) {
                LD.Bosses.spawn(reg.bossTrigger);
            }
        }
        if (!LD.Bosses.active) {
            for (const mb of (reg.miniBosses || [])) {
                if (!state.flags[`${mb.bossId}_resolved`] && LD.Player.x >= mb.triggerX) {
                    LD.Bosses.spawn(mb);
                    break;
                }
            }
        }

        // Ground loot physics, Magnet & pickup
        const hasMagnet = LD.Inventory.getEquipmentBonuses().uniqueEffects.has('loot_magnet');
        for (let i = state.groundLoot.length - 1; i >= 0; i--) {
            const l = state.groundLoot[i];
            l.vy += 800 * dt;
            if (hasMagnet && Math.hypot((p.x + p.w / 2) - l.x, (p.y + p.h / 2) - l.y) < 320) {
                const dx = (p.x + p.w / 2) - l.x;
                const dy = (p.y + p.h / 2) - l.y;
                l.vx = dx * 4.5;
                l.vy = dy * 4.5;
            }
            l.x += l.vx * dt;
            l.y += l.vy * dt;
            if (l.y >= reg.groundY - 10) {
                l.y = reg.groundY - 10;
                l.vy = 0;
                l.vx *= 0.8;
            }
            if (Math.hypot((p.x + p.w / 2) - l.x, (p.y + p.h / 2) - l.y) < 42) {
                if (l.shards) {
                    const archiveMult = 1 + (state.hqLevels.archive || 0) * 0.1;
                    const bonusShards = Math.round(l.shards * archiveMult);
                    LD.Inventory.addShards(bonusShards);
                    LD.Engine.spawnText(l.x, l.y - 16, `+${bonusShards} Shards`, '#f5b942');
                }
                if (l.itemId) LD.Inventory.add(l.itemId, 1);
                LD.Audio.playSFX('loot');
                state.groundLoot.splice(i, 1);
            }
        }

        // Environmental hazards (Briar Sovereign Crown grants immunity to thorns)
        const eqFx = LD.Inventory.getEquipmentBonuses().uniqueEffects;
        if (state.hazardCooldown > 0) state.hazardCooldown -= dt;
        const hazardMit = Math.max(0.4, 1 - (state.hqLevels.defenses || 0) * 0.12);
        for (const hz of reg.hazards || []) {
            if (hz.type === 'thorns' && eqFx.has('thorn_ward')) continue;
            if (p.shadowPhaseTimer > 0) continue;
            if (LD.Engine.rectOverlap(p.x, p.y, p.w, p.h, hz.x, hz.y, hz.w, hz.h)) {
                if (state.hazardCooldown <= 0) {
                    p.takeDamage(Math.max(1, Math.round(hz.dmg * hazardMit)), p.facing * -1);
                    state.hazardCooldown = 0.85;
                }
            }
        }

        state.nearbyInteractable = getNearestInteractable();
        LD.Journal.update();
        LD.Companions.update(dt);
        LD.UI.setInteractPrompt(state.nearbyInteractable ? state.nearbyInteractable.label : null);
    }

    function renderMenuSky(ctx, w, h) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#0f172a');
        g.addColorStop(1, '#3b1c2d');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = '#facc15';
        ctx.fillRect(w * 0.5 - 48, h * 0.25 - 48, 96, 96);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(w * 0.5 - 32, h * 0.25 - 32, 64, 64);
    }

    function renderBackground(ctx, cam, w, h) {
        const pal = state.region ? state.region.palette : LD.REGIONS.forgotten_lands.palette;
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, pal.skyTop);
        g.addColorStop(1, pal.skyBot);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        const backdrop = LD.Art.images[LD.Art.backgroundId(state.currentRegionId)];
        if (backdrop) {
            // Cache a 640px pixel buffer; scale with nearest-neighbor sampling.
            const scenery = LD.Art.frame(LD.Art.backgroundId(state.currentRegionId), 1, 1, 0, 0, 640, 360);
            const drawW = Math.max(w + 96, h * 16 / 9);
            const drawH = drawW * 9 / 16;
            const progress = Math.max(0, Math.min(1, cam.x / Math.max(1, (state.region?.width || w) - cam.w)));
            const x = Math.round(-(drawW - w) * progress);
            const y = Math.round(-(drawH - h) * 0.25 - cam.y * 0.035);
            ctx.drawImage(scenery, x, y, drawW, drawH);
            if (state.currentRegionId === 'solar_lab') {
                ctx.fillStyle = 'rgba(34, 22, 83, 0.28)';
                ctx.fillRect(0, 0, w, h);
            }
            const time = state.stormTimer;
            ctx.save();
            for (let i = 0; i < 18; i++) {
                const sx = ((i * 173 + Math.floor(time * (5 + i % 3)) - cam.x * 0.08) % w + w) % w;
                const sy = ((i * 83 - Math.floor(time * 9)) % h + h) % h;
                ctx.globalAlpha = 0.25 + (Math.sin(time * 2 + i) + 1) * 0.2;
                ctx.fillStyle = state.currentRegionId === 'underground_kingdom' ? '#56d9f4' : '#ffd477';
                ctx.fillRect(Math.floor(sx / 2) * 2, Math.floor(sy / 2) * 2, 2, 2);
            }
            ctx.restore();
            if (state.corruption > 35) {
                ctx.fillStyle = `rgba(190, 24, 54, ${((state.corruption - 35) / 100) * 0.26})`;
                ctx.fillRect(0, 0, w, h);
            }
            return;
        }

        // Crisp Undertale-inspired pixel starfield & glowing sun/planets
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        for (let i = 0; i < 42; i++) {
            const sx = ((i * 97 - cam.x * 0.05) % w + w) % w;
            const sy = (i * 53) % (h * 0.62);
            ctx.fillRect(Math.floor(sx), Math.floor(sy), i % 3 === 0 ? 4 : 2, i % 3 === 0 ? 4 : 2);
        }

        // Pixelated Sun / Moon Orb
        const sunX = Math.floor(w * 0.76 - cam.x * 0.03);
        const sunY = Math.floor(h * 0.22);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.2)';
        ctx.fillRect(sunX - 52, sunY - 52, 104, 104);
        ctx.fillStyle = pal.sun;
        ctx.fillRect(sunX - 36, sunY - 36, 72, 72);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(sunX - 20, sunY - 20, 40, 40);

        // Parallax Pixel Mountains
        ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
        const p1 = -(cam.x * 0.15) % 320;
        for (let x = p1 - 320; x < w + 320; x += 160) {
            ctx.fillRect(Math.floor(x + 20), Math.floor(h * 0.56), 120, Math.floor(h * 0.44));
            ctx.fillRect(Math.floor(x + 48), Math.floor(h * 0.48), 64, 60);
        }

        // Parallax Midground Ruins / Crystals / Lab Columns
        ctx.fillStyle = state.currentRegionId === 'underground_kingdom' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(9, 14, 26, 0.5)';
        const p2 = -(cam.x * 0.32) % 240;
        for (let x = p2 - 240; x < w + 240; x += 120) {
            ctx.fillRect(Math.floor(x + 24), Math.floor(h * 0.62), 20, Math.floor(h * 0.38));
            ctx.fillRect(Math.floor(x + 14), Math.floor(h * 0.58), 40, 12);
        }

        if (state.corruption > 35) {
            ctx.fillStyle = `rgba(190, 24, 54, ${((state.corruption - 35) / 100) * 0.26})`;
            ctx.fillRect(0, 0, w, h);
        }
    }

    function renderWorld(ctx, cam) {
        const reg = state.region;
        if (!reg) return;
        const time = state.stormTimer;

        function glow(x, y, color, radius) {
            ctx.save();
            ctx.globalAlpha = 0.16 + Math.sin(time * 3 + x) * 0.04;
            ctx.fillStyle = color;
            ctx.fillRect(Math.round(x - radius), Math.round(y - radius * 0.6), radius * 2, radius * 1.2);
            ctx.restore();
        }

        // Platforms & Colorful Pixel Tile Courses
        for (const pl of reg.platforms) {
            if (pl.x + pl.w < cam.x - 40 || pl.x > cam.x + cam.w + 40) continue;
            ctx.fillStyle = pl.icy ? '#1e3a5f' : reg.palette.ground;
            ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
            ctx.fillStyle = pl.icy ? '#e0f2fe' : reg.palette.trim;
            ctx.fillRect(pl.x, pl.y, pl.w, 8);
            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            for (let tx = pl.x; tx < pl.x + pl.w; tx += 32) {
                ctx.fillRect(tx, pl.y + 8, 4, Math.min(14, pl.h - 8));
            }
        }

        // Interior climbable/barrier walls
        for (const w of reg.walls || []) {
            if (w.x < 0 || w.x >= reg.width) continue;
            ctx.fillStyle = reg.palette.ground;
            ctx.fillRect(w.x, w.y, w.w, w.h);
            ctx.strokeStyle = reg.palette.trim;
            ctx.lineWidth = 2;
            ctx.strokeRect(w.x, w.y, w.w, w.h);
        }

        // Breakable Secret Walls
        const hasSecretSense = LD.Inventory.getEquipmentBonuses().uniqueEffects.has('secret_sense');
        for (const bw of getActiveBreakableWalls()) {
            ctx.fillStyle = '#3f2e24';
            ctx.fillRect(bw.x, bw.y, bw.w, bw.h);
            ctx.strokeStyle = (hasSecretSense || state.echoRevealTimer > 0) ? '#c084fc' : '#f59e0b';
            ctx.lineWidth = 2;
            ctx.strokeRect(bw.x, bw.y, bw.w, bw.h);
            ctx.beginPath();
            ctx.moveTo(bw.x + 4, bw.y + 10);
            ctx.lineTo(bw.x + bw.w - 4, bw.y + bw.h * 0.45);
            ctx.lineTo(bw.x + 6, bw.y + bw.h * 0.85);
            ctx.stroke();
        }

        // Moving Platforms
        for (const mp of state.movingPlatStates) {
            ctx.fillStyle = '#334155';
            ctx.fillRect(mp.x, mp.y, mp.w, mp.h);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(mp.x, mp.y, mp.w, 5);
        }

        // Crumbling Platforms
        for (const cr of (reg.crumblingPlatforms || [])) {
            const st = state.crumbleStates[cr.id];
            if (st && st.phase === 'gone') continue;
            const shakeX = (st && st.phase === 'shaking') ? (Math.sin(time * 50) * 3) : 0;
            ctx.fillStyle = st ? '#78350f' : '#4b3621';
            ctx.fillRect(cr.x + shakeX, cr.y, cr.w, cr.h);
            ctx.fillStyle = '#d97706';
            ctx.fillRect(cr.x + shakeX, cr.y, cr.w, 4);
        }

        // Temporary Crystal Platforms & Echo-Revealed Invisible Platforms
        for (const tp of state.tempPlatforms) {
            ctx.fillStyle = 'rgba(96, 165, 250, 0.72)';
            ctx.fillRect(tp.x, tp.y, tp.w, tp.h);
            ctx.strokeStyle = '#e0f2fe';
            ctx.strokeRect(tp.x, tp.y, tp.w, tp.h);
        }
        if (state.echoRevealTimer > 0) {
            for (const ip of (reg.invisiblePlatforms || [])) {
                ctx.fillStyle = 'rgba(165, 243, 252, 0.55)';
                ctx.fillRect(ip.x, ip.y, ip.w, ip.h);
                ctx.strokeStyle = '#a5f3fc';
                ctx.strokeRect(ip.x, ip.y, ip.w, ip.h);
            }
        }

        // Bounce Pads
        for (const bp of (reg.bouncePads || [])) {
            ctx.fillStyle = '#15803d';
            ctx.fillRect(bp.x, bp.y + 6, bp.w, bp.h - 6);
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(bp.x - 2, bp.y, bp.w + 4, 8);
        }

        // Falling Crystal / Icicle Hazards
        for (const fh of state.fallingHazardStates) {
            const drawY = fh.active ? fh.fallY : fh.y;
            ctx.fillStyle = fh.timer < 0.7 ? '#fde047' : '#7dd3fc';
            ctx.beginPath();
            ctx.moveTo(fh.x - fh.w / 2, drawY);
            ctx.lineTo(fh.x + fh.w / 2, drawY);
            ctx.lineTo(fh.x, drawY + 32);
            ctx.closePath();
            ctx.fill();
        }

        // Lab decorations
        if (reg.id === 'solar_lab') {
            ctx.save();
            for (let lx = 260; lx < 1650; lx += 320) {
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(lx, 380, 44, 120);
                ctx.fillStyle = '#38bdf8';
                ctx.fillRect(lx + 8, 396, 28, 70);
            }

            // A cracked observation window and violet moon frame the dead solar array.
            ctx.fillStyle = '#0a0b20';
            ctx.fillRect(500, 60, 730, 320);
            const glass = ctx.createLinearGradient(0, 70, 0, 370);
            glass.addColorStop(0, '#1b1851');
            glass.addColorStop(0.55, '#17163f');
            glass.addColorStop(1, '#0c102b');
            ctx.fillStyle = glass;
            ctx.fillRect(511, 71, 708, 298);
            ctx.fillStyle = '#32275f';
            ctx.fillRect(520, 262, 690, 96);
            ctx.fillStyle = '#211b4f';
            for (let bx = 520; bx < 1210; bx += 74) {
                const bh = 25 + (Math.floor(bx / 74) % 4) * 11;
                ctx.fillRect(bx, 358 - bh, 40, bh);
                ctx.fillRect(bx + 13, 346 - bh, 15, 13);
            }

            // Blocky moon and cloud bands outside the glass.
            ctx.fillStyle = '#6757b0';
            ctx.fillRect(694, 122, 74, 12);
            ctx.fillRect(682, 134, 98, 76);
            ctx.fillRect(694, 210, 74, 12);
            ctx.fillStyle = '#8270d2';
            ctx.fillRect(706, 110, 50, 12);
            ctx.fillRect(670, 158, 12, 38);
            ctx.fillRect(780, 146, 12, 38);
            ctx.fillStyle = '#4d438f';
            ctx.fillRect(707, 146, 16, 13);
            ctx.fillRect(749, 177, 19, 14);
            ctx.fillRect(532, 228, 115, 10);
            ctx.fillRect(826, 245, 175, 9);
            ctx.fillRect(1052, 214, 125, 10);

            // Heavy window mullions, chipped glass and cold ceiling lights.
            ctx.fillStyle = '#25234e';
            ctx.fillRect(500, 60, 730, 14);
            ctx.fillRect(500, 366, 730, 14);
            ctx.fillRect(500, 60, 14, 320);
            ctx.fillRect(1216, 60, 14, 320);
            ctx.fillRect(736, 72, 10, 294);
            ctx.fillRect(982, 72, 10, 294);
            ctx.fillRect(512, 214, 704, 8);
            ctx.fillStyle = '#7066c4';
            ctx.fillRect(540, 78, 70, 5);
            ctx.fillRect(678, 78, 70, 5);
            ctx.fillRect(862, 78, 70, 5);
            ctx.fillRect(1068, 78, 70, 5);
            ctx.strokeStyle = '#9389df';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(644, 104); ctx.lineTo(620, 153); ctx.lineTo(652, 182); ctx.lineTo(636, 215);
            ctx.moveTo(1060, 108); ctx.lineTo(1038, 162); ctx.lineTo(1068, 184); ctx.lineTo(1049, 218);
            ctx.stroke();

            // Solar panel on a tilting pedestal.
            ctx.fillStyle = '#29264d';
            ctx.fillRect(1050, 348, 28, 133);
            ctx.fillRect(998, 478, 150, 13);
            ctx.fillStyle = '#443d79';
            ctx.fillRect(1039, 454, 48, 23);
            ctx.save();
            ctx.translate(1050, 292);
            ctx.rotate(-0.28);
            ctx.fillStyle = '#11183e';
            ctx.fillRect(-145, -62, 290, 124);
            ctx.strokeStyle = '#aaa0ff';
            ctx.lineWidth = 5;
            ctx.strokeRect(-145, -62, 290, 124);
            ctx.strokeStyle = '#555db4';
            ctx.lineWidth = 2;
            for (let px = -110; px <= 110; px += 44) {
                ctx.beginPath(); ctx.moveTo(px, -58); ctx.lineTo(px, 58); ctx.stroke();
            }
            for (let py = -31; py <= 31; py += 31) {
                ctx.beginPath(); ctx.moveTo(-141, py); ctx.lineTo(141, py); ctx.stroke();
            }
            ctx.fillStyle = '#333b83';
            ctx.fillRect(-130, -48, 42, 22);
            ctx.fillRect(-42, -48, 42, 22);
            ctx.fillRect(46, -48, 42, 22);
            ctx.fillRect(-86, 4, 42, 22);
            ctx.fillRect(2, 4, 42, 22);
            ctx.fillRect(90, 4, 42, 22);
            ctx.restore();

            // Work benches, instrument screens and the offline facility sign.
            ctx.fillStyle = '#17172f';
            ctx.fillRect(272, 418, 225, 22);
            ctx.fillRect(290, 440, 16, 56);
            ctx.fillRect(462, 440, 16, 56);
            ctx.fillRect(1296, 414, 180, 24);
            ctx.fillRect(1310, 438, 18, 58);
            ctx.fillRect(1445, 438, 18, 58);
            ctx.fillStyle = '#24224f';
            ctx.fillRect(330, 374, 145, 45);
            ctx.fillRect(1322, 340, 126, 67);
            ctx.fillStyle = '#6460be';
            ctx.fillRect(341, 385, 82, 4);
            ctx.fillRect(341, 397, 61, 4);
            ctx.fillStyle = '#46c9ff';
            ctx.fillRect(1340, 354, 28, 22);
            ctx.fillRect(1380, 352, 8, 37);
            ctx.fillRect(1395, 360, 8, 29);
            ctx.fillRect(1410, 345, 8, 44);
            ctx.fillStyle = '#111127';
            ctx.fillRect(80, 120, 236, 104);
            ctx.fillStyle = '#514b9a';
            ctx.fillRect(80, 120, 236, 7);
            ctx.fillRect(80, 217, 236, 7);
            ctx.fillRect(80, 120, 7, 104);
            ctx.fillRect(309, 120, 7, 104);
            ctx.fillStyle = '#7771cf';
            ctx.font = 'bold 20px monospace';
            ctx.fillText('SOLAR', 104, 158);
            ctx.fillText('LABORATORY', 104, 184);
            ctx.fillStyle = '#d94d70';
            ctx.fillRect(105, 198, 10, 10);
            ctx.font = 'bold 14px monospace';
            ctx.fillText('OFFLINE', 122, 208);

            // Hanging vines and the striped caution rail echo the reference room.
            ctx.fillStyle = '#295544';
            for (const vx of [186, 244, 575, 1202, 1510]) {
                for (let vy = 0; vy < 6; vy++) {
                    const bend = vy % 2 ? 5 : 0;
                    ctx.fillRect(vx + bend, 40 + vy * 21, 8, 20);
                    ctx.fillStyle = '#3a7657';
                    ctx.fillRect(vx - 9 + bend, 49 + vy * 21, 12, 7);
                    ctx.fillStyle = '#295544';
                }
            }
            ctx.fillStyle = '#121326';
            ctx.fillRect(700, 486, 358, 14);
            for (let sx = 704; sx < 1050; sx += 32) {
                ctx.fillStyle = '#d6a53d';
                ctx.beginPath();
                ctx.moveTo(sx, 498); ctx.lineTo(sx + 13, 486); ctx.lineTo(sx + 23, 486); ctx.lineTo(sx + 10, 498);
                ctx.fill();
            }
        }

        if (reg.id === 'solar_lab') ctx.restore();

        // HQ Stations
        if (reg.id === 'hq') {
            for (const st of LD.HQ_STATIONS) {
                const lvl = state.hqLevels[st.id] || 0;
                const position = getObjectBounds(st, 'station');
                const stationArt = LD.Art.drawProp(ctx, st.id === 'workshop' ? 'crafting_bench' : 'terminal', st.x, position.baseline, 88, 88, time);
                if (!stationArt) {
                ctx.fillStyle = lvl > 0 ? '#1e3a5f' : '#1b2030';
                ctx.fillRect(st.x - 36, st.y - 34, 72, 86);
                ctx.strokeStyle = lvl > 0 ? '#facc15' : '#4a5370';
                ctx.lineWidth = 2;
                ctx.strokeRect(st.x - 36, st.y - 34, 72, 86);
                }
                ctx.fillStyle = lvl > 0 ? '#facc15' : '#8e97b3';
                ctx.font = 'bold 11px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(`${st.name} (Lv ${lvl})`, st.x, st.y - 42);
                ctx.textAlign = 'left';
            }
        }

        // Hazards
        for (const hz of reg.hazards || []) {
            ctx.fillStyle = hz.type === 'thorns' ? '#be123c' : (hz.type === 'void' ? '#7e22ce' : '#ea580c');
            ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
            ctx.fillStyle = '#fef08a';
            for (let sx = hz.x + 6; sx < hz.x + hz.w; sx += 16) ctx.fillRect(sx, hz.y - 4, 4, 4);
        }

        // Puzzle Mechanisms
        for (const m of reg.mechanisms || []) {
            const done = state.activatedMechanisms.includes(m.id);
            ctx.save();
            if (done) ctx.filter = 'hue-rotate(55deg) brightness(1.25)';
            const position = getObjectBounds(m, 'mechanism');
            const mechanismArt = LD.Art.drawProp(ctx, m.puzzleType ? 'terminal' : 'pillar', m.x, position.baseline, 64, 80, time);
            ctx.restore();
            if (mechanismArt) continue;
            ctx.save();
            ctx.translate(0, position.baseline - (m.y + 34));
            glow(m.x, m.y, done ? '#4ade80' : '#38bdf8', 32);
            ctx.fillStyle = done ? '#14532d' : '#1e293b';
            ctx.fillRect(m.x - 16, m.y - 26, 32, 60);
            ctx.strokeStyle = done ? '#4ade80' : '#38bdf8';
            ctx.lineWidth = 3;
            ctx.strokeRect(m.x - 16, m.y - 26, 32, 60);
            ctx.fillStyle = done ? '#4ade80' : '#facc15';
            ctx.fillRect(m.x - 6, m.y - 14, 12, 12);
            ctx.restore();
        }

        // Chests
        for (const ch of reg.chests || []) {
            const opened = state.openedChests.includes(ch.id);
            const position = getObjectBounds(ch, 'chest');
            if (LD.Art.drawProp(ctx, opened ? 'open' : 'closed', ch.x, position.baseline, 52, 52, time)) continue;
            ctx.save();
            ctx.translate(0, position.baseline - (ch.y + 22));
            if (!opened) glow(ch.x, ch.y + 6, ch.isSecret ? '#c084fc' : '#facc15', 24);
            ctx.fillStyle = opened ? '#334155' : (ch.isSecret ? '#7e22ce' : '#92400e');
            ctx.fillRect(ch.x - 16, ch.y, 32, 22);
            ctx.fillStyle = opened ? '#64748b' : '#facc15';
            ctx.fillRect(ch.x - 16, ch.y, 32, 5);
            ctx.fillRect(ch.x - 3, ch.y + 7, 6, 6);
            ctx.restore();
        }

        // Interactables
        for (const it of reg.interactables || []) {
            const propType = ['portal', 'shrine', 'crafting_bench', 'lore'].includes(it.type) ? it.type : 'terminal';
            const propSize = it.type === 'portal' ? 96 : 72;
            const position = getObjectBounds(it, 'interactable');
            if (LD.Art.drawProp(ctx, propType, it.x, position.baseline, propSize, propSize, time)) continue;
            ctx.save();
            const fallbackBottom = it.type === 'portal' ? 38 : it.type === 'lore' ? 18 : 28;
            ctx.translate(0, position.baseline - (it.y + fallbackBottom));
            if (it.type === 'portal') {
                glow(it.x, it.y, '#38bdf8', 42);
                ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
                ctx.fillRect(it.x - 18, it.y - 38, 36, 76);
                ctx.strokeStyle = '#7dd3fc';
                ctx.lineWidth = 3;
                ctx.strokeRect(it.x - 18, it.y - 38, 36, 76);
            } else if (it.type === 'shrine') {
                glow(it.x, it.y, '#4ade80', 34);
                ctx.fillStyle = '#22c55e';
                ctx.fillRect(it.x - 10, it.y - 16, 20, 44);
                ctx.fillStyle = '#fef08a';
                ctx.fillRect(it.x - 4, it.y - 28, 8, 8);
            } else if (it.type === 'crafting_bench') {
                glow(it.x, it.y, '#facc15', 30);
                ctx.fillStyle = '#78350f';
                ctx.fillRect(it.x - 20, it.y + 6, 40, 22);
                ctx.fillStyle = '#facc15';
                ctx.fillRect(it.x - 14, it.y - 6, 28, 12);
            } else if (it.type === 'lore') {
                glow(it.x, it.y, '#60a5fa', 26);
                ctx.fillStyle = '#3b82f6';
                ctx.fillRect(it.x - 10, it.y - 10, 20, 28);
                ctx.fillStyle = '#fff';
                ctx.fillRect(it.x - 6, it.y - 4, 12, 3);
            } else {
                glow(it.x, it.y, '#facc15', 38);
                ctx.fillStyle = '#facc15';
                ctx.fillRect(it.x - 16, it.y - 20, 32, 48);
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(it.x - 10, it.y - 14, 20, 14);
            }
            ctx.restore();
        }

        // NPCs
        for (const npc of reg.npcs || []) {
            if (npc.requiresFlag && !state.flags[npc.requiresFlag]) continue;
            const spr = LD.Sprites.getNpcSprite(npc.sprite, Math.floor(time * 5 + npc.x * 0.01) % 4);
            const position = getObjectBounds(npc, 'npc');
            ctx.drawImage(spr, Math.round(npc.x - spr.width / 2), Math.round(position.baseline - spr.height));
            ctx.fillStyle = '#facc15';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(npc.name, npc.x, position.baseline - spr.height - 8);
            ctx.textAlign = 'left';
        }

        // Companions following player!
        const p = LD.Player;
        state.companions.forEach((cid, idx) => {
            const offset = (idx + 1) * 44 * -p.facing;
            const cx = Math.round(p.x + p.w / 2 + offset);
            const floor = surfaceY(cx, p.y + p.h);
            const cy = Math.round(floor - (cid === 'bzz7' ? 22 + Math.sin(time * 5 + idx) * 3 : 0));
            const spr = LD.Sprites.getEnemySprite(cid === 'pip' ? 'pip_slime' : 'stray_drone', Math.floor(time * 7) % 4);
            ctx.drawImage(spr, cx - 18, cy - 36, 36, 36);
        });

        // Ground Loot
        LD.Weather.vegetation(ctx, cam);
        for (const l of state.groundLoot) {
            const bob = Math.sin(time * 4 + l.x) * 3;
            ctx.fillStyle = l.itemId ? '#60a5fa' : '#facc15';
            ctx.fillRect(Math.round(l.x - 6), Math.round(l.y - 6 + bob), 12, 12);
            ctx.fillStyle = '#fff';
            ctx.fillRect(Math.round(l.x - 2), Math.round(l.y - 2 + bob), 4, 4);
        }
    }

    return {
        state,
        get region() { return state.region; },
        reset,
        recordKill,
        recordSpare,
        recruitCompanion,
        recalcCorruption,
        loadRegion,
        surfaceY,
        getObjectBounds,
        dropLoot,
        interact,
        activateMechanism,
        completeMechanismPuzzle,
        getActiveBreakableWalls,
        breakWallsInRadius,
        spawnTempPlatform,
        triggerCrumble,
        activateNearResonance,
        getAllSolidPlatforms,
        update,
        renderMenuSky,
        renderBackground,
        renderWorld
    };
})();
