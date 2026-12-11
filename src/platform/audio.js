window.LD = window.LD || {};

/* Multi-layered Web Audio API soundtrack (bass + chord + Undertale-inspired pixel melody) & SFX */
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
        if (!c || !freq) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);

        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(vol, now + 0.014);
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
            case 'mercy':
                tone(523.25, 0.14, 'sine', 0.20);
                setTimeout(() => tone(659.25, 0.16, 'sine', 0.20), 90);
                setTimeout(() => tone(783.99, 0.24, 'triangle', 0.22), 180);
                break;
            case 'levelup':
                tone(440, 0.16, 'triangle', 0.22);
                setTimeout(() => tone(554, 0.16, 'triangle', 0.22), 110);
                setTimeout(() => tone(659, 0.28, 'triangle', 0.25), 220);
                break;
            case 'ui':      tone(480, 0.06, 'sine',     0.10); break;
        }
    }

    const TRACKS = {
        menu:           { tempo: 420, wave: 'sine',     lead: [261.6, 329.6, 392.0, 523.2, 493.9, 392.0, 329.6, 293.7], bass: [130.8, 130.8, 164.8, 146.8] },
        cutscene:       { tempo: 460, wave: 'sine',     lead: [392.0, 440.0, 493.9, 587.3, 523.2, 493.9, 440.0, 392.0], bass: [196.0, 174.6, 164.8, 146.8] },
        solar_lab:      { tempo: 380, wave: 'triangle', lead: [220.0, 0, 261.6, 329.6, 293.7, 0, 261.6, 246.9],          bass: [110.0, 110.0, 130.8, 98.0] },
        puzzle:         { tempo: 340, wave: 'sine',     lead: [329.6, 392.0, 440.0, 392.0, 329.6, 293.7, 329.6, 440.0], bass: [164.8, 146.8, 130.8, 146.8] },
        hq:             { tempo: 430, wave: 'triangle', lead: [261.6, 329.6, 392.0, 493.9, 440.0, 392.0, 349.2, 329.6], bass: [130.8, 164.8, 174.6, 196.0] },
        explore_forest: { tempo: 300, wave: 'triangle', lead: [261.6, 329.6, 392.0, 523.2, 440.0, 392.0, 329.6, 293.7], bass: [130.8, 146.8, 164.8, 196.0] },
        explore_desert: { tempo: 320, wave: 'triangle', lead: [220.0, 233.1, 293.7, 349.2, 329.6, 293.7, 233.1, 220.0], bass: [110.0, 116.5, 146.8, 130.8] },
        explore_caves:  { tempo: 390, wave: 'sine',     lead: [329.6, 392.0, 493.9, 440.0, 392.0, 329.6, 293.7, 246.9], bass: [164.8, 130.8, 146.8, 123.5] },
        explore_city:   { tempo: 280, wave: 'square',   lead: [246.9, 293.7, 329.6, 392.0, 329.6, 293.7, 246.9, 220.0], bass: [123.5, 146.8, 164.8, 110.0] },
        boss:           { tempo: 185, wave: 'square',   lead: [293.7, 293.7, 440.0, 415.3, 392.0, 349.2, 293.7, 349.2], bass: [146.8, 146.8, 174.6, 130.8] }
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
            const n = track.lead[stepIndex % track.lead.length];
            const b = track.bass[Math.floor(stepIndex / 2) % track.bass.length];
            const dur = track.tempo / 1000 * 0.92;
            if (n) tone(n, dur, track.wave, trackName === 'boss' ? 0.065 : 0.085, 'music');
            if (stepIndex % 2 === 0 && b) {
                tone(b, dur * 1.6, 'triangle', 0.075, 'music');
            }
            if (stepIndex % 4 === 0 && n) {
                tone(n * 1.5, dur * 0.8, 'sine', 0.04, 'music');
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
