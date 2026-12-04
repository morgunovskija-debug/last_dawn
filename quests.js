window.LD = window.LD || {};

LD.Quests = (() => {
    const state = {
        active: {},
        completed: []
    };

    function reset() {
        state.active = {};
        state.completed = [];
        start('q_awakening', true);
        start('q_collector', true);
    }

    function start(questId, silent = false) {
        if (state.active[questId] || state.completed.includes(questId)) return;
        const tmpl = LD.QUESTS[questId];
        if (!tmpl) return;

        const prog = {};
        for (const obj of tmpl.objectives) prog[obj.id] = 0;
        state.active[questId] = { id: questId, progress: prog };
        if (!silent) LD.UI.toast(`New Quest: ${tmpl.title}`);
        onItemCollected();
    }

    function incrementObjective(questId, objId, amount = 1) {
        const q = state.active[questId];
        const tmpl = LD.QUESTS[questId];
        if (!q || !tmpl) return;
        const obj = tmpl.objectives.find(o => o.id === objId);
        if (!obj) return;

        q.progress[objId] = Math.min(obj.target, (q.progress[objId] || 0) + amount);
        checkComplete(questId);
    }

    function completeObjective(questId, objId) {
        const q = state.active[questId];
        const tmpl = LD.QUESTS[questId];
        if (!q || !tmpl) return;
        const obj = tmpl.objectives.find(o => o.id === objId);
        if (!obj) return;
        q.progress[objId] = obj.target;
        checkComplete(questId);
    }

    function isObjectiveDone(questId, objId) {
        const q = state.active[questId];
        const tmpl = LD.QUESTS[questId];
        if (!q || !tmpl) return false;
        const obj = tmpl.objectives.find(o => o.id === objId);
        return obj ? (q.progress[objId] || 0) >= obj.target : false;
    }

    function onItemCollected() {
        if (state.active.q_collector) {
            const coils = LD.Inventory.count('ancient_gear');
            state.active.q_collector.progress.collect_coils = Math.min(3, coils);
            checkComplete('q_collector');
        }
    }

    function onDocumentRead() {
        if (state.active.q_nyx_truth) {
            const docs = LD.Inventory.documents.filter(d => d === 'doc_sun_birth' || d === 'doc_prisoner').length;
            state.active.q_nyx_truth.progress.read_logs = Math.min(2, docs);
            if (LD.Inventory.has('sun_cipher')) state.active.q_nyx_truth.progress.find_cipher = 1;
            checkComplete('q_nyx_truth');
        }
    }

    function onHQUpgrade(stationId, newLvl) {
        if (stationId === 'defenses' && newLvl >= 2 && state.active.q_argos_memory) {
            completeObjective('q_argos_memory', 'upgrade_defenses');
        }
        if (stationId === 'reactor' && newLvl >= 2 && state.active.q_solara_harmony) {
            completeObjective('q_solara_harmony', 'upgrade_reactor');
        }
    }

    function checkComplete(questId) {
        const q = state.active[questId];
        const tmpl = LD.QUESTS[questId];
        if (!q || !tmpl) return;

        const allDone = tmpl.objectives.every(o => (q.progress[o.id] || 0) >= o.target);
        if (!allDone) return;

        delete state.active[questId];
        if (!state.completed.includes(questId)) state.completed.push(questId);

        const rw = tmpl.rewards || {};
        if (rw.xp) LD.Player.gainXP(rw.xp);
        if (rw.shards) LD.Inventory.addShards(rw.shards);
        if (rw.item) LD.Inventory.add(rw.item, 1);
        if (rw.flag) LD.World.state.flags[rw.flag] = true;
        if (rw.trust) {
            for (const [ally, amt] of Object.entries(rw.trust)) {
                LD.World.state.allyTrust[ally] = Math.min(100, (LD.World.state.allyTrust[ally] || 50) + amt);
            }
        }
        LD.Audio.playSFX('levelup');
        LD.UI.toast(`Quest Completed: ${tmpl.title}!`);
    }

    return {
        state,
        reset,
        start,
        incrementObjective,
        completeObjective,
        isObjectiveDone,
        onItemCollected,
        onDocumentRead,
        onHQUpgrade
    };
})();
