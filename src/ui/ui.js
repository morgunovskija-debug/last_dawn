window.LD = window.LD || {};

LD.UI = (() => {
    const mainMenu = document.getElementById('mainMenu');
    const hud = document.getElementById('hud');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const modalTabs = document.getElementById('modalTabs');
    const modalBody = document.getElementById('modalBody');
    const toastFeed = document.getElementById('toastFeed');
    const regionBanner = document.getElementById('regionBanner');
    const interactPrompt = document.getElementById('interactPrompt');
    const bossHud = document.getElementById('bossHud');

    let activePanel = null;
    let lastWeaponRendered = null;
    let lastAbilityRendered = null;
    let hudArtReady = false;
    let bannerTimeout = null;

    function toast(msg) {
        const div = document.createElement('div');
        div.className = 'toast-item';
        div.textContent = msg;
        toastFeed.appendChild(div);
        setTimeout(() => div.remove(), 3600);
    }

    function showRegionBanner(name, sub) {
        regionBanner.innerHTML = `<div>${name}</div><div style="font-size:0.75rem;color:#edf0f7;letter-spacing:0.1em;margin-top:4px">${sub || ''}</div>`;
        regionBanner.classList.remove('hidden');
        clearTimeout(bannerTimeout);
        bannerTimeout = setTimeout(() => regionBanner.classList.add('hidden'), 2600);
    }

    function setInteractPrompt(label) {
        if (!label) {
            interactPrompt.classList.add('hidden');
        } else {
            interactPrompt.textContent = label;
            interactPrompt.classList.remove('hidden');
        }
    }

    function updateBossHUD(boss) {
        if (!boss || boss.dead) {
            bossHud.classList.add('hidden');
            return;
        }
        bossHud.classList.remove('hidden');
        document.getElementById('bossName').textContent = boss.name;
        document.getElementById('bossPhase').textContent = `PHASE ${boss.phase}`;
        document.getElementById('bossHpFill').style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
        document.getElementById('bossTelegraph').textContent = boss.telegraph || '';
    }

    function updateHUD() {
        const p = LD.Player;
        const w = LD.World.state;
        document.getElementById('hudLevel').textContent = `LV ${p.level}`;
        document.getElementById('hudRegion').textContent = w.region ? w.region.name : '';

        document.getElementById('hudHpFill').style.width = `${(p.hp / p.maxHp) * 100}%`;
        document.getElementById('hudHpText').textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;

        document.getElementById('hudStamFill').style.width = `${(p.stamina / p.maxStamina) * 100}%`;
        document.getElementById('hudStamText').textContent = `${Math.floor(p.stamina)} / ${p.maxStamina}`;

        document.getElementById('hudSolarFill').style.width = `${(p.solar / p.maxSolar) * 100}%`;
        document.getElementById('hudSolarText').textContent = `${Math.floor(p.solar)} / ${p.maxSolar}`;

        document.getElementById('hudXpFill').style.width = `${(p.xp / p.xpNext) * 100}%`;
        document.getElementById('hudXpText').textContent = `XP ${p.xp} / ${p.xpNext}`;

        document.getElementById('hudCorrFill').style.width = `${w.corruption}%`;
        document.getElementById('hudCorrText').textContent = `${w.corruption}%`;
        document.getElementById('hudShards').textContent = LD.Inventory.shards;

        const wItem = LD.Combat.getWeaponItem();
        const artReady = !!LD.Art.images.hud;
        if (artReady !== hudArtReady) {
            hudArtReady = artReady;
            lastWeaponRendered = null;
            lastAbilityRendered = null;
        }
        document.getElementById('hudWeaponName').textContent = wItem.name;
        if (lastWeaponRendered !== wItem.id) {
            lastWeaponRendered = wItem.id;
            const wCtx = document.getElementById('hudWeaponIcon').getContext('2d');
            LD.Sprites.drawItemIcon(wCtx, wItem, 64);
            const pCtx = document.getElementById('hudPotionIcon').getContext('2d');
            LD.Sprites.drawItemIcon(pCtx, LD.ITEMS.healing_potion, 64);
            const shard = LD.Art.frame('hud', 4, 4, 2, 3, 48, 48);
            const shardCtx = document.getElementById('hudShardIcon').getContext('2d');
            shardCtx.clearRect(0, 0, 48, 48);
            if (shard) shardCtx.drawImage(shard, 0, 0);
            else { shardCtx.fillStyle = '#dcb573'; shardCtx.fillRect(18, 18, 12, 12); }
        }

        const ab = LD.Player.ABILITIES[p.activeAbilityIdx];
        document.getElementById('hudResonatorName').textContent = ab ? ab.name : 'Resonator';
        if (lastAbilityRendered !== p.activeAbilityIdx) {
            lastAbilityRendered = p.activeAbilityIdx;
            const index = 8 + p.activeAbilityIdx;
            const art = LD.Art.frame('hud', 4, 4, index % 4, Math.floor(index / 4), 64, 64);
            const ctx = document.getElementById('hudResonatorOrb').getContext('2d');
            ctx.clearRect(0, 0, 64, 64);
            if (art) ctx.drawImage(art, 0, 0);
            else { ctx.fillStyle = '#f5b942'; ctx.beginPath(); ctx.arc(32, 32, 16, 0, Math.PI * 2); ctx.fill(); }
        }

        const potCount = LD.Inventory.count('healing_potion') + LD.Inventory.count('greater_potion');
        document.getElementById('hudPotionCount').textContent = `Potions: ${potCount}`;
        const active = LD.Engine.state.mode === 'playing' && !p.dead;
        document.getElementById('hudWeaponSlot').disabled = !active;
        document.getElementById('hudPotionSlot').disabled = !active || potCount === 0;
        document.getElementById('hudResonatorSlot').disabled = !active;
    }

    function showGameUI() {
        mainMenu.classList.add('hidden');
        hud.classList.remove('hidden');
        closeModal();
        LD.Engine.setMode('playing');
    }

    function showMainMenu() {
        closeModal();
        hud.classList.add('hidden');
        mainMenu.classList.remove('hidden');
        LD.Engine.setMode('menu');
        LD.Audio.playMusic('menu');
        document.getElementById('btnContinue').disabled = !LD.SaveSystem.hasAnySave();
    }

    function togglePanel(panelName) {
        if (activePanel === panelName) closeModal();
        else openPanel(panelName);
    }

    function openPause() {
        openPanel('pause');
    }

    function openPanel(panelName) {
        activePanel = panelName;
        LD.Engine.setMode(panelName === 'pause' ? 'paused' : 'modal');
        modalBackdrop.classList.remove('hidden');
        renderTabs(panelName);
        renderPanelBody(panelName);
    }

    function closeModal() {
        activePanel = null;
        modalBackdrop.classList.add('hidden');
        if (!mainMenu.classList.contains('hidden')) {
            LD.Engine.setMode('menu');
        } else if (LD.Engine.state.mode === 'modal' || LD.Engine.state.mode === 'paused') {
            LD.Engine.setMode('playing');
        }
    }

    const GAME_TABS = [
        { id: 'inventory', label: 'Inventory' },
        { id: 'character', label: 'Character & Skills' },
        { id: 'map',       label: 'World Map' },
        { id: 'quests',    label: 'Quests & Lore' },
        { id: 'hq',        label: 'Headquarters' },
        { id: 'saveload',  label: 'Save / Load' },
        { id: 'settings',  label: 'Settings' }
    ];

    function renderTabs(current) {
        modalTabs.innerHTML = '';
        if (['credits', 'ending', 'death', 'menu_load', 'menu_settings'].includes(current)) {
            const title = document.createElement('span');
            title.style.fontWeight = '700';
            title.style.color = '#f5b942';
            title.textContent = current === 'credits' ? 'CREDITS'
                : (current === 'ending' ? 'LAST DAWN — EPILOGUE'
                : (current === 'death' ? 'FALLEN IN BATTLE'
                : (current === 'menu_load' ? 'LOAD GAME' : 'SETTINGS')));
            modalTabs.appendChild(title);
            return;
        }
        const tabs = current === 'pause' ? [{ id: 'pause', label: 'Paused' }, ...GAME_TABS] : GAME_TABS;
        for (const t of tabs) {
            const b = document.createElement('button');
            b.className = `tab-btn ${t.id === current ? 'active' : ''}`;
            b.textContent = t.label;
            b.onclick = () => { LD.Audio.playSFX('ui'); openPanel(t.id); };
            modalTabs.appendChild(b);
        }
    }

    function renderPanelBody(panel) {
        modalBody.innerHTML = '';
        if (panel === 'inventory') renderInventory();
        else if (panel === 'character') renderCharacter();
        else if (panel === 'map') renderMap();
        else if (panel === 'quests') renderQuests();
        else if (panel === 'hq') renderHQ();
        else if (panel === 'saveload' || panel === 'menu_load') renderSaveLoad(panel === 'menu_load');
        else if (panel === 'settings' || panel === 'menu_settings') renderSettings();
        else if (panel === 'pause') renderPause();
        else if (panel === 'credits') renderCredits();
    }

    function renderInventory() {
        const inv = LD.Inventory;
        const header = document.createElement('div');
        header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;';
        header.innerHTML = `<div><b>Solar Shards:</b> <span style="color:#f5b942">${inv.shards}</span> · Items: ${inv.items.length}</div>
                            <button class="btn btn-small" id="btnSortInv">Sort by Rarity</button>`;
        modalBody.appendChild(header);
        document.getElementById('btnSortInv').onclick = () => { inv.sort(); renderInventory(); };

        if (inv.items.length === 0) {
            const emptyMsg = document.createElement('p');
            emptyMsg.className = 'small-note';
            emptyMsg.textContent = 'Your bag is empty.';
            modalBody.appendChild(emptyMsg);
            return;
        }

        inv.items.forEach((entry, idx) => {
            const tmpl = LD.Items.get(entry.id);
            if (!tmpl) return;
            const row = document.createElement('div');
            row.className = 'item-row';

            // Comparison string if equipment
            let compHtml = '';
            if (tmpl.type === 'equipment') {
                const curId = inv.equipped[tmpl.slot];
                const cur = curId ? LD.Items.get(curId) : null;
                const atkDiff = ((tmpl.stats && tmpl.stats.atk) || 0) - ((cur && cur.stats && cur.stats.atk) || 0);
                const defDiff = ((tmpl.stats && tmpl.stats.def) || 0) - ((cur && cur.stats && cur.stats.def) || 0);
                compHtml = `<span class="small-note"> (vs equipped: ATK ${atkDiff >= 0 ? '+' : ''}${atkDiff}, DEF ${defDiff >= 0 ? '+' : ''}${defDiff})</span>`;
            }

            row.innerHTML = `
                <div style="display:flex;align-items:center;gap:10px;">
                    <canvas width="32" height="32" class="item-icon-cv"></canvas>
                    <div>
                        <div class="rarity-${tmpl.rarity}" style="font-weight:700">${tmpl.name}${entry.qty > 1 ? ` x${entry.qty}` : ''}</div>
                        <div class="small-note">${LD.Items.formatStats(tmpl)}${compHtml}</div>
                        <div class="small-note">${tmpl.lore || tmpl.desc}</div>
                    </div>
                </div>
                <div style="display:flex;gap:6px;">
                    ${tmpl.type === 'equipment' ? `<button class="btn btn-small btn-primary" data-act="equip">Equip</button>` : ''}
                    ${tmpl.type === 'consumable' ? `<button class="btn btn-small btn-primary" data-act="use">Use</button>` : ''}
                    ${tmpl.type !== 'quest' ? `<button class="btn btn-small btn-danger" data-act="dismantle">Dismantle (+${LD.Items.getDismantleValue(tmpl)})</button>` : ''}
                </div>`;

            modalBody.appendChild(row);
            const cv = row.querySelector('.item-icon-cv').getContext('2d');
            LD.Sprites.drawItemIcon(cv, tmpl, 32);

            const eqBtn = row.querySelector('[data-act="equip"]');
            if (eqBtn) eqBtn.onclick = () => { inv.equip(idx); renderInventory(); };
            const useBtn = row.querySelector('[data-act="use"]');
            if (useBtn) useBtn.onclick = () => { inv.useItem(idx); renderInventory(); };
            const disBtn = row.querySelector('[data-act="dismantle"]');
            if (disBtn) disBtn.onclick = () => { inv.dismantle(idx); renderInventory(); };
        });
    }

    function renderCharacter() {
        const p = LD.Player;
        const eq = LD.Inventory.equipped;
        const wrap = document.createElement('div');
        wrap.className = 'grid-2';

        // Left: Equipment + Stats
        const left = document.createElement('div');
        left.className = 'card';
        left.innerHTML = `<h3>Equipped Gear & Statistics</h3>`;
        for (const slot of LD.Inventory.SLOTS) {
            const it = eq[slot] ? LD.Items.get(eq[slot]) : null;
            left.innerHTML += `<div class="stat-line"><span style="text-transform:capitalize;color:#9aa3bd">${slot}</span><span class="${it ? 'rarity-' + it.rarity : ''}">${it ? it.name : 'Empty'}</span></div>`;
        }
        left.innerHTML += `
            <h4 style="margin-top:14px">Combat Attributes</h4>
            <div class="stat-line"><span>Level / XP</span><span>${p.level} (${p.xp}/${p.xpNext})</span></div>
            <div class="stat-line"><span>Health</span><span>${Math.ceil(p.hp)} / ${p.maxHp}</span></div>
            <div class="stat-line"><span>Stamina</span><span>${Math.floor(p.stamina)} / ${p.maxStamina}</span></div>
            <div class="stat-line"><span>Solar Energy</span><span>${Math.floor(p.solar)} / ${p.maxSolar}</span></div>
            <div class="stat-line"><span>Attack Damage</span><span>${p.atk}</span></div>
            <div class="stat-line"><span>Defense</span><span>${p.def}</span></div>
            <div class="stat-line"><span>Crit Chance</span><span>${p.crit}%</span></div>
            <div class="stat-line"><span>Movement Speed</span><span>${p.speed}</span></div>
        `;

        // Right: Skill Tree & Solar Resonator
        const right = document.createElement('div');
        right.className = 'card';
        right.innerHTML = `<h3>Skill Points: <span style="color:#f5b942">${p.skillPoints}</span></h3>`;

        const skillDefs = [
            { id: 'vigor', name: 'Solar Vigor', desc: '+20 Max HP per rank' },
            { id: 'mastery', name: 'Blade Mastery', desc: '+4 ATK & +3% Crit per rank' },
            { id: 'resonatorFlow', name: 'Resonator Flow', desc: '+20 Max Solar Energy per rank' },
            { id: 'ironWill', name: 'Bastion Guard', desc: '+3 DEF per rank' }
        ];
        for (const sk of skillDefs) {
            const row = document.createElement('div');
            row.className = 'item-row';
            row.innerHTML = `<div><b>${sk.name} (Rank ${p.skills[sk.id]})</b><div class="small-note">${sk.desc}</div></div>
                             <button class="btn btn-small btn-solar" ${p.skillPoints <= 0 ? 'disabled' : ''}>+1</button>`;
            row.querySelector('button').onclick = () => { p.upgradeSkill(sk.id); renderCharacter(); };
            right.appendChild(row);
        }

        const abHead = document.createElement('h4');
        abHead.style.marginTop = '14px';
        abHead.textContent = 'Solar Resonator Abilities (Keys 1-6, Cast with Q)';
        right.appendChild(abHead);

        LD.Player.ABILITIES.forEach((ab, i) => {
            const unlocked = p.unlockedAbilities.includes(ab.id);
            const active = p.activeAbilityIdx === i;
            const row = document.createElement('div');
            row.className = 'item-row';
            row.innerHTML = `<div><b style="color:${unlocked ? '#f5b942' : '#777'}">[${i + 1}] ${ab.name}</b> <span class="small-note">(${ab.cost} Solar)</span>
                             <div class="small-note">${ab.desc}</div></div>
                             <button class="btn btn-small ${active ? 'btn-solar' : ''}" ${!unlocked ? 'disabled' : ''}>${active ? 'Active' : (unlocked ? 'Select' : 'Locked')}</button>`;
            row.querySelector('button').onclick = () => { p.selectAbility(i); renderCharacter(); };
            right.appendChild(row);
        });

        wrap.appendChild(left);
        wrap.appendChild(right);
        modalBody.appendChild(wrap);
    }

    function renderMap() {
        const w = LD.World.state;
        const grid = document.createElement('div');
        grid.className = 'grid-3';

        for (const regId of Object.keys(LD.REGIONS)) {
            const reg = LD.REGIONS[regId];
            const unlocked = w.unlockedRegions.includes(regId);
            const current = w.currentRegionId === regId;
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h4>${reg.name}</h4>
                <p class="small-note">${reg.subtitle}</p>
                <p class="small-note">Status: <b style="color:${current ? '#54d68c' : (unlocked ? '#f5b942' : '#888')}">${current ? 'Current Location' : (unlocked ? 'Discovered' : 'Locked')}</b></p>
                <button class="btn btn-small btn-primary" ${(!unlocked || current || LD.Bosses.active) ? 'disabled' : ''}>${current ? 'Here' : 'Fast Travel'}</button>
            `;
            card.querySelector('button').onclick = () => {
                closeModal();
                LD.World.loadRegion(regId);
            };
            grid.appendChild(card);
        }
        modalBody.appendChild(grid);
    }

    function renderQuests() {
        const qState = LD.Quests.state;
        const wrap = document.createElement('div');
        wrap.className = 'grid-2';

        const qCol = document.createElement('div');
        qCol.className = 'card';
        qCol.innerHTML = `<h3>Active Quests</h3>`;
        const activeList = Object.values(qState.active);
        if (activeList.length === 0) qCol.innerHTML += '<p class="small-note">No active quests.</p>';
        for (const q of activeList) {
            const tmpl = LD.QUESTS[q.id];
            if (!tmpl) continue;
            let objs = '';
            for (const o of tmpl.objectives) {
                const cur = q.progress[o.id] || 0;
                objs += `<div class="small-note" style="color:${cur >= o.target ? '#54d68c' : '#edf0f7'}">• ${o.text} (${cur}/${o.target})</div>`;
            }
            qCol.innerHTML += `<div style="margin-bottom:12px"><b>[${tmpl.category}] ${tmpl.title}</b><div class="small-note">${tmpl.desc}</div>${objs}</div>`;
        }
        qCol.innerHTML += `<h4 style="margin-top:16px">Completed (${qState.completed.length})</h4>`;
        for (const cid of qState.completed) {
            const t = LD.QUESTS[cid];
            if (t) qCol.innerHTML += `<div class="small-note" style="color:#54d68c">✓ ${t.title}</div>`;
        }

        const loreCol = document.createElement('div');
        loreCol.className = 'card';
        loreCol.innerHTML = `<h3>Recovered Documents & Boss Fate</h3>`;
        const flags = LD.World.state.flags;
        loreCol.innerHTML += `
            <div class="stat-line"><span>Argos</span><span>${flags.argos_outcome || 'Unresolved'}</span></div>
            <div class="stat-line"><span>Solara</span><span>${flags.solara_outcome || 'Unresolved'}</span></div>
            <div class="stat-line"><span>Nyx</span><span>${flags.nyx_outcome || 'Unresolved'}</span></div>
            <h4 style="margin-top:14px">Architect Archives</h4>
        `;
        if (LD.Inventory.documents.length === 0) {
            loreCol.innerHTML += '<p class="small-note">No ancient logs recovered yet.</p>';
        } else {
            for (const docId of LD.Inventory.documents) {
                const d = LD.Items.get(docId);
                if (d) loreCol.innerHTML += `<div style="margin-bottom:8px"><b style="color:#5aa9ff">${d.name}</b><div class="small-note">${d.desc}</div></div>`;
            }
        }

        wrap.appendChild(qCol);
        wrap.appendChild(loreCol);
        modalBody.appendChild(wrap);
    }

    function renderHQ() {
        const w = LD.World.state;
        const head = document.createElement('div');
        head.style.marginBottom = '12px';
        head.innerHTML = `<b>Solar Research Station Restoration</b> · Available Shards: <span style="color:#f5b942">${LD.Inventory.shards}</span> · World Corruption: <span style="color:#ff5c6c">${w.corruption}%</span>`;
        modalBody.appendChild(head);

        const grid = document.createElement('div');
        grid.className = 'grid-3';
        for (const st of LD.HQ_STATIONS) {
            const lvl = w.hqLevels[st.id] || 0;
            const maxed = lvl >= st.maxLvl;
            const cost = maxed ? 0 : st.cost[lvl];
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h4>${st.name} (Lv ${lvl}/${st.maxLvl})</h4>
                <p class="small-note">${st.bonus}</p>
                <button class="btn btn-small btn-solar" ${(maxed || LD.Inventory.shards < cost) ? 'disabled' : ''}>${maxed ? 'Maxed' : `Upgrade (${cost} Shards)`}</button>
            `;
            card.querySelector('button').onclick = () => {
                if (maxed || LD.Inventory.shards < cost) return;
                LD.Inventory.addShards(-cost);
                w.hqLevels[st.id]++;
                LD.Player.recalcStats();
                LD.World.recalcCorruption();
                LD.Quests.onHQUpgrade(st.id, w.hqLevels[st.id]);
                if (st.id === 'medical') LD.Player.fullRestore();
                LD.Audio.playSFX('levelup');
                LD.UI.toast(`Upgraded ${st.name} to Level ${w.hqLevels[st.id]}!`);
                renderHQ();
            };
            grid.appendChild(card);
        }
        modalBody.appendChild(grid);

        const alliesCard = document.createElement('div');
        alliesCard.className = 'card';
        alliesCard.style.marginTop = '14px';
        alliesCard.innerHTML = `<h4>Recruited Allies & Relationships</h4>`;
        const allyDefs = [
            { id: 'argos',  flag: 'argos_ally',  role: 'Defends HQ & grants +4 DEF when Trust >= 40' },
            { id: 'solara', flag: 'solara_ally', role: 'Passively restores Solar Energy & unlocks Desert Sky-Path' },
            { id: 'nyx',    flag: 'nyx_ally',    role: 'Reveals hidden paths & True Origin quest' }
        ];
        for (const a of allyDefs) {
            const joined = !!w.flags[a.flag];
            alliesCard.innerHTML += `<div class="stat-line"><span style="text-transform:capitalize"><b>${a.id}</b> — ${a.role}</span><span>${joined ? `Ally (Trust ${w.allyTrust[a.id]}/100)` : 'Not Recruited'}</span></div>`;
        }
        modalBody.appendChild(alliesCard);
    }

    function renderSaveLoad(isMenuLoad) {
        modalBody.innerHTML = '';
        const info = document.createElement('p');
        info.className = 'small-note';
        info.textContent = isMenuLoad ? 'Choose a saved adventure to resume:' : 'Save or load your journey across 3 manual slots or the latest autosave.';
        modalBody.appendChild(info);

        for (const slotId of LD.SaveSystem.SLOTS) {
            const data = LD.SaveSystem.readSlot(slotId);
            const row = document.createElement('div');
            row.className = 'item-row';
            const label = slotId === 'autosave' ? 'Autosave' : slotId.replace('_', ' ').toUpperCase();
            let desc = 'Empty Slot';
            if (data && data.corrupted) desc = 'Corrupted Save Data';
            else if (data) desc = `${data.regionName} · LV ${data.player.level} · ${new Date(data.savedAt).toLocaleString()}`;

            row.innerHTML = `
                <div><b>${label}</b><div class="small-note">${desc}</div></div>
                <div style="display:flex;gap:6px;">
                    ${(!isMenuLoad && slotId !== 'autosave') ? '<button class="btn btn-small btn-solar" data-act="save">Save</button>' : ''}
                    ${(data && !data.corrupted) ? '<button class="btn btn-small btn-primary" data-act="load">Load</button>' : ''}
                    ${data ? '<button class="btn btn-small btn-danger" data-act="del">Delete</button>' : ''}
                </div>
            `;
            modalBody.appendChild(row);

            const sb = row.querySelector('[data-act="save"]');
            if (sb) sb.onclick = () => {
                LD.UI.toast(LD.SaveSystem.save(slotId) ? `Saved to ${label}` : 'Save failed. Check browser storage space and permissions.');
                renderSaveLoad(isMenuLoad);
            };
            const lb = row.querySelector('[data-act="load"]');
            if (lb) lb.onclick = () => {
                if (LD.SaveSystem.load(slotId)) {
                    showGameUI();
                    LD.UI.toast(`Loaded ${label}`);
                }
            };
            const db = row.querySelector('[data-act="del"]');
            if (db) db.onclick = () => { LD.SaveSystem.removeSlot(slotId); renderSaveLoad(isMenuLoad); };
        }
    }

    function renderSettings() {
        const s = LD.Audio.getSettings();
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <h3>Audio & Controls</h3>
            <div class="setting-row">
                <span>Music Volume</span>
                <input id="rngMusic" type="range" min="0" max="100" value="${Math.round(s.musicVol * 100)}" />
            </div>
            <div class="setting-row">
                <span>SFX Volume</span>
                <input id="rngSfx" type="range" min="0" max="100" value="${Math.round(s.sfxVol * 100)}" />
            </div>
            <div class="setting-row">
                <span>Mute All Audio</span>
                <input id="chkMute" type="checkbox" ${s.muted ? 'checked' : ''} />
            </div>
            <h4 style="margin-top:16px">Key Controls</h4>
            <div class="stat-line"><span>Move Left / Right</span><span>A / D (or Arrow Keys)</span></div>
            <div class="stat-line"><span>Jump / Variable Jump</span><span>SPACE</span></div>
            <div class="stat-line"><span>Dodge (Invulnerability)</span><span>SHIFT</span></div>
            <div class="stat-line"><span>Light / Heavy / Special Attack</span><span>J / K / L</span></div>
            <div class="stat-line"><span>Block & Timed Parry</span><span>F</span></div>
            <div class="stat-line"><span>Solar Resonator / Select (1-6)</span><span>Q / 1-6</span></div>
            <div class="stat-line"><span>Interact / Quick Potion / Switch Weapon</span><span>E / H / R</span></div>
            <div class="stat-line"><span>Inventory / Gear / Map / Quests</span><span>I / C / M / TAB</span></div>
        `;
        modalBody.appendChild(card);

        const updateAudio = () => {
            const mv = document.getElementById('rngMusic').value / 100;
            const sv = document.getElementById('rngSfx').value / 100;
            const mu = document.getElementById('chkMute').checked;
            LD.Audio.setVolumes(mv, sv, mu);
            LD.SaveSystem.saveSettings();
        };
        document.getElementById('rngMusic').oninput = updateAudio;
        document.getElementById('rngSfx').oninput = updateAudio;
        document.getElementById('chkMute').onchange = updateAudio;
    }

    function renderPause() {
        const box = document.createElement('div');
        box.style.cssText = 'display:flex;flex-direction:column;gap:10px;max-width:320px;margin:0 auto;';
        box.innerHTML = `
            <button class="btn btn-solar" id="pResume">Resume Game</button>
            <button class="btn" id="pSave">Save / Load Progress</button>
            <button class="btn" id="pSettings">Settings</button>
            <button class="btn btn-danger" id="pMenu">Return to Main Menu</button>
        `;
        modalBody.appendChild(box);
        document.getElementById('pResume').onclick = () => closeModal();
        document.getElementById('pSave').onclick = () => openPanel('saveload');
        document.getElementById('pSettings').onclick = () => openPanel('settings');
        document.getElementById('pMenu').onclick = () => showMainMenu();
    }

    function renderCredits() {
        modalBody.innerHTML = `
            <div class="card">
                <h3>LAST DAWN</h3>
                <p>An original atmospheric 2D Action RPG built entirely with HTML5 Canvas, CSS3, ES6+ JavaScript, Web Audio API, and localStorage.</p>
                <p class="small-note">Features procedural pixel art, adaptive synthesized soundtrack, 5 interconnected regions, Headquarters restoration, 7 weapon classes, 6 Solar Resonator powers, 3 major multi-phase bosses with relationship outcomes, and 4 endings.</p>
            </div>
        `;
    }

    function openDeathModal() {
        openPanel('death');
        modalBody.innerHTML = `
            <div class="card" style="text-align:center">
                <h3 style="color:#e95b68">You Have Fallen</h3>
                <p>The crimson light claims another wanderer—yet your Resonator pulses softly.</p>
                <div style="display:flex;gap:12px;justify-content:center;margin-top:16px">
                    <button class="btn btn-solar" id="btnRespawnHQ">Respawn at Headquarters</button>
                    <button class="btn" id="btnLoadDeath">Load Last Save</button>
                </div>
            </div>
        `;
        document.getElementById('btnRespawnHQ').onclick = () => {
            LD.Player.fullRestore();
            LD.World.loadRegion('hq', 740);
            showGameUI();
        };
        document.getElementById('btnLoadDeath').onclick = () => {
            const latest = LD.SaveSystem.getLatestSlot();
            if (latest && LD.SaveSystem.load(latest)) showGameUI();
            else {
                LD.Player.fullRestore();
                LD.World.loadRegion('forgotten_lands');
                showGameUI();
            }
        };
    }

    function showEnding(endingKey) {
        LD.Engine.setMode('ending');
        activePanel = 'ending';
        modalBackdrop.classList.remove('hidden');
        renderTabs('ending');

        const ENDINGS = {
            good: {
                title: 'GOOD ENDING — A NEW DAWN',
                color: '#54d68c',
                text: 'With the Solar Reactor restored and your allies channeling the Solar Resonator in harmony, the fractured containment rings seal gently around the Sun. The crimson storms clear, golden dawn returns to Asterion, and the surviving world begins to heal.'
            },
            bad: {
                title: 'BAD ENDING — THE LAST DAY',
                color: '#e95b68',
                text: 'Without sufficient stabilization or evacuation, the Heart of the Sun collapses under your Resonator\'s surge. A blinding scarlet wave sweeps across the Forgotten Lands, turning sky and stone to silent ash.'
            },
            neutral: {
                title: 'NEUTRAL ENDING — A NEW HOME',
                color: '#5aa9ff',
                text: 'The Sun above cannot be saved—but Commander Mira\'s Ark Transit Beacon guides the people of the City of Last Light deep into the crystal shelters of the Underground Kingdom. Surface civilization fades, yet humanity endures below.'
            },
            secret_preserve: {
                title: 'SECRET ENDING — THE TRUE ORIGIN (THE ETERNAL CAGE)',
                color: '#ffbe42',
                text: 'Armed with the Architects\' Containment Cipher, you uncover the truth: the Sun was never a natural star, but a stellar prison forged to hold the First Devourer. You rewrite the containment seals with your Resonator, locking the ancient horror away for another ten thousand years.'
            },
            secret_release: {
                title: 'SECRET ENDING — THE TRUE ORIGIN (DAWN UNBOUND)',
                color: '#c07bff',
                text: 'Using the Architects\' Containment Cipher, you shatter the false Sun\'s prison lattice. An ancient cosmic entity rises into the twilight—not to burn the planet, but to reclaim the stolen starlight and leave a cold, quiet, free sky overhead.'
            }
        };

        const ed = ENDINGS[endingKey] || ENDINGS.good;
        const flags = LD.World.state.flags;
        modalBody.innerHTML = `
            <div class="card" style="text-align:center;padding:24px">
                <h2 style="color:${ed.color};margin-top:0">${ed.title}</h2>
                <p style="line-height:1.6;font-size:1rem">${ed.text}</p>
                <div class="small-note" style="margin:16px 0">
                    Argos: ${flags.argos_outcome || 'Unresolved'} · Solara: ${flags.solara_outcome || 'Unresolved'} · Nyx: ${flags.nyx_outcome || 'Unresolved'} · World Corruption: ${LD.World.state.corruption}%
                </div>
                <button class="btn btn-solar" id="btnEndMenu">Return to Main Menu</button>
            </div>
        `;
        document.getElementById('btnEndMenu').onclick = () => showMainMenu();
    }

    // Bind static buttons
    document.getElementById('btnCloseModal').onclick = () => {
        if (activePanel === 'death' || activePanel === 'ending') return;
        LD.Audio.playSFX('ui');
        closeModal();
    };
    document.getElementById('btnHudPause').onclick = () => openPause();
    document.querySelectorAll('.hud-btn[data-panel]').forEach(btn => {
        btn.onclick = () => openPanel(btn.dataset.panel);
    });
    document.getElementById('hudWeaponSlot').onclick = () => {
        if (LD.Engine.state.mode === 'playing' && !LD.Player.dead) LD.Inventory.cycleWeapon();
    };
    document.getElementById('hudPotionSlot').onclick = () => LD.Player.useQuickPotion();
    document.getElementById('hudResonatorSlot').onclick = () => LD.Player.castResonator();

    return {
        toast,
        showRegionBanner,
        setInteractPrompt,
        updateBossHUD,
        updateHUD,
        showGameUI,
        showMainMenu,
        togglePanel,
        openPanel,
        openPause,
        closeModal,
        openDeathModal,
        showEnding
    };
})();
