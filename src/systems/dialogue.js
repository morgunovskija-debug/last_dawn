window.LD = window.LD || {};

LD.Dialogue = (() => {
    const overlay = document.getElementById('dialogueOverlay');
    const speakerEl = document.getElementById('dlgSpeaker');
    const relationEl = document.getElementById('dlgRelation');
    const textEl = document.getElementById('dlgText');
    const choicesEl = document.getElementById('dlgChoices');

    let currentDlg = null;

    function start(dlgId) {
        const dlg = LD.DIALOGUES[dlgId];
        if (!dlg) return;
        currentDlg = dlg;
        LD.Engine.setMode('dialogue');
        overlay.classList.remove('hidden');
        showNode(dlg.start);
    }

    function canSelect(ch) {
        const flags = LD.World.state.flags;
        if (ch.requiresItem && !LD.Inventory.has(ch.requiresItem)) return false;
        if (ch.requiresFlag && !flags[ch.requiresFlag]) return false;
        if (ch.requiresObjectiveDone) {
            const [qid, oid] = ch.requiresObjectiveDone;
            if (!LD.Quests.isObjectiveDone(qid, oid)) return false;
        }
        if (ch.requiresSolarStabilize) {
            const allies = (flags.argos_ally ? 1 : 0) + (flags.solara_ally ? 1 : 0) + (flags.nyx_ally ? 1 : 0);
            if (LD.World.state.corruption > 45 && allies < 2) return false;
        }
        return true;
    }

    function showNode(nodeId) {
        if (!currentDlg || !nodeId) {
            close();
            return;
        }
        const node = currentDlg.nodes[nodeId];
        if (!node) {
            close();
            return;
        }

        speakerEl.textContent = currentDlg.speaker;
        if (currentDlg.relationId) {
            const tr = LD.World.state.allyTrust[currentDlg.relationId] || 50;
            relationEl.textContent = `Trust: ${tr}/100`;
        } else {
            relationEl.textContent = '';
        }

        textEl.textContent = node.text;
        choicesEl.innerHTML = '';

        for (const ch of node.choices) {
            const unlocked = canSelect(ch);
            const btn = document.createElement('button');
            btn.className = 'dlg-choice-btn';
            btn.textContent = unlocked ? ch.label : `${ch.label} [Requirement Not Met]`;
            btn.disabled = !unlocked;
            btn.addEventListener('click', () => {
                LD.Audio.playSFX('ui');
                if (ch.action) applyAction(ch.action);
                if (ch.next) showNode(ch.next);
                else if (!ch.action || !ch.action.triggerEnding) close();
            });
            choicesEl.appendChild(btn);
        }
    }

    function applyAction(act) {
        if (act.startQuest) LD.Quests.start(act.startQuest);
        if (act.completeObjective) {
            LD.Quests.completeObjective(act.completeObjective[0], act.completeObjective[1]);
        }
        if (act.setFlag) LD.World.state.flags[act.setFlag] = true;
        if (act.addTrust) {
            const [ally, amt] = act.addTrust;
            LD.World.state.allyTrust[ally] = Math.max(0, Math.min(100, (LD.World.state.allyTrust[ally] || 50) + amt));
            LD.UI.toast(`${ally.toUpperCase()} Trust +${amt}`);
        }
        if (act.bossOutcome) {
            LD.Bosses.applyBossOutcome(act.bossOutcome[0], act.bossOutcome[1]);
        }
        if (act.toast) LD.UI.toast(act.toast);
        if (act.triggerEnding) {
            close();
            LD.UI.showEnding(act.triggerEnding);
        }
    }

    function close() {
        currentDlg = null;
        overlay.classList.add('hidden');
        if (LD.Engine.state.mode === 'dialogue') {
            LD.Engine.setMode('playing');
        }
    }

    return { start, close };
})();
