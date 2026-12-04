window.LD = window.LD || {};

/* Procedural Web Audio API sound effects & adaptive region/combat/boss music */
LD.Audio = (() => {
    let ctx = null;
    let musicGain = null;
    let sfxGain = null;
    let musicVol = 0.35;
    let sfxVol = 0.55;
    let muted = false;
    let currentTrack = null;
    let musicTimer = null;
    let stepIndex = 0;

    function ensureContext() {
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            ctx = new AudioCtx();
            musicGain = ctx.createGain();
            sfxGain = ctx.createGain();
            musicGain.connect(ctx.destination);
            sfxGain.connect(ctx.destination);
            applyVolumes();
        }
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        return ctx;
    }

    function applyVolumes() {
        if (!musicGain || !sfxGain) return;
        musicGain.gain.value = muted ? 0 : musicVol;
        sfxGain.gain.value = muted ? 0 : sfxVol;
    }

    function setVolumes(m, s, isMuted) {
        if (typeof m === 'number') musicVol = Math.max(0, Math.min(1, m));
        if (typeof s === 'number') sfxVol = Math.max(0, Math.min(1, s));
        if (typeof isMuted === 'boolean') muted = isMuted;
        applyVolumes();
    }

    function getSettings() {
        return { musicVol, sfxVol, muted };
    }

    function tone(freq, dur, type = 'triangle', vol = 0.25, dest = 'sfx', slideTo = null) {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);

        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(vol, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);

        osc.connect(g);
        g.connect(dest === 'music' ? musicGain : sfxGain);
        osc.start(now);
        osc.stop(now + dur + 0.02);
    }

    function playSFX(name) {
        if (muted) return;
        switch (name) {
            case 'swing':   tone(260, 0.11, 'sawtooth', 0.18, 'sfx', 110); break;
            case 'heavy':   tone(160, 0.22, 'sawtooth', 0.25, 'sfx', 55); break;
            case 'bow':     tone(520, 0.12, 'triangle', 0.16, 'sfx', 240); break;
            case 'hit':     tone(140, 0.12, 'square',   0.22, 'sfx', 60); break;
            case 'crit':    tone(520, 0.18, 'square',   0.26, 'sfx', 880); break;
            case 'hurt':    tone(110, 0.18, 'sawtooth', 0.28, 'sfx', 48); break;
            case 'jump':    tone(220, 0.12, 'sine',     0.15, 'sfx', 410); break;
            case 'dodge':   tone(340, 0.10, 'triangle', 0.14, 'sfx', 170); break;
            case 'parry':   tone(760, 0.22, 'sine',     0.28, 'sfx', 1120); break;
            case 'solar':   tone(330, 0.34, 'sine',     0.26, 'sfx', 660); break;
            case 'loot':    tone(587, 0.14, 'triangle', 0.18, 'sfx', 880); break;
            case 'levelup':
                tone(440, 0.16, 'triangle', 0.22);
                setTimeout(() => tone(554, 0.16, 'triangle', 0.22), 110);
                setTimeout(() => tone(659, 0.28, 'triangle', 0.25), 220);
                break;
            case 'ui':      tone(480, 0.06, 'sine',     0.10); break;
        }
    }

    const TRACKS = {
        menu:           { tempo: 520, notes: [220, 261.6, 329.6, 293.7, 220, 261.6, 392, 329.6], wave: 'sine' },
        hq:             { tempo: 480, notes: [261.6, 329.6, 392, 493.9, 392, 329.6, 293.7, 349.2], wave: 'triangle' },
        explore_forest: { tempo: 440, notes: [196, 246.9, 293.7, 329.6, 293.7, 246.9, 220, 196], wave: 'triangle' },
        explore_desert: { tempo: 410, notes: [220, 233.1, 293.7, 349.2, 329.6, 293.7, 233.1, 220], wave: 'sine' },
        explore_caves:  { tempo: 500, notes: [164.8, 196, 246.9, 233.1, 196, 174.6, 164.8, 146.8], wave: 'sine' },
        explore_city:   { tempo: 380, notes: [196, 220, 261.6, 246.9, 196, 174.6, 196, 220], wave: 'triangle' },
        boss:           { tempo: 240, notes: [146.8, 146.8, 220, 174.6, 164.8, 146.8, 233.1, 220], wave: 'sawtooth' }
    };

    function playMusic(trackName) {
        if (currentTrack === trackName) return;
        currentTrack = trackName;
        if (musicTimer) {
            clearInterval(musicTimer);
            musicTimer = null;
        }
        const track = TRACKS[trackName] || TRACKS.explore_forest;
        stepIndex = 0;
        musicTimer = setInterval(() => {
            if (muted || !ctx || ctx.state !== 'running') return;
            const n = track.notes[stepIndex % track.notes.length];
            tone(n, track.tempo / 1000 * 0.9, track.wave, trackName === 'boss' ? 0.08 : 0.09, 'music');
            if (stepIndex % 4 === 0) {
                tone(n * 0.5, track.tempo / 1000 * 1.4, 'sine', 0.08, 'music');
            }
            stepIndex++;
        }, track.tempo);
    }

    function stopMusic() {
        currentTrack = null;
        if (musicTimer) clearInterval(musicTimer);
        musicTimer = null;
    }

    return { ensureContext, playSFX, playMusic, stopMusic, setVolumes, getSettings };
})();
