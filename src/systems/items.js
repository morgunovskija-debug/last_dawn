window.LD = window.LD || {};

LD.Items = (() => {
    function get(id) {
        return LD.ITEMS[id] || null;
    }

    function formatStats(item) {
        if (!item || !item.stats) return item ? item.desc : '';
        const map = {
            atk: 'ATK', def: 'DEF', spd: 'SPD', crit: 'Crit%',
            hpMax: 'Max HP', stamMax: 'Max Stam', solarMax: 'Max Solar'
        };
        return Object.entries(item.stats)
            .map(([k, v]) => `+${v} ${map[k] || k}`)
            .join(' · ');
    }

    function getDismantleValue(item) {
        if (!item) return 0;
        return (LD.RARITIES[item.rarity] || LD.RARITIES.common).sell;
    }

    return { get, formatStats, getDismantleValue };
})();
