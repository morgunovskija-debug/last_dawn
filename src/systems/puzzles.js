window.LD = window.LD || {};

/* Interactive Puzzle Mini-Game Suite (75% Puzzle / Exploration Focus) */
LD.Puzzles = (() => {
    let activeMech = null;
    let freqAnim = null;
    const timers = new Set();

    function schedule(callback, delay) {
        const mechanism = activeMech;
        const timer = setTimeout(() => {
            timers.delete(timer);
            if (activeMech === mechanism && mechanism) callback();
        }, delay);
        timers.add(timer);
        return timer;
    }

    function clearTimers() {
        for (const timer of timers) clearTimeout(timer);
        timers.clear();
    }

    function runeIcon(column, row) {
        const icon = document.createElement('span');
        icon.className = 'puzzle-object-icon';
        icon.setAttribute('aria-hidden', 'true');
        // CSS atlas cells display automatically even when artwork is still loading.
        icon.style.backgroundImage = `url("${LD.Art.assetUrl('runes')}")`;
        icon.style.backgroundPosition = `${column * 100 / 3}% ${row * 100}%`;
        return icon;
    }

    function open(mechanism) {
        LD.UI.openCustomModal(mechanism.puzzleTitle || 'Ancient Mechanism', (body) => {
            activeMech = mechanism;
            LD.Audio.playMusic('puzzle');
            const type = mechanism.puzzleType || 'circuit';
            if (type === 'circuit') renderCircuitPuzzle(body);
            else if (type === 'frequency') renderFrequencyPuzzle(body);
            else if (type === 'sequence') renderSequencePuzzle(body);
            else if (type === 'prism') renderPrismPuzzle(body);
            else if (type === 'balance') renderBalancePuzzle(body);
        }, () => {
            clearTimers();
            if (freqAnim) cancelAnimationFrame(freqAnim);
            freqAnim = null;
            activeMech = null;
            if (LD.World.region) LD.Audio.playMusic(LD.World.region.music || 'explore_forest');
        });
    }

    function solve() {
        const mech = activeMech;
        if (!mech) return;
        if (freqAnim) cancelAnimationFrame(freqAnim);
        freqAnim = null;
        LD.UI.closeModal();
        LD.World.completeMechanismPuzzle(mech);
    }

    // 1. SOLAR CIRCUIT WIRING GRID (4x4 rotatable conduits from (0,0) to (3,3))
    function renderCircuitPuzzle(body) {
        // Each tile has connections [N,E,S,W] as bitmask: 1=N, 2=E, 4=S, 8=W
        const TYPES = {
            straight: 5,  // N-S (rotates to E-W = 10)
            corner:   6,  // E-S
            tee:      7   // N-E-S
        };
        // Guaranteed solvable preset scrambled by random initial rotations
        const base = [
            ['corner', 'straight', 'corner', 'corner'],
            ['tee',    'corner',   'tee',    'straight'],
            ['straight','tee',     'corner', 'tee'],
            ['corner', 'straight', 'straight','corner']
        ];
        // Set solved orientations first, then scramble
        const solvedRot = [
            [1, 1, 2, 0], // (0,0)->E, (0,1) E-W, (0,2) S-W
            [0, 1, 2, 0],
            [0, 0, 1, 0],
            [0, 1, 1, 3]
        ];
        const grid = base.map((row, r) => row.map((kind, c) => ({
            kind,
            rot: (solvedRot[r][c] + 1 + ((r + c) % 3)) % 4,
            lit: false
        })));
        // Ensure source (0,0) and sink (3,3) have clean visual hints
        function maskAt(r, c) {
            const cell = grid[r][c];
            let m = TYPES[cell.kind];
            for (let i = 0; i < cell.rot; i++) {
                m = ((m << 1) & 15) | ((m & 8) ? 1 : 0);
            }
            return m;
        }

        function evaluate() {
            for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) grid[r][c].lit = false;
            const q = [[0, 0]];
            grid[0][0].lit = true;
            const dirs = [[-1, 0, 1, 4], [0, 1, 2, 8], [1, 0, 4, 1], [0, -1, 8, 2]];
            while (q.length) {
                const [r, c] = q.shift();
                const m = maskAt(r, c);
                for (const [dr, dc, bit, opp] of dirs) {
                    const nr = r + dr, nc = c + dc;
                    if (nr < 0 || nr >= 4 || nc < 0 || nc >= 4 || grid[nr][nc].lit) continue;
                    if ((m & bit) && (maskAt(nr, nc) & opp)) {
                        grid[nr][nc].lit = true;
                        q.push([nr, nc]);
                    }
                }
            }
            return grid[3][3].lit && (maskAt(0, 0) & 2 || maskAt(0, 0) & 4);
        }

        body.innerHTML = `
            <div class="puzzle-wrap">
                <p class="small-note">Click conduit tiles to rotate them 90°. Connect the <b style="color:#facc15">☀ Source (Top-Left)</b> to the <b style="color:#38bdf8">◈ Core (Bottom-Right)</b>.</p>
                <div id="circuitGrid" class="circuit-grid"></div>
                <div id="circuitStatus" class="puzzle-status">Power Flow: Disconnected</div>
            </div>`;
        const container = body.querySelector('#circuitGrid');

        function drawTile(r, c) {
            const cv = document.createElement('canvas');
            cv.width = 76; cv.height = 76;
            cv.className = 'puzzle-tile';
            const ctx = cv.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            const m = maskAt(r, c);
            const lit = grid[r][c].lit;

            ctx.fillStyle = lit ? '#163042' : '#151929';
            ctx.fillRect(0, 0, 76, 76);
            ctx.strokeStyle = lit ? '#38bdf8' : '#334155';
            ctx.lineWidth = 3;
            ctx.strokeRect(2, 2, 72, 72);

            ctx.fillStyle = lit ? '#facc15' : '#64748b';
            ctx.fillRect(30, 30, 16, 16);
            if (m & 1) ctx.fillRect(32, 0, 12, 34);
            if (m & 2) ctx.fillRect(42, 32, 34, 12);
            if (m & 4) ctx.fillRect(32, 42, 12, 34);
            if (m & 8) ctx.fillRect(0, 32, 34, 12);

            if (r === 0 && c === 0) {
                ctx.fillStyle = '#facc15';
                ctx.font = 'bold 14px monospace';
                ctx.fillText('☀', 8, 20);
            }
            if (r === 3 && c === 3) {
                ctx.fillStyle = lit ? '#4ade80' : '#38bdf8';
                ctx.font = 'bold 14px monospace';
                ctx.fillText('◈', 54, 66);
            }

            cv.onclick = () => {
                grid[r][c].rot = (grid[r][c].rot + 1) % 4;
                LD.Audio.playSFX('ui');
                redraw();
            };
            return cv;
        }

        function redraw() {
            const ok = evaluate();
            container.innerHTML = '';
            for (let r = 0; r < 4; r++) {
                for (let c = 0; c < 4; c++) container.appendChild(drawTile(r, c));
            }
            const status = body.querySelector('#circuitStatus');
            if (ok) {
                status.textContent = 'CIRCUIT COMPLETE! Power Restored!';
                status.style.color = '#4ade80';
                schedule(solve, 550);
            } else {
                status.textContent = 'Power Flow: Routing...';
            }
        }
        redraw();
    }

    // 2. HARMONIC WAVEFORM CALIBRATION
    function renderFrequencyPuzzle(body) {
        const target = { amp: 28 + Math.floor(Math.random() * 14), freq: 3 + Math.floor(Math.random() * 3), shift: Math.floor(Math.random() * 6) };
        let cur = { amp: 16, freq: 1, shift: 0 };

        body.innerHTML = `
            <div class="puzzle-wrap">
                <p class="small-note">Align the <b style="color:#38bdf8">Cyan Wave</b> with the <b style="color:#facc15">Gold Target Wave</b> to lock resonance (≥ 94%).</p>
                <canvas id="waveCv" width="520" height="190" class="puzzle-canvas"></canvas>
                <div class="wave-controls">
                    <label>Amplitude <input id="wAmp" type="range" min="10" max="50" value="${cur.amp}"></label>
                    <label>Frequency <input id="wFreq" type="range" min="1" max="7" step="0.5" value="${cur.freq}"></label>
                    <label>Phase Shift <input id="wShift" type="range" min="0" max="6" step="0.5" value="${cur.shift}"></label>
                </div>
                <div id="waveMatch" class="puzzle-status">Resonance: 0%</div>
            </div>`;

        const cv = body.querySelector('#waveCv');
        const ctx = cv.getContext('2d');
        const matchEl = body.querySelector('#waveMatch');
        let solved = false;

        function computeMatch() {
            let err = 0;
            for (let x = 0; x < 520; x += 10) {
                const ty = Math.sin((x / 80) * target.freq + target.shift) * target.amp;
                const cy = Math.sin((x / 80) * cur.freq + cur.shift) * cur.amp;
                err += Math.abs(ty - cy);
            }
            const pct = Math.max(0, Math.min(100, Math.round(100 - (err / (52 * 45)) * 100)));
            return pct;
        }

        function tick(ts) {
            ctx.fillStyle = '#0c1120';
            ctx.fillRect(0, 0, 520, 190);
            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.beginPath(); ctx.moveTo(0, 95); ctx.lineTo(520, 95); ctx.stroke();

            // Target wave (gold)
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let x = 0; x <= 520; x += 4) {
                const y = 95 + Math.sin((x / 80) * target.freq + target.shift + ts * 0.001) * target.amp;
                if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();

            // Player wave (cyan)
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let x = 0; x <= 520; x += 4) {
                const y = 95 + Math.sin((x / 80) * cur.freq + cur.shift + ts * 0.001) * cur.amp;
                if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();

            const pct = computeMatch();
            matchEl.textContent = `Resonance Match: ${pct}%`;
            if (pct >= 94 && !solved) {
                solved = true;
                matchEl.textContent = 'RESONANCE LOCKED (100%)!';
                matchEl.style.color = '#4ade80';
                LD.Audio.playSFX('solar');
                schedule(solve, 550);
                return;
            }
            freqAnim = requestAnimationFrame(tick);
        }

        body.querySelector('#wAmp').oninput = (e) => { cur.amp = Number(e.target.value); };
        body.querySelector('#wFreq').oninput = (e) => { cur.freq = Number(e.target.value); };
        body.querySelector('#wShift').oninput = (e) => { cur.shift = Number(e.target.value); };
        freqAnim = requestAnimationFrame(tick);
    }

    // 3. ANCIENT RUNE MEMORY SEQUENCE
    function renderSequencePuzzle(body) {
        const runes = [
            { id: 0, label: '☀ SOLAR',  color: '#facc15' },
            { id: 1, label: '◈ PRISM',  color: '#38bdf8' },
            { id: 2, label: '✦ LEAF',   color: '#4ade80' },
            { id: 3, label: '☾ SHADOW', color: '#c084fc' }
        ];
        const seq = Array.from({ length: 4 }, () => Math.floor(Math.random() * 4));
        let inputIdx = 0;
        let locked = true;

        body.innerHTML = `
            <div class="puzzle-wrap">
                <p class="small-note">Watch the ancient rune pattern flash, then repeat the 4-rune ignition code.</p>
                <div id="seqBtns" class="seq-grid"></div>
                <div style="display:flex;gap:10px;justify-content:center;align-items:center;margin-top:10px;">
                    <button id="btnReplaySeq" class="btn btn-small">Replay Pattern</button>
                    <span id="seqStatus" class="puzzle-status">Watching pattern...</span>
                </div>
            </div>`;
        const grid = body.querySelector('#seqBtns');
        const status = body.querySelector('#seqStatus');

        const btns = runes.map((r) => {
            const b = document.createElement('button');
            b.className = 'seq-btn';
            b.style.borderColor = r.color;
            b.style.color = r.color;
            b.textContent = r.label;
            b.prepend(runeIcon(r.id, 1));
            b.onclick = () => {
                if (locked) return;
                flash(r.id);
                if (r.id === seq[inputIdx]) {
                    inputIdx++;
                    status.textContent = `Matched ${inputIdx} / ${seq.length}`;
                    if (inputIdx >= seq.length) {
                        locked = true;
                        status.textContent = 'CODE ACCEPTED!';
                        status.style.color = '#4ade80';
                        schedule(solve, 500);
                    }
                } else {
                    inputIdx = 0;
                    status.textContent = 'Mismatch! Replaying pattern...';
                    status.style.color = '#fb7185';
                    schedule(playPattern, 650);
                }
            };
            grid.appendChild(b);
            return b;
        });

        function flash(idx) {
            const b = btns[idx];
            if (!b) return;
            b.classList.add('lit');
            LD.Audio.playSFX(idx % 2 === 0 ? 'solar' : 'loot');
            schedule(() => b.classList.remove('lit'), 320);
        }

        function playPattern() {
            clearTimers();
            locked = true;
            inputIdx = 0;
            status.style.color = '#facc15';
            status.textContent = 'Watch closely...';
            seq.forEach((id, step) => {
                schedule(() => {
                    flash(id);
                    if (step === seq.length - 1) {
                        schedule(() => {
                            locked = false;
                            status.textContent = 'Your turn! Enter the 4-rune code.';
                        }, 360);
                    }
                }, 480 * (step + 1));
            });
        }

        body.querySelector('#btnReplaySeq').onclick = playPattern;
        playPattern();
    }

    // 4. MIRROR PRISM LASER REFLECTION PUZZLE (5x4 grid)
    function renderPrismPuzzle(body) {
        // Laser enters row 0 col 0 moving RIGHT (dir: E). Target crystal at row 3 col 4.
        // Mirrors: 0 = empty, 1 = '/', 2 = '\', 3 = fixed rock wall
        const grid = [
            [0, 1, 0, 0, 0],
            [0, 0, 3, 0, 0],
            [0, 2, 0, 1, 0],
            [0, 0, 0, 0, 0]
        ];
        // Pre-place adjustable mirrors at (0,2), (2,2), (2,4) etc so multiple clean routes exist
        grid[0][1] = 2; // '\' -> deflects E to S (to row 2 col 1)
        grid[2][1] = 1; // '/' -> wrong initially, click to toggle to '\' (2) -> deflects S to E!
        grid[2][3] = 2; // '\' -> deflects E to S (row 3 col 3) -> click (3,3) to '\' to hit (3,4)!
        grid[3][3] = 1; // '/' initially -> toggle to '\' (2) -> wait: S hitting '/' goes W, S hitting '\' goes E!
        const editable = new Set(['0,1', '2,1', '2,3', '3,3', '0,3']);

        body.innerHTML = `
            <div class="puzzle-wrap">
                <p class="small-note">Click <b style="color:#38bdf8">Mirror Nodes</b> to flip <code>/</code> and <code>\\</code>. Guide the golden laser from ☀ (Top-Left) into ◈ (Bottom-Right)!</p>
                <canvas id="prismCv" width="450" height="320" class="puzzle-canvas" style="cursor:pointer"></canvas>
                <div id="prismStatus" class="puzzle-status">Aligning Mirrors...</div>
            </div>`;
        const cv = body.querySelector('#prismCv');
        const ctx = cv.getContext('2d');
        const status = body.querySelector('#prismStatus');
        const cw = 90, ch = 80;

        function traceBeam() {
            const pts = [{ x: 0, y: 0.5 }];
            let r = 0, c = 0, dr = 0, dc = 1; // Moving East
            for (let step = 0; step < 24; step++) {
                pts.push({ x: c + 0.5, y: r + 0.5 });
                if (r === 3 && c === 4) return { hit: true, pts };
                const cell = grid[r][c];
                if (cell === 1) { // '/' : (0,1)->(-1,0), (1,0)->(0,-1), (0,-1)->(1,0), (-1,0)->(0,1)
                    const ndr = -dc, ndc = -dr;
                    dr = ndr; dc = ndc;
                } else if (cell === 2) { // '\' : (0,1)->(1,0), (1,0)->(0,1), (0,-1)->(-1,0), (-1,0)->(0,-1)
                    const ndr = dc, ndc = dr;
                    dr = ndr; dc = ndc;
                }
                r += dr; c += dc;
                if (r < 0 || r >= 4 || c < 0 || c >= 5 || grid[r][c] === 3) {
                    pts.push({ x: c + 0.5 - dc * 0.4, y: r + 0.5 - dr * 0.4 });
                    break;
                }
            }
            return { hit: false, pts };
        }

        function draw() {
            ctx.fillStyle = '#0d1322';
            ctx.fillRect(0, 0, 450, 320);
            for (let r = 0; r < 4; r++) {
                for (let c = 0; c < 5; c++) {
                    const x = c * cw, y = r * ch;
                    ctx.strokeStyle = editable.has(`${r},${c}`) ? '#38bdf8' : '#1e293b';
                    ctx.lineWidth = editable.has(`${r},${c}`) ? 2 : 1;
                    ctx.strokeRect(x + 2, y + 2, cw - 4, ch - 4);
                    const cell = grid[r][c];
                    if (cell === 3) {
                        ctx.fillStyle = '#334155';
                        ctx.fillRect(x + 12, y + 12, cw - 24, ch - 24);
                    } else if (cell === 1) {
                        ctx.strokeStyle = '#a5f3fc'; ctx.lineWidth = 4;
                        ctx.beginPath(); ctx.moveTo(x + 22, y + ch - 18); ctx.lineTo(x + cw - 22, y + 18); ctx.stroke();
                    } else if (cell === 2) {
                        ctx.strokeStyle = '#a5f3fc'; ctx.lineWidth = 4;
                        ctx.beginPath(); ctx.moveTo(x + 22, y + 18); ctx.lineTo(x + cw - 22, y + ch - 18); ctx.stroke();
                    }
                }
            }
            // Source & Target
            ctx.fillStyle = '#facc15'; ctx.font = 'bold 20px monospace'; ctx.fillText('☀', 14, 46);
            const res = traceBeam();
            ctx.fillStyle = res.hit ? '#4ade80' : '#38bdf8';
            ctx.fillText('◈', 4 * cw + 34, 3 * ch + 46);

            ctx.strokeStyle = res.hit ? '#4ade80' : '#facc15';
            ctx.lineWidth = 4;
            ctx.beginPath();
            res.pts.forEach((pt, idx) => {
                if (idx === 0) ctx.moveTo(pt.x * cw, pt.y * ch);
                else ctx.lineTo(pt.x * cw, pt.y * ch);
            });
            ctx.stroke();

            if (res.hit) {
                status.textContent = 'BEAM ALIGNED!';
                status.style.color = '#4ade80';
                schedule(solve, 550);
            }
        }

        cv.onclick = (e) => {
            const rect = cv.getBoundingClientRect();
            const c = Math.floor(((e.clientX - rect.left) / rect.width) * 5);
            const r = Math.floor(((e.clientY - rect.top) / rect.height) * 4);
            if (!editable.has(`${r},${c}`)) return;
            grid[r][c] = grid[r][c] === 1 ? 2 : 1;
            LD.Audio.playSFX('ui');
            draw();
        };
        draw();
    }

    // 5. ANCIENT RUNE BALANCE PUZZLE
    function renderBalancePuzzle(body) {
        // Both columns total 5; the top row totals 4.
        let slots = [1, 3, 2, 4]; // player swaps any two slots!
        let selected = null;
        let solved = false;

        body.innerHTML = `
            <div class="puzzle-wrap">
                <p class="small-note">Click two crystal runes to swap them. Balance both Scales so <b>Left Pair = 5</b>, <b>Right Pair = 5</b>, and <b>Top Row = 4</b>.</p>
                <div id="balGrid" class="bal-grid"></div>
                <div id="balStatus" class="puzzle-status">Swap runes to balance...</div>
            </div>`;
        const grid = body.querySelector('#balGrid');
        const status = body.querySelector('#balStatus');
        status.setAttribute('aria-live', 'polite');

        function draw() {
            grid.innerHTML = '';
            const labels = ['Left Top', 'Right Top', 'Left Base', 'Right Base'];
            slots.forEach((val, idx) => {
                const btn = document.createElement('button');
                btn.className = `bal-btn ${selected === idx ? 'selected' : ''}`;
                btn.setAttribute('aria-label', `${labels[idx]}, crystal weight ${val}`);
                btn.setAttribute('aria-pressed', String(selected === idx));
                btn.style.setProperty('--rune-color', ['#ffcb64', '#6cdeef', '#86de8b', '#c995ff'][val - 1]);
                btn.innerHTML = `<span class="small-note">${labels[idx]}</span><strong class="rune-weight">${val}</strong>`;
                btn.insertBefore(runeIcon(val - 1, 0), btn.lastElementChild);
                btn.onclick = () => {
                    if (solved) return;
                    LD.Audio.playSFX('ui');
                    if (selected === null) {
                        selected = idx;
                    } else {
                        const tmp = slots[selected];
                        slots[selected] = slots[idx];
                        slots[idx] = tmp;
                        selected = null;
                    }
                    draw();
                    grid.children[idx]?.focus({ preventScroll: true });
                };
                grid.appendChild(btn);
            });
            const leftSum = slots[0] + slots[2];
            const rightSum = slots[1] + slots[3];
            const topSum = slots[0] + slots[1];
            status.textContent = `Left Pair: ${leftSum}/5 · Right Pair: ${rightSum}/5 · Top Row: ${topSum}/4`;
            if (leftSum === 5 && rightSum === 5 && topSum === 4) {
                solved = true;
                for (const button of grid.children) button.disabled = true;
                status.textContent = 'RUNE SCALE HARMONIZED!';
                status.style.color = '#4ade80';
                schedule(solve, 550);
            }
        }
        draw();
    }

    return { open };
})();
