window.LD = window.LD || {};

LD.Inventory = (() => {
    const SLOTS = ['weapon', 'helmet', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'artifact1', 'artifact2', 'artifact3', 'artifact4'];
    const ARTIFACT_SLOTS = ['artifact1', 'artifact2', 'artifact3', 'artifact4'];

    const state = {
        items: [],
        equipped: {
            weapon: 'rustblade',
            helmet: 'traveler_hood',
            chest: 'traveler_coat',
            gloves: 'leather_grips',
            boots: 'worn_boots',
            amulet: null,
            ring: null,
            artifact1: null,
            artifact2: null,
            artifact3: null,
            artifact4: null
        },
        artifactLevels: {},
        activeArtifactSlot: 'artifact1',
        shards: 30,
        documents: []
    };

    function reset() {
        state.items = [
            { id: 'healing_potion', qty: 3 },
            { id: 'solar_vial', qty: 1 },
            { id: 'supply_crate', qty: 1 }
        ];
        state.equipped = {
            weapon: 'rustblade',
            helmet: 'traveler_hood',
            chest: 'traveler_coat',
            gloves: 'leather_grips',
            boots: 'worn_boots',
            amulet: null,
            ring: null,
            artifact1: null,
            artifact2: null,
            artifact3: null,
            artifact4: null
        };
        state.artifactLevels = {};
        state.activeArtifactSlot = 'artifact1';
        state.shards = 30;
        state.documents = [];
    }

    function add(itemId, qty = 1) {
        const tmpl = LD.Items.get(itemId);
        if (!tmpl) return;

        if (tmpl.type === 'document') {
            unlockDocument(itemId);
            return;
        }

        if (tmpl.stackable) {
            const existing = state.items.find(i => i.id === itemId);
            if (existing) existing.qty += qty;
            else state.items.push({ id: itemId, qty });
        } else {
            for (let i = 0; i < qty; i++) {
                state.items.push({ id: itemId, qty: 1 });
            }
        }
        LD.UI.toast(`Obtained: ${tmpl.name}${qty > 1 ? ' x' + qty : ''}`);
        LD.Quests.onItemCollected(itemId);
        LD.Companions.refreshQuests();
    }

    function remove(itemId, qty = 1) {
        for (let i = state.items.length - 1; i >= 0 && qty > 0; i--) {
            if (state.items[i].id === itemId) {
                if (state.items[i].qty > qty) {
                    state.items[i].qty -= qty;
                    qty = 0;
                } else {
                    qty -= state.items[i].qty;
                    state.items.splice(i, 1);
                }
            }
        }
    }

    function count(itemId) {
        return state.items.reduce((sum, i) => i.id === itemId ? sum + i.qty : sum, 0);
    }

    function has(itemId, qty = 1) {
        return count(itemId) >= qty;
    }

    function addShards(amount) {
        state.shards = Math.max(0, state.shards + amount);
    }

    function unlockDocument(docId) {
        if (!state.documents.includes(docId)) {
            state.documents.push(docId);
            LD.Quests.onDocumentRead();
        }
    }

    function equip(invIndex, targetSlot = null) {
        const entry = state.items[invIndex];
        if (!entry) return;
        const tmpl = LD.Items.get(entry.id);
        if (!tmpl || (tmpl.type !== 'equipment' && tmpl.type !== 'artifact')) return;

        let slot = targetSlot || tmpl.slot;
        if (tmpl.type === 'artifact') {
            if (!targetSlot) {
                const emptySlot = ARTIFACT_SLOTS.find(s => !state.equipped[s]);
                slot = emptySlot || 'artifact1';
            }
            if (tmpl.active) state.activeArtifactSlot = slot;
        }

        const prevId = state.equipped[slot];
        state.equipped[slot] = tmpl.id;
        state.items.splice(invIndex, 1);
        if (prevId) state.items.push({ id: prevId, qty: 1 });

        LD.Player.recalcStats();
        LD.Audio.playSFX('ui');
        LD.UI.toast(`Equipped ${tmpl.name}`);
    }

    function cycleWeapon() {
        const idx = state.items.findIndex(entry => {
            const it = LD.Items.get(entry.id);
            return it && it.slot === 'weapon';
        });
        if (idx === -1) {
            LD.UI.toast('No spare weapon in inventory.');
            return;
        }
        equip(idx);
    }

    function useItem(invIndex) {
        const entry = state.items[invIndex];
        if (!entry) return;
        const tmpl = LD.Items.get(entry.id);
        if (!tmpl) return;

        if (tmpl.type === 'lootbox') {
            const boxId = entry.id;
            entry.qty--;
            if (entry.qty <= 0) state.items.splice(invIndex, 1);
            LD.Crafting.openLootBox(boxId);
            return;
        }

        if (tmpl.type !== 'consumable') return;
        const ef = tmpl.effect || {};
        if (ef.hp) LD.Player.heal(ef.hp);
        if (ef.stam) LD.Player.stamina = Math.min(LD.Player.maxStamina, LD.Player.stamina + ef.stam);
        if (ef.solar) LD.Player.gainSolar(ef.solar);

        entry.qty--;
        if (entry.qty <= 0) state.items.splice(invIndex, 1);
        LD.Audio.playSFX('loot');
    }

    function dismantle(invIndex) {
        const entry = state.items[invIndex];
        if (!entry) return;
        const tmpl = LD.Items.get(entry.id);
        if (!tmpl || tmpl.type === 'quest') {
            LD.UI.toast('Cannot dismantle quest items.');
            return;
        }
        const val = LD.Items.getDismantleValue(tmpl);
        entry.qty--;
        if (entry.qty <= 0) state.items.splice(invIndex, 1);
        addShards(val);
        LD.Audio.playSFX('ui');
        LD.UI.toast(`Dismantled ${tmpl.name} (+${val} Shards)`);
    }

    function sort() {
        const order = { legendary: 0, epic: 1, rare: 2, uncommon: 3, common: 4 };
        state.items.sort((a, b) => {
            const ia = LD.Items.get(a.id);
            const ib = LD.Items.get(b.id);
            const ra = order[ia.rarity] ?? 5;
            const rb = order[ib.rarity] ?? 5;
            if (ra !== rb) return ra - rb;
            return ia.name.localeCompare(ib.name);
        });
        LD.Audio.playSFX('ui');
    }

    function getArtifactTier(id) {
        return Math.max(1, state.artifactLevels[id] || 1);
    }

    function getActiveSynergies() {
        const eqIds = new Set(ARTIFACT_SLOTS.map(s => state.equipped[s]).filter(Boolean));
        return (LD.ARTIFACT_SYNERGIES || []).filter(syn => syn.req.every(r => eqIds.has(r)));
    }

    function getEquipmentBonuses() {
        const sum = { atk: 0, def: 0, spd: 0, crit: 0, hpMax: 0, stamMax: 0, solarMax: 0, uniqueEffects: new Set(), activeSynergies: new Set() };
        for (const slot of SLOTS) {
            const id = state.equipped[slot];
            if (!id) continue;
            const item = LD.Items.get(id);
            if (!item) continue;
            const tierMult = item.type === 'artifact' ? (1 + (getArtifactTier(id) - 1) * 0.4) : 1;
            if (item.stats) {
                for (const [k, v] of Object.entries(item.stats)) {
                    sum[k] = (sum[k] || 0) + Math.round(v * tierMult);
                }
            }
            if (item.uniqueEffect) sum.uniqueEffects.add(item.uniqueEffect);
        }
        for (const syn of getActiveSynergies()) {
            sum.activeSynergies.add(syn.id);
            if (syn.id === 'syn_rift') sum.solarMax += 25;
        }
        return sum;
    }

    return {
        SLOTS,
        ARTIFACT_SLOTS,
        state,
        get items() { return state.items; },
        get equipped() { return state.equipped; },
        get shards() { return state.shards; },
        get documents() { return state.documents; },
        reset,
        add,
        remove,
        count,
        has,
        addShards,
        unlockDocument,
        equip,
        cycleWeapon,
        useItem,
        dismantle,
        sort,
        getArtifactTier,
        getActiveSynergies,
        getEquipmentBonuses
    };
})();
