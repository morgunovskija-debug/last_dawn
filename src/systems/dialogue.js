window.LD = window.LD || {};

LD.Dialogue = (() => {
    const overlay = document.getElementById('dialogueOverlay');
    const speakerEl = document.getElementById('dlgSpeaker');
    const relationEl = document.getElementById('dlgRelation');
    const textEl = document.getElementById('dlgText');
    const choicesEl = document.getElementById('dlgChoices');

    let currentDlg = null;
    let previousFocus = null;

    overlay.addEventListener('keydown', event => {
        if (event.key !== 'Tab') return;
        const buttons = [...choicesEl.querySelectorAll('button:not(:disabled)')];
        if (!buttons.length) return;
        const index = buttons.indexOf(document.activeElement);
        const next = index < 0 ? (event.shiftKey ? buttons.length - 1 : 0)
            : (index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
        event.preventDefault();
        buttons[next].focus();
    });

    function start(dlgId) {
        if (dlgId === 'pip_hq' || dlgId === 'bzz7_hq') {
            LD.Companions.openTalk(dlgId === 'pip_hq' ? 'pip' : 'bzz7');
            return;
        }
        const dlg = LD.DIALOGUES[dlgId];
        if (!dlg) return;
        previousFocus = document.activeElement;
        currentDlg = dlg;
        overlay.classList.toggle('final-decision', dlgId === 'final_choice');
        document.getElementById('dlgEyebrow').textContent = dlgId === 'final_choice' ? 'The heart of the sun' : 'A voice in the fading light';
        LD.Engine.setMode('dialogue');
        overlay.classList.remove('hidden');
        showNode(dlg.start);
    }

    function requirementText(ch) {
        if (ch.requiresItem && !LD.Inventory.has(ch.requiresItem)) return `Requires ${LD.Items.get(ch.requiresItem)?.name || 'a missing item'}.`;
        if (ch.requiresFlag && !LD.World.state.flags[ch.requiresFlag]) {
            return { knows_true_origin: 'Discover the true origin of the Sun.', evacuation_ready: 'Complete Mira’s evacuation preparations.' }[ch.requiresFlag] || 'Continue your journey to unlock this choice.';
        }
        if (ch.requiresObjectiveDone && !LD.Quests.isObjectiveDone(...ch.requiresObjectiveDone)) return 'Complete the required quest objective first.';
        if (ch.requiresSolarStabilize) return 'Requires corruption at 45% or lower, or at least two allied guardians.';
        return '';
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
            const tr = LD.World.state.allyTrust[currentDlg.relationId] ?? 50;
            relationEl.textContent = `Trust: ${tr}/100`;
        } else {
            relationEl.textContent = '';
        }

        textEl.textContent = node.text;
        choicesEl.innerHTML = '';

        for (const [index, ch] of node.choices.entries()) {
            const unlocked = canSelect(ch);
            const btn = document.createElement('button');
            btn.className = 'dlg-choice-btn';
            const label = ch.label.match(/^\[([^\]]+)\]\s*(.*)$/);
            const [category, title] = label && label[1].includes(':') ? label[1].split(/:\s*(.*)/s) : [null, label ? label[1] : ch.label];
            const number = document.createElement('span');
            number.className = 'dlg-choice-index';
            number.textContent = String(index + 1).padStart(2, '0');
            number.setAttribute('aria-hidden', 'true');
            const body = document.createElement('span');
            body.className = 'dlg-choice-body';
            if (category) {
                const tag = document.createElement('span');
                tag.className = 'dlg-choice-tag';
                tag.textContent = category;
                body.appendChild(tag);
            }
            const heading = document.createElement('span');
            heading.className = 'dlg-choice-title';
            heading.textContent = title;
            body.appendChild(heading);
            if (label && label[2]) {
                const detail = document.createElement('span');
                detail.className = 'dlg-choice-detail';
                detail.textContent = label[2];
                body.appendChild(detail);
            }
            if (!unlocked) {
                const requirement = document.createElement('span');
                requirement.className = 'dlg-choice-requirement';
                requirement.textContent = `Locked · ${requirementText(ch)}`;
                body.appendChild(requirement);
            }
            const arrow = document.createElement('span');
            arrow.className = 'dlg-choice-arrow';
            arrow.textContent = unlocked ? '↗' : '◇';
            arrow.setAttribute('aria-hidden', 'true');
            btn.append(number, body, arrow);
            btn.disabled = !unlocked;
            btn.addEventListener('click', () => {
                if (!canSelect(ch)) return;
                LD.Audio.playSFX('ui');
                if (ch.action) applyAction(ch.action);
                if (ch.next) showNode(ch.next);
                else if (!ch.action || !ch.action.triggerEnding) close();
            });
            choicesEl.appendChild(btn);
        }
        choicesEl.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
        overlay.querySelector('.dialogue-content').scrollTop = 0;
    }

    function applyAction(act) {
        if (act.startQuest) LD.Quests.start(act.startQuest);
        if (act.completeObjective) {
            LD.Quests.completeObjective(act.completeObjective[0], act.completeObjective[1]);
        }
        if (act.setFlag) LD.World.state.flags[act.setFlag] = true;
        if (act.addTrust) {
            const [ally, amt] = act.addTrust;
            LD.World.state.allyTrust[ally] = Math.max(0, Math.min(100, (LD.World.state.allyTrust[ally] ?? 50) + amt));
            LD.UI.toast(`${ally.toUpperCase()} Trust +${amt}`);
        }
        if (act.bossOutcome) {
            LD.Bosses.applyBossOutcome(act.bossOutcome[0], act.bossOutcome[1]);
        }
        if (act.toast) LD.UI.toast(act.toast);
        if (act.heal) LD.Player.heal(act.heal);
        if (act.solar) LD.Player.gainSolar(act.solar);
        if (act.triggerEnding) {
            let key = act.triggerEnding;
            if (key === 'evaluate') {
                const w = LD.World.state;
                const bosses = ['argos', 'solara', 'nyx', 'solaris_vessel'];
                const allBossesSpared = bosses.every(b => w.flags[`${b}_outcome`] === 'free');
                const allBossesKilled = bosses.every(b => w.flags[`${b}_outcome`] === 'kill');
                if (w.kills === 0 && (w.spares > 0 || allBossesSpared)) key = 'good';
                else if (w.spares === 0 && (w.kills > 0 || allBossesKilled)) key = 'bad';
                else key = 'neutral';
            }
            close();
            LD.UI.showEnding(key);
        }
    }

    function close() {
        currentDlg = null;
        overlay.classList.add('hidden');
        if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
        if (LD.Engine.state.mode === 'dialogue') {
            LD.Engine.setMode('playing');
        }
    }

    return { start, close };
})();
