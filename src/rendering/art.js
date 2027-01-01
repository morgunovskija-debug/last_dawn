window.LD = window.LD || {};

LD.Art = (() => {
    const base = new URL('../../assets/art/', document.currentScript.src);
    const images = {};
    const frames = new Map();
    const files = {
        hero: 'pixel-hero.png', status: 'pixel-hero-status.png', actors: 'pixel-enemies.png',
        bosses: 'pixel-bosses.png', props: 'pixel-props.png', npcs: 'pixel-npcs.png',
        hud: 'pixel-hud-icons.png', runes: 'pixel-puzzle-runes.png',
        bg_lab: 'pixel-bg-lab.png', bg_wilds: 'pixel-bg-wilds.png',
        bg_desert: 'pixel-bg-desert.png', bg_cavern: 'pixel-bg-cavern.png',
        bg_city: 'pixel-bg-city.png', bg_core: 'pixel-bg-core.png'
    };
    const ready = Promise.all(Object.entries(files).map(([id, file]) => new Promise(resolve => {
        const image = new Image();
        image.onload = () => { images[id] = image; resolve(true); };
        image.onerror = () => { console.warn(`Artwork unavailable: ${file}`); resolve(false); };
        image.src = new URL(file, base).href;
    })));

    function frame(id, columns, rows, column, row, width, height) {
        if (!images[id]) return null;
        column = ((Math.floor(column) % columns) + columns) % columns;
        row = Math.max(0, Math.min(rows - 1, Math.floor(row)));
        const key = [id, columns, rows, column, row, width, height].join(':');
        if (!frames.has(key)) {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            const image = images[id];
            const w = image.naturalWidth / columns;
            const h = image.naturalHeight / rows;
            const baseline = LD.ATLAS_BASELINES?.[id]?.[row]?.[column] ?? 1;
            const offsetY = height - Math.round(baseline * height);
            ctx.drawImage(image, column * w, row * h, w, h, 0, offsetY, width, height);
            frames.set(key, canvas);
        }
        return frames.get(key);
    }

    function drawProp(ctx, type, x, baseline, width, height, time = 0) {
        const index = { closed: 0, open: 1, pillar: 2, shrine: 3, lore: 4, terminal: 5, portal: 6, crafting_bench: 7 }[type];
        if (index === undefined) return false;
        const sprite = frame('props', 4, 8, Math.floor(time * 6 + x * 0.013) % 4, index, width, height);
        if (!sprite) return false;
        ctx.drawImage(sprite, Math.round(x - width / 2), Math.round(baseline - height), width, height);
        return true;
    }

    function backgroundId(regionId) {
        return {
            solar_lab: 'bg_lab',
            solar_observatory: 'bg_lab',
            aetheris_landing: 'bg_wilds',
            forgotten_lands: 'bg_wilds',
            overgrown_wilds: 'bg_wilds',
            royal_gardens: 'bg_wilds',
            hq: 'bg_city',
            city_last_light: 'bg_city',
            ashen_desert: 'bg_desert',
            clockwork_depths: 'bg_desert',
            underground_kingdom: 'bg_cavern',
            crystal_caverns: 'bg_cavern',
            sunken_archives: 'bg_cavern',
            frozen_cathedral: 'bg_cavern',
            the_abyss: 'bg_core',
            heart_of_sun: 'bg_core'
        }[regionId] || 'bg_wilds';
    }

    function backgroundUrl(regionId) {
        return new URL(files[backgroundId(regionId)], base).href;
    }

    function assetUrl(id) {
        return files[id] ? new URL(files[id], base).href : null;
    }

    return { images, ready, frame, drawProp, backgroundId, backgroundUrl, assetUrl };
})();
