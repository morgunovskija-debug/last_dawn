window.LD = window.LD || {};

LD.SaveSystem = (() => {
    const VERSION = 1;
    const PREFIX = 'last_dawn_save_';
    const SETTINGS_KEY = 'last_dawn_settings';
    const SLOTS = ['autosave', 'slot_1', 'slot_2', 'slot_3'];

    function buildPayload(slotId) {
        const p = LD.Player;
        const w = LD.World.state;
        return {
            version: VERSION,
            slotId,
            savedAt: new Date().toISOString(),
            regionId: w.currentRegionId,
            regionName: w.region ? w.region.name : w.currentRegionId,
            player: {
                x: Math.round(p.x),
                y: Math.round(p.y),
                level: p.level,
                xp: p.xp,
                xpNext: p.xpNext,
                skillPoints: p.skillPoints,
                skills: { ...p.skills },
                hp: Math.round(p.hp),
                stamina: Math.round(p.stamina),
                solar: Math.round(p.solar),
                unlockedAbilities: [...p.unlockedAbilities],
                activeAbilityIdx: p.activeAbilityIdx
            },
            inventory: {
                items: JSON.parse(JSON.stringify(LD.Inventory.items)),
                equipped: { ...LD.Inventory.equipped },
                shards: LD.Inventory.shards,
                documents: [...LD.Inventory.documents]
            },
            quests: {
                active: JSON.parse(JSON.stringify(LD.Quests.state.active)),
                completed: [...LD.Quests.state.completed]
            },
            world: {
                unlockedRegions: [...w.unlockedRegions],
                flags: { ...w.flags },
                hqLevels: { ...w.hqLevels },
                allyTrust: { ...w.allyTrust },
                companions: [...w.companions],
                kills: w.kills,
                spares: w.spares,
                puzzlesSolved: w.puzzlesSolved,
                dayRemaining: w.dayRemaining,
                corruption: w.corruption,
                openedChests: [...w.openedChests],
                activatedMechanisms: [...w.activatedMechanisms]
            }
        };
    }

    function save(slotId = 'slot_1') {
        try {
            const data = buildPayload(slotId);
            localStorage.setItem(PREFIX + slotId, JSON.stringify(data));
            return true;
        } catch (err) {
            console.error('Save failed:', err);
            return false;
        }
    }

    function autosave() {
        return save('autosave');
    }

    function readSlot(slotId) {
        try {
            const raw = localStorage.getItem(PREFIX + slotId);
            if (!raw) return null;
            const data = JSON.parse(raw);
            if (!data || data.version !== VERSION || !data.player || !data.inventory || !data.world) {
                return { corrupted: true };
            }
            return data;
        } catch (err) {
            return { corrupted: true };
        }
    }

    function load(slotId) {
        const data = readSlot(slotId);
        if (!data || data.corrupted) {
            LD.UI.toast(data && data.corrupted ? 'Corrupted save data detected!' : 'Save slot is empty.');
            return false;
        }

        // Restore Inventory
        LD.Inventory.state.items = data.inventory.items || [];
        LD.Inventory.state.equipped = data.inventory.equipped || {};
        LD.Inventory.state.shards = data.inventory.shards || 0;
        LD.Inventory.state.documents = data.inventory.documents || [];

        // Restore World
        const w = LD.World.state;
        w.unlockedRegions = data.world.unlockedRegions || ['hq', 'forgotten_lands'];
        w.flags = data.world.flags || {};
        w.hqLevels = data.world.hqLevels || w.hqLevels;
        w.allyTrust = data.world.allyTrust || w.allyTrust;
        w.companions = data.world.companions || [];
        w.kills = data.world.kills || 0;
        w.spares = data.world.spares || 0;
        w.puzzlesSolved = data.world.puzzlesSolved || 0;
        w.dayRemaining = typeof data.world.dayRemaining === 'number' ? data.world.dayRemaining : 6;
        w.corruption = typeof data.world.corruption === 'number' ? data.world.corruption : 28;
        w.openedChests = data.world.openedChests || [];
        w.activatedMechanisms = data.world.activatedMechanisms || [];

        // Restore Quests
        LD.Quests.state.active = (data.quests && data.quests.active) || {};
        LD.Quests.state.completed = (data.quests && data.quests.completed) || [];

        // Restore Player
        const p = LD.Player;
        p.level = data.player.level || 1;
        p.xp = data.player.xp || 0;
        p.xpNext = data.player.xpNext || 100;
        p.skillPoints = data.player.skillPoints || 0;
        p.skills = data.player.skills || p.skills;
        p.unlockedAbilities = data.player.unlockedAbilities || ['solar_burst', 'energy_absorb', 'ancient_pulse'];
        p.activeAbilityIdx = data.player.activeAbilityIdx || 0;
        p.dead = false;
        p.recalcStats();
        p.hp = Math.max(10, Math.min(p.maxHp, data.player.hp || p.maxHp));
        p.stamina = Math.max(0, Math.min(p.maxStamina, data.player.stamina ?? p.maxStamina));
        p.solar = Math.max(0, Math.min(p.maxSolar, data.player.solar ?? 50));

        LD.World.loadRegion(data.regionId || 'forgotten_lands', data.player.x);
        p.y = data.player.y ?? p.y;
        return true;
    }

    function removeSlot(slotId) {
        localStorage.removeItem(PREFIX + slotId);
    }

    function hasAnySave() {
        return SLOTS.some(s => {
            const d = readSlot(s);
            return d && !d.corrupted;
        });
    }

    function getLatestSlot() {
        let best = null;
        for (const s of SLOTS) {
            const d = readSlot(s);
            if (d && !d.corrupted) {
                if (!best || new Date(d.savedAt) > new Date(best.savedAt)) best = d;
            }
        }
        return best ? best.slotId : null;
    }

    function saveSettings() {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify({
            audio: LD.Audio.getSettings(),
            bindings: LD.Engine.bindings,
            pixelMode: LD.Sprites.isPixelMode()
        }));
    }

    function loadSettings() {
        try {
            const raw = localStorage.getItem(SETTINGS_KEY);
            if (!raw) return;
            const s = JSON.parse(raw);
            if (s.audio) LD.Audio.setVolumes(s.audio.musicVol, s.audio.sfxVol, s.audio.muted);
            if (s.bindings) Object.assign(LD.Engine.bindings, s.bindings);
            if (typeof s.pixelMode === 'boolean') LD.Sprites.setPixelMode(s.pixelMode);
        } catch (_) {}
    }

    return {
        SLOTS,
        save,
        autosave,
        readSlot,
        load,
        removeSlot,
        hasAnySave,
        getLatestSlot,
        saveSettings,
        loadSettings
    };
})();
