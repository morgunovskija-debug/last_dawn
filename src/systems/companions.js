window.LD = window.LD || {};
LD.Companions = (() => {
    function entry(id) {
        const w = LD.World.state;
        w.companionProgress ||= {};
        return w.companionProgress[id] || (w.companionProgress[id] = { xp: 0, cooldown: 0,
            sparesAtRecruit: w.spares, puzzlesAtRecruit: w.puzzlesSolved, assists: 0 });
    }
    function level(id) { const xp = entry(id).xp; return xp >= 180 ? 3 : xp >= 60 ? 2 : 1; }
    function recruit(id) {
        if (!LD.COMPANION_INFO[id]) return;
        entry(id); LD.Quests.start(LD.COMPANION_INFO[id].quest);
    }
    function gainXP(amount) {
        for (const id of LD.World.state.companions) {
            if (!LD.COMPANION_INFO[id]) continue;
            const previous = level(id); entry(id).xp += amount;
            if (level(id) > previous) LD.UI.toast(`${LD.COMPANION_INFO[id].name}: Bond level ${level(id)}!`);
        }
    }
    function refreshQuests() {
        const w = LD.World.state;
        for (const id of w.companions) {
            const info = LD.COMPANION_INFO[id]; if (!info) continue;
            const progress = entry(id), quest = LD.Quests.state.active[info.quest];
            if (!quest) continue;
            const values = id === 'pip'
                ? { moss: LD.Inventory.count('slime_gel'), kindness: w.spares - progress.sparesAtRecruit }
                : { parts: LD.Inventory.count('ancient_gear'), relays: w.puzzlesSolved - progress.puzzlesAtRecruit };
            for (const objective of LD.QUESTS[info.quest].objectives) {
                const value = Math.min(objective.target, Math.max(0, values[objective.id] || 0));
                if (value > (quest.progress[objective.id] || 0)) LD.Quests.incrementObjective(info.quest, objective.id, value - (quest.progress[objective.id] || 0));
            }
        }
    }
    function assist(id) {
        const w = LD.World.state, p = LD.Player;
        if (!w.companions.includes(id) || p.dead || LD.Engine.state.mode !== 'playing') return false;
        const progress = entry(id), bond = level(id);
        if (progress.cooldown > 0) { LD.UI.toast(`${LD.COMPANION_INFO[id].name} is resting (${Math.ceil(progress.cooldown)}s).`); return false; }
        if (id === 'pip') {
            p.heal(12 + bond * 6 + (w.flags.pip_bond_quest_done ? 10 : 0));
            p.shieldTimer = Math.max(p.shieldTimer, 1.2 + bond * 0.3);
            LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#8ade9a', 16, 110);
        } else {
            const range = 220 + bond * 55 + (w.flags.bzz7_bond_quest_done ? 80 : 0);
            for (const enemy of LD.Enemies.list) if (!enemy.dead && !enemy.spared && Math.hypot(enemy.x - p.x, enemy.y - p.y) < range) {
                enemy.scannedTimer = 7 + bond; enemy.stunTimer = 0.6 + bond * 0.2;
                LD.Journal.record(enemy.type);
            }
            LD.Engine.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, '#75e2ee', 20, 200);
        }
        progress.cooldown = 22 - bond * 2; progress.assists++;
        LD.Audio.playSFX('solar'); LD.UI.toast(`${LD.COMPANION_INFO[id].name}: ${LD.COMPANION_INFO[id].ability}!`);
        return true;
    }
    function update(dt) {
        const w = LD.World.state, p = LD.Player;
        for (const id of w.companions) if (LD.COMPANION_INFO[id]) entry(id).cooldown = Math.max(0, entry(id).cooldown - dt);
        if (p.dead) return;
        w.companionTick += dt;
        if (w.companionTick >= 4) {
            w.companionTick = 0;
            if (w.companions.includes('pip')) p.hp = Math.min(p.maxHp, p.hp + 1 + level('pip'));
            if (w.companions.includes('bzz7')) p.gainSolar(2 + level('bzz7'));
            refreshQuests();
        }
    }
    function openTalk(id) {
        const info = LD.COMPANION_INFO[id];
        if (!info || !LD.World.state.companions.includes(id)) return;
        LD.UI.openCustomModal(`${info.name} — Campfire Conversation`, body => {
            const speech = document.createElement('p'); speech.className = 'act-reply'; speech.textContent = info.greeting;
            body.appendChild(speech);
            const topics = [ ['Ask for advice', info.advice],
                ['Our journey together', `Bond level ${level(id)}. We have shared ${entry(id).assists} assists. ${level(id) >= 3 ? 'You have my complete trust.' : 'Let us keep exploring together.'}`],
                ['About your personal quest', LD.Quests.state.completed.includes(info.quest)
                    ? (id === 'pip' ? 'The garden is growing! My Moss Mend is stronger now. Thank you for keeping my friends safe.' : 'NETWORK RESTORED. My scan reaches farther now. You gave me a home again.')
                    : LD.QUESTS[info.quest].desc] ];
            for (const [label, reply] of topics) {
                const button = document.createElement('button');button.className = 'dlg-choice-btn';button.textContent = label;
                button.onclick = () => { speech.textContent = reply; LD.Audio.playSFX('ui'); }; body.appendChild(button);
            }
        });
    }
    function restore(raw) {
        LD.World.state.companionProgress = {};
        for (const id of LD.World.state.companions) if (LD.COMPANION_INFO[id]) {
            const old = raw?.[id], progress = entry(id);
            if (old && typeof old === 'object') for (const key of ['xp', 'cooldown', 'sparesAtRecruit', 'puzzlesAtRecruit', 'assists']) {
                if (Number.isFinite(old[key])) progress[key] = Math.max(0, old[key]);
            }
            if (!LD.Quests.state.active[LD.COMPANION_INFO[id].quest] && !LD.Quests.state.completed.includes(LD.COMPANION_INFO[id].quest)) recruit(id);
        }
    }
    return { entry, level, recruit, gainXP, refreshQuests, assist, update, openTalk, restore };
})();
