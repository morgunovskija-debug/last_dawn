window.LD = window.LD || {};

/* Lore Cutscenes, Lab 7-Day Reveal, and Eyelids-Closing Sleep Transition */
LD.Cutscene = (() => {
    function getOverlay() {
        let el = document.getElementById('cutsceneOverlay');
        if (!el) {
            el = document.createElement('div');
            el.id = 'cutsceneOverlay';
            el.className = 'cutscene-overlay hidden';
            el.innerHTML = `
                <div class="eyelid eyelid-top"></div>
                <div class="eyelid eyelid-bot"></div>
                <div class="cutscene-card">
                    <canvas id="cutsceneArt" width="240" height="120" class="cutscene-canvas"></canvas>
                    <p id="cutsceneText" class="cutscene-text"></p>
                    <div class="cutscene-actions">
                        <button id="btnCutsceneNext" class="btn btn-solar">Continue →</button>
                    </div>
                </div>`;
            document.getElementById('gameRoot').appendChild(el);
        }
        return el;
    }

    function drawSlideArt(kind) {
        const cv = document.getElementById('cutsceneArt');
        if (!cv) return;
        const ctx = cv.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        if (kind === 'lab' && LD.Art.images.bg_lab) {
            ctx.drawImage(LD.Art.images.bg_lab, 0, 40, 1280, 640, 0, 0, cv.width, cv.height);
            return;
        }
        ctx.fillStyle = '#090d1a';
        ctx.fillRect(0, 0, 240, 120);

        // Pixel stars
        ctx.fillStyle = '#e2e8f0';
        for (let i = 0; i < 24; i++) {
            ctx.fillRect((i * 37) % 236, (i * 23) % 80, 2, 2);
        }

        if (kind === 'sun_lore' || kind === 'sun_explode') {
            ctx.fillStyle = kind === 'sun_explode' ? '#ef4444' : '#f59e0b';
            ctx.fillRect(92, 20, 56, 56);
            ctx.fillStyle = kind === 'sun_explode' ? '#fca5a5' : '#fef08a';
            ctx.fillRect(102, 30, 36, 36);
            if (kind === 'sun_explode') {
                ctx.fillStyle = '#fb7185';
                ctx.fillRect(76, 44, 16, 8);
                ctx.fillRect(148, 44, 16, 8);
                ctx.fillRect(116, 4, 8, 16);
                ctx.fillRect(116, 76, 8, 16);
            }
        } else if (kind === 'lab') {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(30, 28, 180, 72);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(48, 42, 44, 28);
            ctx.fillRect(148, 42, 44, 28);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(108, 44, 24, 34);
        } else {
            // New alien planet horizon
            ctx.fillStyle = '#134e4a';
            ctx.fillRect(0, 84, 240, 36);
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(0, 80, 240, 6);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(36, 58, 12, 22);
            ctx.fillRect(184, 54, 16, 26);
            ctx.fillStyle = '#fb7185';
            ctx.fillRect(104, 16, 32, 32);
        }
    }

    function playSlides(slides, onDone, sleepEffect = false) {
        const el = getOverlay();
        el.classList.remove('hidden', 'eyes-closing');
        LD.Engine.setMode('dialogue');
        LD.Audio.playMusic('cutscene');

        let idx = 0;
        const textEl = document.getElementById('cutsceneText');
        const nextBtn = document.getElementById('btnCutsceneNext');
        nextBtn.disabled = false;

        function show() {
            const s = slides[idx];
            drawSlideArt(s.art);
            textEl.textContent = s.text;
            nextBtn.textContent = idx === slides.length - 1 ? (sleepEffect ? 'Close Eyes...' : 'Begin →') : 'Continue →';
        }

        nextBtn.onclick = () => {
            LD.Audio.playSFX('ui');
            idx++;
            if (idx < slides.length) {
                show();
            } else if (sleepEffect) {
                nextBtn.disabled = true;
                el.classList.add('eyes-closing');
                LD.Audio.playSFX('solar');
                setTimeout(() => {
                    el.classList.add('hidden');
                    el.classList.remove('eyes-closing');
                    LD.Engine.setMode('playing');
                    if (onDone) onDone();
                }, 1500);
            } else {
                el.classList.add('hidden');
                LD.Engine.setMode('playing');
                if (onDone) onDone();
            }
        };
        show();
    }

    function playOpeningLore(onDone) {
        playSlides([
            {
                art: 'sun_lore',
                text: 'LORE REVEAL: For ten thousand years, the Sun sustained life across the system. Yet ancient records whisper it was never a natural star—it was forged by the First Architects.'
            },
            {
                art: 'lab',
                text: 'Now its outer shell cracks with crimson light. You awaken inside Sector-09: an Abandoned Solar Laboratory, holding the Solar Resonator.'
            },
            {
                art: 'lab',
                text: 'Repair the 3 failing lab systems on the platforms ahead, then inspect the Main Observatory Terminal to uncover what is happening to the Sun.'
            }
        ], onDone, false);
    }

    function playLabCollapseAndSleep(onDone) {
        playSlides([
            {
                art: 'sun_explode',
                text: 'OBSERVATORY ALERT: Solar Core containment is failing. Telemetry confirms the Sun will EXPLODE IN EXACTLY 7 DAYS!'
            },
            {
                art: 'lab',
                text: 'Emergency Escape Pod engaged! Warm mist fills the chamber... Your eyelids grow heavy and slowly close...'
            },
            {
                art: 'planet',
                text: 'You drift across starlight... and wake up on another planet—Planet Aetheris—with 6 Days remaining!'
            }
        ], onDone, true);
    }

    return { playOpeningLore, playLabCollapseAndSleep };
})();
