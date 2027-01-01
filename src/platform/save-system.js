window.LD = window.LD || {};

LD.SaveSystem = (() => {
    const VERSION = 1;
    const PREFIX = 'last_dawn_save_';
    const SETTINGS_KEY = 'last_dawn_settings';
    const SLOTS = ['autosave', 'slot_1', 'slot_2', 'slot_3'];
    const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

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
                unlockedMovement: [...(p.unlockedMovement || [])],
                activeAbilityIdx: p.activeAbilityIdx
            },
            inventory: {
                items: JSON.parse(JSON.stringify(LD.Inventory.items)),
                equipped: { ...LD.Inventory.equipped },
                artifactLevels: { ...(LD.Inventory.state.artifactLevels || {}) },
                activeArtifactSlot: LD.Inventory.state.activeArtifactSlot || 'artifact1',
                shards: LD.Inventory.shards,
                documents: [...LD.Inventory.documents]
            },
            quests: {
                active: JSON.parse(JSON.stringify(LD.Quests.state.active)),
                completed: [...LD.Quests.state.completed]
            },
            world: {
                unlockedRegions: [...w.unlockedRegions],
                lastWaystone: w.lastWaystone ? { ...w.lastWaystone } : null,
                flags: { ...w.flags },
                hqLevels: { ...w.hqLevels },
                allyTrust: { ...w.allyTrust },
                companions: [...w.companions],
                companionProgress: JSON.parse(JSON.stringify(w.companionProgress)),
                journal: JSON.parse(JSON.stringify(w.journal)),
                kills: w.kills,
                spares: w.spares,
                puzzlesSolved: w.puzzlesSolved,
                dayRemaining: w.dayRemaining,
                corruption: w.corruption,
                openedChests: [...w.openedChests],
                activatedMechanisms: [...w.activatedMechanisms],
                resolvedEnemies: [...w.resolvedEnemies],
                brokenWalls: [...(w.brokenWalls || [])]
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
            if (!isRecord(data) || data.version !== VERSION || !isRecord(data.player)
                || !isRecord(data.inventory) || !isRecord(data.world)
                || !LD.REGIONS[data.regionId]
                || (data.inventory.items !== undefined && (!Array.isArray(data.inventory.items)
                    || data.inventory.items.some(item => !isRecord(item) || !LD.ITEMS[item.id] || !Number.isFinite(item.qty) || item.qty <= 0)))
                || ['openedChests', 'activatedMechanisms', 'resolvedEnemies', 'companions', 'unlockedRegions'].some(key => data.world[key] !== undefined && !Array.isArray(data.world[key]))
                || (data.inventory.equipped !== undefined && !isRecord(data.inventory.equipped))
                || (data.inventory.documents !== undefined && !Array.isArray(data.inventory.documents))
                || (data.world.flags !== undefined && !isRecord(data.world.flags))
                || (data.world.hqLevels !== undefined && !isRecord(data.world.hqLevels))
                || (data.player.skills !== undefined && !isRecord(data.player.skills))
                || (data.player.skills && Object.values(data.player.skills).some(value => !Number.isFinite(value) || value < 0))
                || ['x', 'y', 'level', 'xp', 'xpNext', 'hp', 'stamina', 'solar', 'skillPoints', 'activeAbilityIdx'].some(key => data.player[key] !== undefined && !Number.isFinite(data.player[key]))
                || (data.quests !== undefined && (!isRecord(data.quests)
                    || (data.quests.active !== undefined && (!isRecord(data.quests.active)
                        || Object.values(data.quests.active).some(quest => !isRecord(quest) || !isRecord(quest.progress))))
                    || (data.quests.completed !== undefined && !Array.isArray(data.quests.completed))))
                || (data.player.unlockedAbilities !== undefined && !Array.isArray(data.player.unlockedAbilities))) {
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
        LD.Inventory.state.equipped = {
            weapon: null, helmet: null, chest: null, gloves: null, boots: null,
            amulet: null, ring: null, artifact1: null, artifact2: null, artifact3: null, artifact4: null,
            ...(data.inventory.equipped || {})
        };
        LD.Inventory.state.artifactLevels = data.inventory.artifactLevels || {};
        LD.Inventory.state.activeArtifactSlot = data.inventory.activeArtifactSlot || 'artifact1';
        LD.Inventory.state.shards = data.inventory.shards || 0;
        LD.Inventory.state.documents = data.inventory.documents || [];

        // Restore World
        const w = LD.World.state;
        w.unlockedRegions = data.world.unlockedRegions || ['hq', 'forgotten_lands'];
        const checkpoint = data.world.lastWaystone;
        w.lastWaystone = checkpoint && LD.REGIONS[checkpoint.regionId] && Number.isFinite(checkpoint.x)
            ? { regionId: checkpoint.regionId, x: checkpoint.x }
            : { regionId: data.regionId, x: data.player.x };
        w.flags = data.world.flags || {};
        w.hqLevels = Object.fromEntries(LD.HQ_STATIONS.map(station => [station.id,
            Math.max(0, Math.min(station.maxLvl, Number(data.world.hqLevels?.[station.id]) || 0))]));
        w.allyTrust = { argos: 50, solara: 50, nyx: 50, ...data.world.allyTrust };
        w.companions = data.world.companions || [];
        w.kills = data.world.kills || 0;
        w.spares = data.world.spares || 0;
        w.puzzlesSolved = data.world.puzzlesSolved || 0;
        w.dayRemaining = typeof data.world.dayRemaining === 'number' ? data.world.dayRemaining : 6;
        w.corruption = typeof data.world.corruption === 'number' ? data.world.corruption : 28;
        w.openedChests = data.world.openedChests || [];
        w.activatedMechanisms = data.world.activatedMechanisms || [];
        w.resolvedEnemies = data.world.resolvedEnemies || [];
        w.brokenWalls = data.world.brokenWalls || [];

        // Restore Quests
        LD.Quests.state.active = (data.quests && data.quests.active) || {};
        LD.Quests.state.completed = (data.quests && data.quests.completed) || [];
        LD.Journal.restore(data.world.journal);
        LD.Companions.restore(data.world.companionProgress);

        // Restore Player
        const p = LD.Player;
        p.level = data.player.level || 1;
        p.xp = data.player.xp || 0;
        p.xpNext = data.player.xpNext || 100;
        p.skillPoints = data.player.skillPoints || 0;
        p.skills = { vigor: 0, mastery: 0, resonatorFlow: 0, ironWill: 0, ...data.player.skills };
        p.unlockedAbilities = data.player.unlockedAbilities || ['solar_burst', 'energy_absorb', 'ancient_pulse'];
        p.unlockedMovement = Array.isArray(data.player.unlockedMovement) ? data.player.unlockedMovement : [];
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
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify({
                audio: LD.Audio.getSettings(),
                bindings: LD.Engine.bindings
            }));
            return true;
        } catch (_) {
            LD.UI.toast('Settings could not be saved. Browser storage is unavailable.');
            return false;
        }
    }

    function loadSettings() {
        try {
            const raw = localStorage.getItem(SETTINGS_KEY);
            if (!raw) return;
            const s = JSON.parse(raw);
            if (s.audio) LD.Audio.setVolumes(s.audio.musicVol, s.audio.sfxVol, s.audio.muted);
            if (s.bindings) Object.assign(LD.Engine.bindings, s.bindings);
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
