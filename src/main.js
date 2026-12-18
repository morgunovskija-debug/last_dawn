window.LD = window.LD || {};

function initLastDawn() {
    LD.SaveSystem.loadSettings();
    LD.Engine.startLoop();
    LD.UI.showMainMenu();

    function startNewGame() {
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
    }

    document.getElementById('btnNewGame').onclick = startNewGame;

    document.getElementById('btnContinue').onclick = () => {
        LD.Audio.ensureContext();
        const latest = LD.SaveSystem.getLatestSlot();
        if (latest && LD.SaveSystem.load(latest)) {
            LD.UI.showGameUI();
            LD.UI.toast('Resumed saved journey.');
        }
    };

    document.getElementById('btnLoadGame').onclick = () => {
        LD.Audio.ensureContext();
        LD.Audio.playSFX('ui');
        LD.UI.openPanel('menu_load');
    };

    document.getElementById('btnSettings').onclick = () => {
        LD.Audio.ensureContext();
        LD.Audio.playSFX('ui');
        LD.UI.openPanel('menu_settings');
    };

    document.getElementById('btnCredits').onclick = () => {
        LD.Audio.ensureContext();
        LD.Audio.playSFX('ui');
        LD.UI.openPanel('credits');
    };
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLastDawn);
} else {
    initLastDawn();
}
