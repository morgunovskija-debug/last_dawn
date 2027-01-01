window.LD = window.LD || {};

LD.startNewGame = function () {
    LD.Audio.ensureContext();
    LD.Audio.playSFX('ui');
    LD.Inventory.reset();
    LD.World.reset();
    LD.Quests.reset();
    LD.Quests.start('q_lab_escape', true);
    LD.Player.reset();
    LD.World.loadRegion('solar_lab');
    LD.SaveSystem.autosave();
    LD.UI.showGameUI();
    LD.Cutscene.playOpeningLore(() => {
        LD.Audio.playMusic('solar_lab');
        LD.UI.toast('Repair the 3 Lab Systems [E] on the platforms, then check the Main Terminal!');
    });
};

function initLastDawn() {
    LD.SaveSystem.loadSettings();
    LD.Engine.startLoop();
    LD.UI.refreshMainMenu();
    LD.UI.showMainMenu();

    const menu = document.getElementById('mainMenu');
    menu.querySelectorAll('button').forEach(button => {
        button.onpointerenter = event => {
            if (event.pointerType === 'mouse') button.focus({ preventScroll: true });
        };
    });
    document.getElementById('btnNewGame').onclick = () => {
        LD.Audio.ensureContext();
        LD.Audio.playSFX('ui');
        if (LD.SaveSystem.readSlot('autosave')) LD.UI.openPanel('menu_new');
        else LD.startNewGame();
    };
    document.getElementById('btnContinue').onclick = () => {
        LD.Audio.ensureContext();
        const latest = LD.SaveSystem.getLatestSlot();
        if (latest && LD.SaveSystem.load(latest)) {
            LD.UI.showGameUI();
            LD.UI.toast('Resumed saved journey.');
        } else LD.UI.openPanel('menu_load');
    };

    menu.querySelectorAll('button[data-panel]').forEach(button => {
        button.onclick = () => {
            LD.Audio.playSFX('ui');
            LD.UI.openPanel(button.dataset.panel);
        };
    });

    document.addEventListener('keydown', e => {
        if (LD.Engine.state.mode !== 'menu' || e.altKey || e.ctrlKey || e.metaKey) return;
        if (!['Enter', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
        const buttons = [...menu.querySelectorAll('button:not([hidden])')];
        const index = buttons.indexOf(document.activeElement);
        if (e.key === 'Enter' && index === -1 && !e.repeat) {
            e.preventDefault();
            buttons[0].click();
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const step = e.key === 'ArrowDown' ? 1 : -1;
            buttons[(Math.max(index, 0) + step + buttons.length) % buttons.length].focus();
        }
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLastDawn);
} else {
    initLastDawn();
}
