window.LD = window.LD || {};

document.addEventListener('DOMContentLoaded', () => {
    LD.SaveSystem.loadSettings();
    LD.Engine.startLoop();
    LD.UI.showMainMenu();

    function startNewGame() {
        LD.Audio.ensureContext();
        LD.Audio.playSFX('ui');
        LD.Inventory.reset();
        LD.World.reset();
        LD.Quests.reset();
        LD.Player.reset();
        LD.World.loadRegion('forgotten_lands');
        LD.SaveSystem.autosave();
        LD.UI.showGameUI();
        LD.UI.toast('Welcome to LAST DAWN. Speak with Elder Rowan to the right.');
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
});
