window.LD = window.LD || {};

LD.Art = (() => {
    const base = new URL('../../assets/art/', document.currentScript.src);
    const images = {};
    const frames = new Map();
    const files = {
        landscape: 'asterion-dusk.png', hero: 'wanderer-sheet.png',
        actors: 'creatures-atlas.png', props: 'relics-atlas.png', npcs: 'travelers-atlas.png',
        desert: 'ashen-desert.png', cavern: 'underground-kingdom.png', core: 'solar-forge.png',
        hud: 'hud-icons.png'
    };
    const ready = Promise.all(Object.entries(files).map(([id, file]) => new Promise(resolve => {
        const image = new Image();
        image.onload = () => { images[id] = image; resolve(true); };
        image.onerror = () => { console.warn(`Artwork unavailable: ${file}`); resolve(false); };
        image.src = new URL(file, base).href;
    })));

    function frame(id, columns, rows, column, row, width, height) {
        if (!images[id]) return null;
        const key = [id, column, row, width, height].join(':');
        if (!frames.has(key)) {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            const image = images[id];
            const w = image.naturalWidth / columns;
            const h = image.naturalHeight / rows;
            ctx.drawImage(image, column * w, row * h, w, h, 0, 0, width, height);
            frames.set(key, canvas);
        }
        return frames.get(key);
    }

    function drawProp(ctx, type, x, baseline, width, height) {
        const index = { closed: 0, open: 1, pillar: 2, shrine: 3, lore: 4, terminal: 5 }[type];
        const sprite = frame('props', 3, 2, index % 3, Math.floor(index / 3), width, height);
        if (!sprite) return false;
        ctx.drawImage(sprite, Math.round(x - width / 2), Math.round(baseline - height), width, height);
        return true;
    }

    return { images, ready, frame, drawProp };
})();
