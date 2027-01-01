window.LD = window.LD || {};
LD.Weather = (() => {
    const climates = {
        solar_lab: 'sparks', solar_observatory: 'sparks', clockwork_depths: 'sparks',
        aetheris_landing: 'rain', forgotten_lands: 'rain', overgrown_wilds: 'rain',
        sunken_archives: 'rain', city_last_light: 'rain',
        hq: 'wind', royal_gardens: 'motes',
        ashen_desert: 'ash',
        underground_kingdom: 'motes', crystal_caverns: 'motes',
        frozen_cathedral: 'snow',
        the_abyss: 'embers', heart_of_sun: 'embers'
    };
    function conditions(regionId, time) {
        return { kind: climates[regionId] || 'wind', wind: Math.sin(time * 0.23) * 0.7 + 0.5,
            light: 0.04 + (Math.sin(time * 0.035) + 1) * 0.035,
            intensity: 0.45 + (Math.sin(time * 0.08) + 1) * 0.25 };
    }
    function render(ctx, camera, width, height) {
        const w = LD.World.state, time = w.stormTimer, climate = conditions(w.currentRegionId, time);
        ctx.save(); ctx.fillStyle = `rgba(5, 12, 36, ${climate.light})`;ctx.fillRect(0, 0, width, height);
        const rain = climate.kind === 'rain', snow = climate.kind === 'snow', count = rain ? 70 : (snow ? 48 : 28);
        ctx.globalAlpha = rain ? 0.18 + climate.intensity * 0.15 : (snow ? 0.55 : 0.45);
        ctx.fillStyle = rain ? '#9ec9e5' : snow ? '#e0f2fe' : climate.kind === 'motes' ? '#8ac8f2' : climate.kind === 'embers' ? '#ffc273' : '#d8b6a0';
        for (let i = 0; i < count; i++) {
            const x = ((i * 139 + time * (rain ? 65 : 14) * climate.wind - camera.x * 0.15) % width + width) % width;
            const y = ((i * 97 + time * (rain ? 320 : 22)) % height + height) % height;
            ctx.fillRect(Math.floor(x / 2) * 2, Math.floor(y / 2) * 2, rain ? 2 : i % 3 === 0 ? 4 : 2, rain ? 10 : 2);
        }
        ctx.restore();
    }
    function vegetation(ctx, camera) {
        const reg = LD.World.region, time = LD.World.state.stormTimer;
        if (!reg || !['aetheris_landing', 'forgotten_lands', 'overgrown_wilds', 'royal_gardens', 'hq'].includes(reg.id)) return;
        const wind = conditions(reg.id, time).wind;
        ctx.save();
        for (let x = Math.max(20, Math.floor(camera.x / 70) * 70); x < Math.min(reg.width - 20, camera.x + camera.w + 70); x += 70) {
            const sway = Math.round(Math.sin(time * 2.1 + x) * (2 + wind * 2));
            ctx.fillStyle = '#428872';ctx.fillRect(x, reg.groundY - 9, 3, 9);
            ctx.fillStyle = '#73a87c';ctx.fillRect(x + sway - 3, reg.groundY - 13, 7, 4);
            ctx.fillRect(x - sway + 2, reg.groundY - 8, 6, 3);
            if (x % 210 === 0) {ctx.fillStyle = '#dc7681';ctx.fillRect(x + sway - 1, reg.groundY - 16, 4, 4);}
        }
        ctx.restore();
    }
    return { conditions, render, vegetation };
})();
