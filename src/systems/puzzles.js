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

    function puzzleRng(salt = '') {
        let seed = 2166136261;
        for (const char of String(activeMech?.id || '') + salt) {
            seed ^= char.charCodeAt(0);
            seed = Math.imul(seed, 16777619);
        }
        return () => {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            return seed / 4294967296;
        };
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
            end:      1,  // Single open conduit
            straight: 5,  // N-S (rotates to E-W = 10)
            corner:   6,  // E-S
            tee:      7   // N-E-S
        };
        // The intended route zig-zags through relay tiles (1,1) and (2,2).
        const base = [
            ['end',    'corner', 'straight', 'tee'],
            ['straight','corner', 'corner',  'straight'],
            ['tee',    'straight','corner',  'corner'],
            ['corner', 'straight','tee',     'end']
        ];
        // These orientations connect Source -> both relays -> Core.
        const solvedRot = [
            [1, 1, 0, 0],
            [0, 3, 1, 0],
            [0, 0, 3, 1],
            [0, 0, 0, 0]
        ];
        const rng = puzzleRng('circuit');
        const grid = base.map((row, r) => row.map((kind, c) => {
            const scramble = r === 0 && c === 0 ? 2 + Math.floor(rng() * 2) : 1 + Math.floor(rng() * 3);
            return {
                kind,
                correctRot: solvedRot[r][c],
                rot: (solvedRot[r][c] + scramble) % 4,
                relay: (r === 1 && c === 1) || (r === 2 && c === 2),
                lit: false
            };
        }));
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
            return grid[1][1].lit && grid[2][2].lit && grid[3][3].lit;
        }

        body.innerHTML = `
            <div class="puzzle-wrap">
                <p class="small-note">Click conduit tiles to rotate them 90°. Connect the <b style="color:#facc15">☀ Source (Top-Left)</b> to the <b style="color:#38bdf8">◈ Core (Bottom-Right)</b>.</p>
                <p class="small-note">Your power route must also pass through both purple relay tiles.</p>
                <div id="circuitGrid" class="circuit-grid"></div>
                <div class="puzzle-tools">
                    <button id="circuitUndo" class="btn btn-small" type="button">Undo Turn</button>
                    <button id="circuitHint" class="btn btn-small" type="button">Find a Hint</button>
                    <button id="circuitReset" class="btn btn-small" type="button">Reset Grid</button>
                </div>
                <div id="circuitStatus" class="puzzle-status">Power Flow: Disconnected</div>
            </div>`;
        const container = body.querySelector('#circuitGrid');
        const initialRot = grid.map(row => row.map(cell => cell.rot));
        const moveStack = [];
        let hintCell = null;
        let completed = false;

        function drawTile(r, c) {
            const cv = document.createElement('canvas');
            cv.width = 76; cv.height = 76;
            cv.className = 'puzzle-tile';
            cv.tabIndex = 0;
            cv.setAttribute('role', 'button');
            cv.setAttribute('aria-label', `Conduit row ${r + 1}, column ${c + 1}${grid[r][c].relay ? ', relay' : ''}. Rotate with Enter or Space.`);
            const ctx = cv.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            const m = maskAt(r, c);
            const lit = grid[r][c].lit;

            ctx.fillStyle = lit ? '#163042' : '#151929';
            ctx.fillRect(0, 0, 76, 76);
            ctx.strokeStyle = hintCell === `${r},${c}` ? '#facc15' : lit ? '#38bdf8' : '#334155';
            ctx.lineWidth = hintCell === `${r},${c}` ? 5 : 3;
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
                ctx.fillText('S', 8, 20);
            }
            if (r === 3 && c === 3) {
                ctx.fillStyle = lit ? '#4ade80' : '#38bdf8';
                ctx.font = 'bold 14px monospace';
                ctx.fillText('C', 54, 66);
            }
            if (grid[r][c].relay) {
                ctx.fillStyle = lit ? '#4ade80' : '#c084fc';
                ctx.font = 'bold 14px monospace';
                ctx.fillText('R', 7, 67);
            }

            const turn = () => {
                if (completed) return;
                moveStack.push({ r, c, rot: grid[r][c].rot });
                grid[r][c].rot = (grid[r][c].rot + 1) % 4;
                hintCell = null;
                LD.Audio.playSFX('ui');
                redraw();
                container.children[r * 4 + c]?.focus({ preventScroll: true });
            };
            cv.onclick = turn;
            cv.onkeydown = (event) => {
                if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); turn(); }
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
            const relayCount = Number(grid[1][1].lit) + Number(grid[2][2].lit);
            status.textContent = `Relays charged: ${relayCount}/2 | Turns: ${moveStack.length}`;
            if (ok) {
                if (completed) return;
                completed = true;
                status.textContent = `CIRCUIT COMPLETE! Power restored in ${moveStack.length} turns!`;
                status.style.color = '#4ade80';
                schedule(solve, 550);
            }
        }
        body.querySelector('#circuitUndo').onclick = () => {
            if (completed) return;
            const last = moveStack.pop();
            if (!last) return;
            grid[last.r][last.c].rot = last.rot;
            hintCell = null;
            redraw();
        };
        body.querySelector('#circuitReset').onclick = () => {
            if (completed) return;
            grid.forEach((row, r) => row.forEach((cell, c) => { cell.rot = initialRot[r][c]; }));
            moveStack.length = 0;
            hintCell = null;
            redraw();
        };
        body.querySelector('#circuitHint').onclick = () => {
            const route = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3]];
            const next = route.find(([r, c]) => grid[r][c].rot !== grid[r][c].correctRot);
            hintCell = next ? `${next[0]},${next[1]}` : null;
            redraw();
            if (next) body.querySelector('#circuitStatus').textContent = `Hint: inspect the glowing conduit at row ${next[0] + 1}, column ${next[1] + 1}.`;
        };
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
        const rounds = [3, 5].map((length) => {
            const pattern = [];
            while (pattern.length < length) {
                const next = Math.floor(Math.random() * 4);
                if (pattern.length && pattern[pattern.length - 1] === next) continue;
                pattern.push(next);
            }
            return pattern;
        });
        let round = 0;
        let inputIdx = 0;
        let locked = true;

        body.innerHTML = `
            <div class="puzzle-wrap">
                <p class="small-note">Repeat two rune rounds: a short warm-up, then a longer ignition code. Mistakes replay the current round.</p>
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
                if (r.id === rounds[round][inputIdx]) {
                    inputIdx++;
                    status.textContent = `Round ${round + 1} of ${rounds.length}: ${inputIdx} / ${rounds[round].length}`;
                    if (inputIdx >= rounds[round].length) {
                        if (round + 1 < rounds.length) {
                            round++;
                            status.textContent = `Round ${round} complete! Get ready for the longer pattern...`;
                            status.style.color = '#4ade80';
                            schedule(playPattern, 850);
                        } else {
                            locked = true;
                            status.textContent = 'BOTH RUNE ROUNDS COMPLETE!';
                            status.style.color = '#4ade80';
                            schedule(solve, 500);
                        }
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
            btns.forEach((button) => button.classList.remove('lit'));
            locked = true;
            inputIdx = 0;
            status.style.color = '#facc15';
            status.textContent = `Round ${round + 1} of ${rounds.length}: watch closely...`;
            rounds[round].forEach((id, step) => {
                schedule(() => {
                    flash(id);
                    if (step === rounds[round].length - 1) {
                        schedule(() => {
                            locked = false;
                            status.textContent = `Your turn! Enter ${rounds[round].length} runes.`;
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
        const mirrorKeys = ['0,1', '2,1', '2,3', '3,3'];
        const rng = puzzleRng('prism');
        const wrongMirrors = new Set(mirrorKeys.filter(() => rng() < 0.5));
        for (const key of mirrorKeys) {
            if (wrongMirrors.size >= 2) break;
            wrongMirrors.add(key);
        }
        for (const key of mirrorKeys) {
            const [r, c] = key.split(',').map(Number);
            grid[r][c] = wrongMirrors.has(key) ? 1 : 2;
        }
        const initialMirrors = grid.map(row => row.slice());
        const editable = new Set(mirrorKeys);

        body.innerHTML = `
            <div class="puzzle-wrap">
                <p class="small-note">Click <b style="color:#38bdf8">Mirror Nodes</b> to flip <code>/</code> and <code>\\</code>. Guide the golden laser from ☀ (Top-Left) into ◈ (Bottom-Right)!</p>
                <canvas id="prismCv" width="450" height="320" class="puzzle-canvas" style="cursor:pointer"></canvas>
                <div class="puzzle-tools">
                    <button id="prismUndo" class="btn btn-small" type="button">Undo Flip</button>
                    <button id="prismHint" class="btn btn-small" type="button">Find a Hint</button>
                    <button id="prismReset" class="btn btn-small" type="button">Reset Mirrors</button>
                </div>
                <div id="prismStatus" class="puzzle-status">Aligning Mirrors...</div>
            </div>`;
        const cv = body.querySelector('#prismCv');
        const ctx = cv.getContext('2d');
        const status = body.querySelector('#prismStatus');
        const cw = 90, ch = 80;
        const history = [];
        let hintCell = null;
        let completed = false;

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
                    ctx.strokeStyle = hintCell === `${r},${c}` ? '#facc15' : editable.has(`${r},${c}`) ? '#38bdf8' : '#1e293b';
                    ctx.lineWidth = hintCell === `${r},${c}` ? 4 : editable.has(`${r},${c}`) ? 2 : 1;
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
                if (completed) return;
                completed = true;
                status.textContent = `BEAM ALIGNED in ${history.length} flips!`;
                status.style.color = '#4ade80';
                schedule(solve, 550);
            } else {
                status.textContent = `Mirrors tuned: ${mirrorKeys.filter(key => {
                    const [r, c] = key.split(',').map(Number);
                    return grid[r][c] === 2;
                }).length}/4 | Flips: ${history.length}`;
            }
        }

        cv.onclick = (e) => {
            const rect = cv.getBoundingClientRect();
            const c = Math.floor(((e.clientX - rect.left) / rect.width) * 5);
            const r = Math.floor(((e.clientY - rect.top) / rect.height) * 4);
            if (completed || !editable.has(`${r},${c}`)) return;
            history.push({ r, c, value: grid[r][c] });
            grid[r][c] = grid[r][c] === 1 ? 2 : 1;
            hintCell = null;
            LD.Audio.playSFX('ui');
            draw();
        };
        body.querySelector('#prismUndo').onclick = () => {
            if (completed) return;
            const last = history.pop();
            if (!last) return;
            grid[last.r][last.c] = last.value;
            hintCell = null;
            draw();
        };
        body.querySelector('#prismReset').onclick = () => {
            if (completed) return;
            grid.forEach((row, r) => row.forEach((_, c) => { grid[r][c] = initialMirrors[r][c]; }));
            history.length = 0;
            hintCell = null;
            draw();
        };
        body.querySelector('#prismHint').onclick = () => {
            hintCell = mirrorKeys.find((key) => {
                const [r, c] = key.split(',').map(Number);
                return grid[r][c] !== 2;
            }) || null;
            draw();
            if (hintCell) {
                const [r, c] = hintCell.split(',').map(Number);
                status.textContent = `Hint: inspect the glowing mirror at row ${r + 1}, column ${c + 1}.`;
            }
        };
        draw();
    }

    // 5. ANCIENT RUNE BALANCE PUZZLE
    function renderBalancePuzzle(body) {
        // Both columns total 5; the top row totals 4. Each seal gets its own layout.
        const canonical = [1, 3, 2, 4];
        let slots = canonical.slice();
        if (activeMech?.id !== 'aeth_balance_1') {
            const rng = puzzleRng('balance');
            for (let i = slots.length - 1; i > 0; i--) {
                const j = Math.floor(rng() * (i + 1));
                [slots[i], slots[j]] = [slots[j], slots[i]];
            }
            if (slots[0] + slots[1] === 4 && slots[0] + slots[2] === 5 && slots[1] + slots[3] === 5) {
                [slots[0], slots[1]] = [slots[1], slots[0]];
            }
        }
        const initialSlots = slots.slice();
        const history = [];
        let selected = null;
        let solved = false;

        body.innerHTML = `
            <div class="puzzle-wrap">
                <p class="small-note">Click two crystal runes to swap them. Balance both columns to 5 and the top row to 4.</p>
                <div id="balGrid" class="bal-grid"></div>
                <div class="puzzle-tools">
                    <button id="balUndo" class="btn btn-small" type="button">Undo Swap</button>
                    <button id="balHint" class="btn btn-small" type="button">Find a Hint</button>
                    <button id="balReset" class="btn btn-small" type="button">Reset Runes</button>
                </div>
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
                    } else if (selected === idx) {
                        selected = null;
                    } else {
                        history.push([selected, idx]);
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
            status.textContent += ` | Swaps: ${history.length}`;
            if (leftSum === 5 && rightSum === 5 && topSum === 4) {
                solved = true;
                for (const button of grid.children) button.disabled = true;
                status.textContent = 'RUNE SCALE HARMONIZED!';
                status.style.color = '#4ade80';
                schedule(solve, 550);
            }
        }
        body.querySelector('#balUndo').onclick = () => {
            if (solved) return;
            const last = history.pop();
            if (!last) return;
            [slots[last[0]], slots[last[1]]] = [slots[last[1]], slots[last[0]]];
            selected = null;
            draw();
        };
        body.querySelector('#balReset').onclick = () => {
            if (solved) return;
            slots = initialSlots.slice();
            history.length = 0;
            selected = null;
            draw();
        };
        body.querySelector('#balHint').onclick = () => {
            if (solved) return;
            const labels = ['Left Top', 'Right Top', 'Left Base', 'Right Base'];
            for (let a = 0; a < slots.length; a++) {
                for (let b = a + 1; b < slots.length; b++) {
                    const trial = slots.slice();
                    [trial[a], trial[b]] = [trial[b], trial[a]];
                    if (trial[0] + trial[2] === 5 && trial[1] + trial[3] === 5 && trial[0] + trial[1] === 4) {
                        status.textContent = `Hint: swap ${labels[a]} with ${labels[b]}.`;
                        status.style.color = '#facc15';
                        return;
                    }
                }
            }
            status.textContent = 'Hint: compare each column and the top row, then try a swap that improves two totals.';
        };
        draw();
    }

    return { open };
})();
