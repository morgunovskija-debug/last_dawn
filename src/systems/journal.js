window.LD = window.LD || {};

LD.Journal = (() => {
    const targets = {
        q_lab_escape: { fix_circuit: ['solar_lab', 'lab_circuit_1'], fix_freq: ['solar_lab', 'lab_freq_2'], fix_seq: ['solar_lab', 'lab_seq_3'], use_terminal: ['solar_lab', 'lab_observatory'] },
        q_first_contact: { meet_duo: ['aetheris_landing', 'pip'], open_gate: ['aetheris_landing', 'aeth_balance_1'] },
        q_awakening: { talk_rowan: ['forgotten_lands', 'elder_rowan'], boss_argos: ['forgotten_lands', 'argos'] },
        q_sun_phoenix: { visit_desert: ['ashen_desert', 'spawn'], boss_solara: ['ashen_desert', 'solara'] },
        q_devourer: { visit_caves: ['underground_kingdom', 'spawn'], boss_nyx: ['underground_kingdom', 'nyx'] },
        q_heart_dawn: { visit_city: ['city_last_light', 'spawn'], visit_heart: ['heart_of_sun', 'spawn'], boss_vessel: ['heart_of_sun', 'solaris_vessel'] },
        q_last_vow: { find_votive_nave: ['crystal_caverns', 'cc_votive_altar'], boss_last_priest: ['crystal_caverns', 'cc_votive_altar'] },
        q_evacuation: { mira_report: ['city_last_light', 'commander_mira'] },
        q_argos_memory: { upgrade_defenses: ['hq', 'defenses'] },
        q_solara_harmony: { upgrade_reactor: ['hq', 'reactor'] }
    };
    function fresh() { return { creatures: {}, discovered: {}, trackedQuest: null }; }
    function state() { return LD.World.state.journal || (LD.World.state.journal = fresh()); }
    function restore(raw) {
        const value = fresh();
        if (raw && typeof raw === 'object') {
            if (raw.creatures && typeof raw.creatures === 'object') for (const [id, entry] of Object.entries(raw.creatures)) {
                if (!entry || typeof entry !== 'object') continue;
                value.creatures[id] = { seen: true, kills: Math.max(0, Number(entry.kills) || 0), spares: Math.max(0, Number(entry.spares) || 0) };
            }
            if (raw.discovered && typeof raw.discovered === 'object') for (const [id, entries] of Object.entries(raw.discovered)) {
                if (LD.REGIONS[id] && Array.isArray(entries)) value.discovered[id] = [...new Set(entries.filter(e => typeof e === 'string'))];
            }
            if (LD.QUESTS[raw.trackedQuest]) value.trackedQuest = raw.trackedQuest;
        }
        LD.World.state.journal = value;
        for (const id of ['argos', 'solara', 'nyx', 'solaris_vessel']) {
            const outcome = LD.World.state.flags[id + '_outcome'];
            if (outcome && !value.creatures[id]) value.creatures[id] = { seen: true, kills: outcome === 'kill' ? 1 : 0, spares: outcome === 'free' ? 1 : 0 };
        }
        for (const id of LD.World.state.companions) {
            const type = { pip: 'pip_slime', bzz7: 'stray_drone' }[id];
            if (type && !value.creatures[type]) value.creatures[type] = { seen: true, kills: 0, spares: 1 };
        }
    }
    function record(id, outcome = 'seen') {
        const entries = state().creatures;
        const entry = entries[id] || (entries[id] = { seen: true, kills: 0, spares: 0 });
        if (outcome === 'kill') entry.kills++;
        if (outcome === 'spare') entry.spares++;
    }
    function reveal(id, regionId = LD.World.state.currentRegionId) {
        const list = state().discovered[regionId] || (state().discovered[regionId] = []);
        if (!list.includes(id)) list.push(id);
    }
    function points(regionId) {
        const reg = LD.REGIONS[regionId], w = LD.World.state;
        if (!reg) return [];
        const found = state().discovered[regionId] || [];
        const result = [];
        const add = (object, kind, label, complete = false, locked = false) => {
            const point = LD.World.getObjectBounds(object, kind, reg);
            result.push({ id: object.id, kind, label, x: object.x, y: point.baseline,
                discovered: found.includes(object.id) || complete, complete, locked });
        };
        for (const passage of reg.interactables || []) if (passage.type === 'passage') {
            const locked = !!((passage.requiresBoss && !w.flags[passage.requiresBoss + '_resolved'])
                || (passage.requiresFlag && !w.flags[passage.requiresFlag])
                || (passage.requiresAbility && !LD.Player.hasMovement(passage.requiresAbility))
                || (passage.requiresArtifact && !LD.Inventory.has(passage.requiresArtifact, 1)));
            add(passage, 'route', passage.label, false, locked);
        } else if (passage.type === 'lore') add(passage, 'lore', LD.ITEMS[passage.docId]?.name || passage.label, LD.Inventory.documents.includes(passage.docId));
        for (const interactable of reg.interactables || []) if (interactable.type === 'boss_altar') {
            const locked = !!((interactable.requiresBoss && !w.flags[interactable.requiresBoss + '_resolved'])
                || (interactable.requiresAbility && !LD.Player.hasMovement(interactable.requiresAbility))
                || (interactable.requiresArtifact && !LD.Inventory.has(interactable.requiresArtifact, 1)));
            add(interactable, 'boss', interactable.label, !!w.flags[interactable.bossId + '_resolved'], locked);
        }
        for (const chest of reg.chests || []) add(chest, 'chest', chest.isSecret ? 'Secret cache' : 'Treasure chest', w.openedChests.includes(chest.id));
        for (const mech of reg.mechanisms || []) add(mech, 'mechanism', mech.puzzleTitle || mech.label, w.activatedMechanisms.includes(mech.id));
        for (const npc of reg.npcs || []) if (!npc.requiresFlag || w.flags[npc.requiresFlag]) add(npc, 'npc', npc.name);
        return result;
    }
    function objectiveTargets(regionId) {
        const reg = LD.REGIONS[regionId], result = [];
        for (const [qid, progress] of Object.entries(LD.Quests.state.active)) {
            if (state().trackedQuest && state().trackedQuest !== qid) continue;
            const quest = LD.QUESTS[qid];
            if (!quest) continue;
            for (const objective of quest.objectives) {
                if ((progress.progress[objective.id] || 0) >= objective.target) continue;
                const target = targets[qid]?.[objective.id];
                if (!target && (qid === 'q_collector' || qid === 'q_nyx_truth' || (qid === 'q_evacuation' && objective.id === 'slay_city'))) {
                    let candidates = [];
                    if (qid === 'q_collector') candidates = [
                        ...reg.chests.filter(ch => ch.items.includes('ancient_gear') && !LD.World.state.openedChests.includes(ch.id)),
                        ...(reg.enemies || []).filter(enemy => LD.Enemies.catalogue[enemy.type]?.loot?.includes('ancient_gear')) ];
                    if (qid === 'q_nyx_truth') candidates = objective.id === 'find_cipher'
                        ? reg.mechanisms.filter(m => m.rewardItem === 'sun_cipher' && !LD.World.state.activatedMechanisms.includes(m.id))
                        : reg.interactables.filter(it => ['doc_sun_birth', 'doc_prisoner'].includes(it.docId) && !LD.Inventory.documents.includes(it.docId));
                    if (qid === 'q_evacuation' && regionId === 'city_last_light') candidates = reg.enemies;
                    for (const [index, object] of candidates.entries()) result.push({ id: qid + ':' + objective.id + ':' + index,
                        kind: 'quest', label: `${quest.title}: ${objective.text}`, x: object.x, y: object.y, discovered: true });
                    continue;
                }
                if (!target && ['q_pip_garden', 'q_bzz_signal'].includes(qid)) {
                    const candidates = objective.id === 'relays' ? reg.mechanisms.filter(m => !LD.World.state.activatedMechanisms.includes(m.id))
                        : (reg.enemies || []).filter(enemy => !enemy.uniqueId && (objective.id === 'kindness'
                            || LD.Enemies.catalogue[enemy.type]?.loot?.includes(objective.id === 'moss' ? 'slime_gel' : 'ancient_gear')));
                    for (const [index, object] of candidates.entries()) result.push({ id: qid + ':' + objective.id + ':' + index,
                        kind: 'quest', label: `${quest.title}: ${objective.text}`, x: object.x, y: object.y, discovered: true });
                    continue;
                }
                if (!target || target[0] !== regionId) continue;
                const id = qid === 'q_first_contact' && objective.id === 'meet_duo'
                    ? reg.enemies.find(enemy => enemy.uniqueId && !LD.World.state.flags[enemy.uniqueId + '_resolved'])?.uniqueId || target[1] : target[1];
                const object = [...reg.interactables, ...reg.mechanisms, ...reg.npcs, ...reg.chests, ...(reg.enemies || []), ...(regionId === 'hq' ? LD.HQ_STATIONS : [])]
                    .find(entry => entry.id === id || entry.uniqueId === id);
                const boss = reg.bossTrigger?.bossId === id ? reg.bossTrigger : null;
                result.push({ id: qid + ':' + objective.id, kind: 'quest', label: `${quest.title}: ${objective.text}`,
                    x: object?.x ?? boss?.spawnX ?? reg.spawn.x, y: object?.y ?? boss?.spawnY ?? reg.spawn.y, discovered: true });
            }
        }
        return result;
    }
    function track(id) { state().trackedQuest = LD.Quests.state.active[id] ? id : null; }
    function update() {
        const reg = LD.World.region;
        if (!reg) return;
        const p = LD.Player;
        for (const point of points(reg.id)) if (Math.hypot(point.x - (p.x + p.w / 2), point.y - (p.y + p.h)) < 190) reveal(point.id);
        for (const enemy of LD.Enemies.list) if (!enemy.dead && !enemy.spared && Math.hypot(enemy.x - p.x, enemy.y - p.y) < 520) record(enemy.type);
        if (state().trackedQuest && !LD.Quests.state.active[state().trackedQuest]) state().trackedQuest = null;
    }
    return { fresh, state, restore, record, reveal, points, objectiveTargets, track, update };
})();
