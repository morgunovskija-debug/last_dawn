window.LD = window.LD || {};

/* Crafting Bench & Loot Box System */
LD.Crafting = (() => {
    function getShardCost(recipe) {
        const ws = LD.World.state.hqLevels.workshop || 0;
        return Math.max(1, Math.round(recipe.shards * Math.max(0.7, 1 - ws * 0.06)));
    }

    function canCraft(recipe) {
        if (LD.Inventory.shards < getShardCost(recipe)) return false;
        for (const [matId, qty] of Object.entries(recipe.mats || {})) {
            if (!LD.Inventory.has(matId, qty)) return false;
        }
        return true;
    }

    function craft(recipeId) {
        const recipe = LD.RECIPES.find(r => r.id === recipeId);
        if (!recipe || !canCraft(recipe)) {
            LD.UI.toast('Missing materials or Solar Shards!');
            return false;
        }
        LD.Inventory.addShards(-getShardCost(recipe));
        for (const [matId, qty] of Object.entries(recipe.mats || {})) {
            LD.Inventory.remove(matId, qty);
        }
        LD.Inventory.add(recipe.output, recipe.qty || 1);
        LD.Audio.playSFX('levelup');
        return true;
    }

    function openLootBox(boxItemId) {
        const hasCompass = LD.Inventory.getEquipmentBonuses().uniqueEffects.has('treasure_luck');
        const isRelic = boxItemId === 'relic_box';

        const shardRoll = (isRelic ? 45 : 20) + Math.floor(Math.random() * (isRelic ? 45 : 25));
        LD.Inventory.addShards(shardRoll);

        const commonPool = ['healing_potion', 'solar_vial', 'slime_gel', 'drone_capacitor', 'ancient_gear', 'dune_bow'];
        const rarePool = ['greater_potion', 'prism_crystal', 'star_dust', 'night_fang', 'sun_lance', 'crystal_staff', 'spark_gauntlets', 'crimson_loop'];
        const epicArtifactPool = ['art_aether_compass', 'art_echo_stone', 'art_chrono_prism', 'art_pacifist_halo', 'art_lodestone', 'art_bouncer_core', 'art_astral_eye', 'art_mirror_shard', 'solar_cuirass', 'windstep_greaves', 'prism_halberd'];

        const roll = Math.random() + (hasCompass ? 0.18 : 0);
        let reward1 = commonPool[Math.floor(Math.random() * commonPool.length)];
        let reward2 = 'prism_crystal';

        if (isRelic || roll > 0.78) {
            reward1 = epicArtifactPool[Math.floor(Math.random() * epicArtifactPool.length)];
            reward2 = rarePool[Math.floor(Math.random() * rarePool.length)];
        } else if (roll > 0.42) {
            reward1 = rarePool[Math.floor(Math.random() * rarePool.length)];
            reward2 = 'star_dust';
        }

        LD.Inventory.add(reward1, 1);
        LD.Inventory.add(reward2, 1);
        LD.Audio.playSFX('levelup');
        const r1Name = LD.Items.get(reward1)?.name || reward1;
        const r2Name = LD.Items.get(reward2)?.name || reward2;
        LD.UI.toast(`Loot Box Opened! +${shardRoll} Shards, ${r1Name} & ${r2Name}`);
    }

    return { getShardCost, canCraft, craft, openLootBox };
})();
