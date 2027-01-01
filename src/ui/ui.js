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
    let menuTrigger = null;
    let customOnClose = null;
    let lastWeaponRendered = null;
    let lastAbilityRendered = null;
    let lastArtRendered = null;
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
        if (hud.dataset.region !== w.currentRegionId) hud.dataset.region = w.currentRegionId;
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
        const combatStatus = document.getElementById('combatStatus');
        combatStatus.textContent = p.charging ? `CHARGING ${Math.round(Math.min(1, p.chargeTime / 0.45) * 100)}% — release K`
            : p.riposteTimer > 0 ? 'PARRY WINDOW — press J to riposte' : p.comboDisplayTimer > 0 ? p.comboName
            : p.resonantTimer > 0 ? 'RESONANT EDGE READY — press J' : '';
        const buddies = LD.World.state.companions.filter(id => LD.COMPANION_INFO[id]);
        document.getElementById('companionStatus').textContent = buddies.map(id => {
            const info = LD.COMPANION_INFO[id], cooldown = LD.Companions.entry(id).cooldown;
            return `[${info.key}] ${info.name} ${cooldown > 0 ? Math.ceil(cooldown) + 's' : 'READY'}`;
        }).join(' · ') + (buddies.length ? '  [O] Bond · [N] Bestiary' : '[O] Companions · [N] Bestiary');
        const daysEl = document.getElementById('hudDays');
        if (daysEl) daysEl.textContent = `${w.dayRemaining}d Left · ★${w.spares} ✕${w.kills}`;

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

        const activeArt = LD.Artifacts ? LD.Artifacts.getEquippedActive() : null;
        const artItem = activeArt ? activeArt.item : null;
        const artNameEl = document.getElementById('hudArtifactName');
        const artIconEl = document.getElementById('hudArtifactIcon');
        const artSlotEl = document.getElementById('hudArtifactSlot');
        if (artNameEl && artIconEl) {
            const cd = artItem ? LD.Artifacts.getCooldown(artItem.id) : 0;
            artNameEl.textContent = artItem ? (cd > 0 ? `${artItem.name} (${cd.toFixed(1)}s)` : artItem.name) : 'None Active';
            const artKey = artItem ? artItem.id : 'none';
            if (lastArtRendered !== artKey) {
                lastArtRendered = artKey;
                const aCtx = artIconEl.getContext('2d');
                if (artItem) LD.Sprites.drawItemIcon(aCtx, artItem, 64);
                else {
                    aCtx.clearRect(0, 0, 64, 64);
                    aCtx.strokeStyle = '#3e506e';
                    aCtx.lineWidth = 3;
                    aCtx.strokeRect(12, 12, 40, 40);
                }
            }
            if (artSlotEl) artSlotEl.disabled = LD.Engine.state.mode !== 'playing' || p.dead || !artItem;
        }

        const potCount = LD.Inventory.count('healing_potion') + LD.Inventory.count('greater_potion');
        document.getElementById('hudPotionCount').textContent = `Potions: ${potCount}`;
        const active = LD.Engine.state.mode === 'playing' && !p.dead;
        document.getElementById('hudWeaponSlot').disabled = !active;
        document.getElementById('hudPotionSlot').disabled = !active || potCount === 0;
        document.getElementById('hudResonatorSlot').disabled = !active;
    }

    function refreshMainMenu() {
        const hasSave = LD.SaveSystem.hasAnySave();
        const btnContinue = document.getElementById('btnContinue');
        const btnContinueSub = document.getElementById('btnContinueSub');
        const btnNewGame = document.getElementById('btnNewGame');
        const vault = document.getElementById('menuSaveVault');
        const badge = document.getElementById('menuSaveBadge');
        if (btnNewGame) btnNewGame.hidden = false;

        const latestId = LD.SaveSystem.getLatestSlot();
        const latestData = latestId ? LD.SaveSystem.readSlot(latestId) : null;
        if (btnContinue) {
            btnContinue.hidden = !hasSave;
            if (btnContinueSub && latestData) {
                const days = latestData.world?.dayRemaining ?? 7;
                btnContinueSub.textContent = `${latestData.regionName} · LV ${latestData.player.level} · ${days}d Left`;
            }
        }
        if (badge) {
            const count = LD.SaveSystem.SLOTS.filter(s => {
                const d = LD.SaveSystem.readSlot(s);
                return d && !d.corrupted;
            }).length;
            badge.textContent = `${count} / 4 WAYSTONES LIT`;
        }
        if (vault) {
            vault.innerHTML = '';
            for (const slotId of LD.SaveSystem.SLOTS) {
                const data = LD.SaveSystem.readSlot(slotId);
                const label = slotId === 'autosave' ? 'Autosave Waystone' : slotId.replace('_', ' ').toUpperCase();
                const card = document.createElement('div');
                card.className = `ld-save-card${data && !data.corrupted ? ' filled' : ''}`;
                if (data && !data.corrupted) {
                    const days = data.world?.dayRemaining ?? 7;
                    const spares = data.world?.spares ?? 0;
                    const kills = data.world?.kills ?? 0;
                    card.innerHTML = `
                        <div class="ld-save-meta">
                            <strong>${label}</strong>
                            <span>${data.regionName} · LV ${data.player.level} · ${days}d Left</span>
                            <small>★${spares} Spared · ✕${kills} Slain · ${new Date(data.savedAt).toLocaleDateString()}</small>
                        </div>
                        <button type="button" class="btn btn-small btn-solar">Load</button>`;
                    card.querySelector('button').onclick = () => {
                        LD.Audio.ensureContext();
                        if (LD.SaveSystem.load(slotId)) {
                            showGameUI();
                            LD.UI.toast(`Loaded ${label}`);
                        }
                    };
                } else {
                    card.innerHTML = `
                        <div class="ld-save-meta">
                            <strong>${label}</strong>
                            <span>${data?.corrupted ? 'Corrupted Crystal' : 'Unlit Waystone — Empty Slot'}</span>
                        </div>`;
                }
                vault.appendChild(card);
            }
        }
    }

    function showGameUI() {
        updateHUD();
        mainMenu.classList.add('hidden');
        hud.classList.remove('hidden');
        closeModal();
        LD.Engine.setMode('playing');
    }

    function showMainMenu() {
        hud.classList.add('hidden');
        mainMenu.classList.remove('hidden');
        closeModal();
        refreshMainMenu();
        LD.Audio.playMusic('menu');
    }

    function togglePanel(panelName) {
        if (activePanel === panelName) closeModal();
        else openPanel(panelName);
    }

    function openPause() {
        openPanel('pause');
    }

    function openPanel(panelName) {
        disposeCustomModal();
        activePanel = panelName;
        document.getElementById('modalContainer').dataset.panel = panelName;
        LD.Engine.setMode(panelName === 'pause' ? 'paused' : 'modal');
        modalBackdrop.classList.remove('hidden');
        renderTabs(panelName);
        renderPanelBody(panelName);
        if (!mainMenu.classList.contains('hidden')) {
            if (mainMenu.contains(document.activeElement)) menuTrigger = document.activeElement;
            mainMenu.inert = true;
            modalBody.scrollTop = 0;
            document.getElementById('btnCloseModal').focus();
        }
    }

    function closeModal() {
        const cb = customOnClose;
        if (activePanel === 'menu_quit') LD.Audio.playMusic('menu');
        customOnClose = null;
        activePanel = null;
        modalBackdrop.classList.add('hidden');
        mainMenu.inert = false;
        if (!mainMenu.classList.contains('hidden')) {
            refreshMainMenu();
            LD.Engine.setMode('menu');
            menuTrigger?.focus();
        } else if (LD.Engine.state.mode === 'modal' || LD.Engine.state.mode === 'paused') {
            LD.Engine.setMode('playing');
        }
        menuTrigger = null;
        if (cb) cb();
    }

    function openCustomModal(title, renderFn, onCloseFn = null) {
        disposeCustomModal();
        activePanel = 'custom';
        document.getElementById('modalContainer').dataset.panel = 'custom';
        customOnClose = onCloseFn;
        LD.Engine.setMode('modal');
        modalBackdrop.classList.remove('hidden');
        modalTabs.innerHTML = `<span style="font-weight:700;color:#f5b942">${title}</span>`;
        modalBody.innerHTML = '';
        renderFn(modalBody);
    }

    function disposeCustomModal() {
        const cleanup = customOnClose;
        customOnClose = null;
        if (cleanup) cleanup();
    }

    const GAME_TABS = [
        { id: 'inventory', label: 'Inventory' },
        { id: 'crafting',  label: 'Crafting' },
        { id: 'character', label: 'Character & Skills' },
        { id: 'map',       label: 'World Map' },
        { id: 'bestiary',  label: 'Bestiary' },
        { id: 'companions', label: 'Companions' },
        { id: 'quests',    label: 'Quests & Lore' },
        { id: 'hq',        label: 'Headquarters' },
        { id: 'saveload',  label: 'Save / Load' },
        { id: 'settings',  label: 'Settings' }
    ];

    function renderTabs(current) {
        modalTabs.innerHTML = '';
        if (current === 'pause') return;
        const titles = {
            credits: 'CREDITS', ending: 'LAST DAWN — EPILOGUE', death: 'FALLEN IN BATTLE',
            menu_load: 'NEW GAME / LOAD GAME', menu_settings: 'SETTINGS', menu_help: 'HELP',
            menu_achievements: 'ACHIEVEMENTS', menu_quit: 'SOLAR LABORATORY', menu_new: 'NEW GAME'
        };
        if (titles[current]) {
            const title = document.createElement('span');
            title.style.fontWeight = '700';
            title.style.color = 'var(--solar-gold)';
            title.textContent = titles[current];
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
        const pages = {
            inventory: ['Inventory', 'Relics, provisions and tools for the journey.', 'forgotten_lands'],
            crafting: ['Solar Forge', 'Shape salvaged fragments into something greater.', 'heart_of_sun'],
            character: ['The Wanderer', 'Equipment, abilities and the path you choose.', 'aetheris_landing'],
            map: ['Atlas of Aetheris', 'Follow the last light. Return to places you have discovered.', 'forgotten_lands'],
            bestiary: ['Field Journal', 'Creatures, weaknesses, recovered runes and hidden relics.', 'underground_kingdom'],
            companions: ['Friends of the Dawn', 'Grow your bond. Share stories. Call for help with V / B.', 'hq'],
            quests: ['Chronicle', 'Promises to keep. Secrets waiting in the ruins.', 'underground_kingdom'],
            hq: ['Headquarters', 'A refuge for every friend you bring home.', 'hq'],
            saveload: ['Waystones', 'Preserve your journey beneath the fading sun.', 'city_last_light'],
            menu_load: ['Waystones', 'Start a new journey or resume a saved game.', 'solar_lab'],
            menu_achievements: ['Achievements', 'Progress across all saves on this device.', 'solar_lab'],
            menu_help: ['Field guide', 'Repair the three lab systems, then use the terminal on the far right.', 'solar_lab'],
            settings: ['Settings', 'Tune the sound of your adventure. Review your controls.', 'solar_lab'],
            menu_settings: ['Settings', 'Tune the sound of your adventure. Review your controls.', 'solar_lab'],
            pause: ['A Moment of Rest', 'The world waits for your next step.', 'hq']
        };
        if (pages[panel] && panel !== 'pause') {
            const [title, description, region] = pages[panel];
            const heading = document.createElement('header');
            heading.className = 'panel-masthead';
            heading.style.backgroundImage = `url("${LD.Art.backgroundUrl(region)}")`;
            heading.innerHTML = `<span>LAST DAWN / ${panel.startsWith('menu_') ? 'THE JOURNEY AWAITS' : 'THE WANDERER\'S JOURNAL'}</span><h2>${title}</h2><p>${description}</p>`;
            modalBody.appendChild(heading);
        }
        if (panel === 'inventory') renderInventory();
        else if (panel === 'crafting') renderCrafting();
        else if (panel === 'character') renderCharacter();
        else if (panel === 'map') renderMap();
        else if (panel === 'bestiary') LD.ExplorationUI.renderBestiary(modalBody);
        else if (panel === 'companions') LD.ExplorationUI.renderCompanions(modalBody);
        else if (panel === 'quests') renderQuests();
        else if (panel === 'hq') renderHQ();
        else if (panel === 'saveload' || panel === 'menu_load') renderSaveLoad(panel === 'menu_load');
        else if (panel === 'settings' || panel === 'menu_settings') renderSettings();
        else if (panel === 'menu_achievements') renderAchievements();
        else if (panel === 'menu_help') renderHelp();
        else if (panel === 'menu_new') {
            modalBody.innerHTML = `
                <div class="card">
                    <h3>Start a new game?</h3>
                    <p>This will replace the autosave. Your three manual save slots will stay intact.</p>
                    <button class="btn btn-solar" id="btnConfirmNew">Start New Game</button>
                    <button class="btn" id="btnCancelNew">Cancel</button>
                </div>`;
            document.getElementById('btnConfirmNew').onclick = LD.startNewGame;
            document.getElementById('btnCancelNew').onclick = () => openPanel('menu_load');
        }
        else if (panel === 'menu_quit') {
            LD.Audio.stopMusic();
            modalBody.innerHTML = `
                <div class="card">
                    <h3>Laboratory offline</h3>
                    <p>You can close this tab now. Your saved games will stay on this device.</p>
                    <button class="btn btn-primary" id="btnReturnMenu">Return to Menu</button>
                </div>`;
            document.getElementById('btnReturnMenu').onclick = closeModal;
        }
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
                    ${(tmpl.type === 'equipment' || tmpl.type === 'artifact') ? `<button class="btn btn-small btn-primary" data-act="equip">Equip</button>` : ''}
                    ${tmpl.type === 'consumable' ? `<button class="btn btn-small btn-primary" data-act="use">Use</button>` : ''}
                    ${tmpl.type === 'lootbox' ? `<button class="btn btn-small btn-solar" data-act="use">Open Box</button>` : ''}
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

    function renderCrafting() {
        const inv = LD.Inventory;
        const head = document.createElement('div');
        head.style.marginBottom = '12px';
        head.innerHTML = `<b>Crafting Bench & Artifact Forge</b> · Solar Shards: <span style="color:#f5b942">${inv.shards}</span>`;
        modalBody.appendChild(head);

        for (const rec of LD.RECIPES) {
            const out = LD.Items.get(rec.output);
            if (!out) continue;
            const shardCost = LD.Crafting.getShardCost(rec);
            const ok = LD.Crafting.canCraft(rec);
            const matStr = Object.entries(rec.mats || {}).map(([mid, q]) => {
                const m = LD.Items.get(mid);
                const have = inv.count(mid);
                return `<span style="color:${have >= q ? '#4ade80' : '#fb7185'}">${m ? m.name : mid} (${have}/${q})</span>`;
            }).join(' · ');

            const row = document.createElement('div');
            row.className = 'item-row';
            row.innerHTML = `
                <div style="display:flex;align-items:center;gap:10px;">
                    <canvas width="32" height="32" class="craft-icon-cv"></canvas>
                    <div>
                        <div class="rarity-${out.rarity}" style="font-weight:700">${out.name}${rec.qty > 1 ? ' x' + rec.qty : ''} <span class="small-note">(${out.type})</span></div>
                        <div class="small-note">${LD.Items.formatStats(out)}</div>
                        <div class="small-note">Cost: <span style="color:${inv.shards >= shardCost ? '#facc15' : '#fb7185'}">${shardCost} Shards</span>${matStr ? ' · ' + matStr : ''}</div>
                    </div>
                </div>
                <button class="btn btn-small btn-solar" ${ok ? '' : 'disabled'}>Craft</button>`;
            modalBody.appendChild(row);
            const cv = row.querySelector('.craft-icon-cv').getContext('2d');
            LD.Sprites.drawItemIcon(cv, out, 32);
            row.querySelector('button').onclick = () => {
                if (LD.Crafting.craft(rec.id)) renderCrafting();
            };
        }
    }

    function renderCharacter() {
        const p = LD.Player;
        const eq = LD.Inventory.equipped;
        const wrap = document.createElement('div');
        wrap.className = 'grid-2';

        // Left: Equipment + 4 Artifacts + Synergies + Stats
        const left = document.createElement('div');
        left.className = 'card';
        left.innerHTML = `<h3>Equipped Gear & 4 Artifact Slots</h3>`;
        for (const slot of LD.Inventory.SLOTS) {
            const it = eq[slot] ? LD.Items.get(eq[slot]) : null;
            const isArt = slot.startsWith('artifact');
            const tier = isArt && it ? LD.Inventory.getArtifactTier(it.id) : null;
            const upgCost = isArt && it && LD.Artifacts ? LD.Artifacts.getUpgradeCost(it.id) : null;
            const line = document.createElement('div');
            line.className = 'stat-line';
            line.innerHTML = `<span style="text-transform:capitalize;color:#9aa3bd">${slot}${isArt && LD.Inventory.state.activeArtifactSlot === slot ? ' ★' : ''}</span>
                <span class="${it ? 'rarity-' + it.rarity : ''}">${it ? it.name + (tier ? ` (T${tier})` : '') : 'Empty'}</span>`;
            if (upgCost) {
                const upgBtn = document.createElement('button');
                upgBtn.className = 'btn btn-small btn-solar';
                upgBtn.style.marginLeft = '6px';
                upgBtn.textContent = `▲ T${upgCost.tier + 1} (${upgCost.shards}◆)`;
                upgBtn.onclick = () => { if (LD.Artifacts.upgradeArtifact(it.id)) renderCharacter(); };
                line.appendChild(upgBtn);
            }
            left.appendChild(line);
        }
        const syns = LD.Inventory.getActiveSynergies ? LD.Inventory.getActiveSynergies() : [];
        if (syns.length) {
            const synBox = document.createElement('div');
            synBox.style.marginTop = '10px';
            synBox.innerHTML = `<h4 style="color:#facc15;margin-bottom:4px">✦ Active Artifact Synergies</h4>` +
                syns.map(s => `<div class="small-note"><b style="color:#fde047">${s.name}:</b> ${s.desc}</div>`).join('');
            left.appendChild(synBox);
        }
        const moveNames = { double_jump: 'Double Jump', wall_jump: 'Wall Jump', wall_climb: 'Wall Climb', crystal_dash: 'Crystal Dash [X]', shadow_dash: 'Shadow Dash', super_jump: 'Super Jump [W+Space]' };
        const unlockedMove = (p.unlockedMovement || []).map(id => moveNames[id] || id);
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
            <h4 style="margin-top:14px">Parkour & Traversal</h4>
            <div class="small-note">${unlockedMove.length ? unlockedMove.join(' · ') : 'Seek Ancient Ability Shrines across Aetheris.'}</div>
        `;

        // Right: Skill Tree & Solar Resonator
        const right = document.createElement('div');
        right.className = 'card';
        right.innerHTML = `<h3>Skill Points: <span style="color:#f5b942">${p.skillPoints}</span> · Shards: <span style="color:#f5b942">${LD.Inventory.shards}</span></h3>`;

        const skillDefs = [
            { id: 'vigor', name: 'Solar Vigor', desc: '+35 Max HP per rank (Max 5)' },
            { id: 'mastery', name: 'Blade Mastery', desc: '+7 ATK & +4% Crit per rank (Max 5)' },
            { id: 'resonatorFlow', name: 'Resonator Flow', desc: '+30 Max Solar & +6% Ability DMG per rank (Max 5)' },
            { id: 'ironWill', name: 'Bastion Guard', desc: '+5 DEF per rank (Max 5)' }
        ];
        for (const sk of skillDefs) {
            const rank = p.skills[sk.id] || 0;
            const shardCost = p.getSkillUpgradeCost(sk.id);
            const maxed = shardCost === null;
            const canBuy = !maxed && p.skillPoints > 0 && LD.Inventory.shards >= shardCost;
            const row = document.createElement('div');
            row.className = 'item-row';
            row.innerHTML = `<div><b>${sk.name} (Rank ${rank}/${p.SKILL_MAX_RANK})</b><div class="small-note">${sk.desc}</div></div>
                             <button class="btn btn-small btn-solar" ${canBuy ? '' : 'disabled'}>${maxed ? 'MAX' : `+1 (${shardCost}◆)`}</button>`;
            row.querySelector('button').onclick = () => { if (p.upgradeSkill(sk.id)) renderCharacter(); };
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
        LD.ExplorationUI.renderMap(modalBody);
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
        loreCol.innerHTML = `<h3>Journey Stats & Boss Fate</h3>`;
        const flags = LD.World.state.flags;
        const w = LD.World.state;
        loreCol.innerHTML += `
            <div class="stat-line"><span>Spared / Killed</span><span><b style="color:#4ade80">${w.spares} Spared</b> · <b style="color:#fb7185">${w.kills} Killed</b></span></div>
            <div class="stat-line"><span>Puzzles Solved</span><span>${w.puzzlesSolved}</span></div>
            <div class="stat-line"><span>Companions</span><span>${w.companions.length ? w.companions.join(', ') : 'None yet'}</span></div>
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
        for (const quest of activeList) {
            const button = document.createElement('button');button.className = 'btn btn-small quest-track';
            const tracked = LD.Journal.state().trackedQuest === quest.id;
            button.textContent = (tracked ? 'Stop tracking: ' : 'Track on map: ') + (LD.QUESTS[quest.id]?.title || quest.id);
            button.setAttribute('aria-pressed', String(tracked));
            button.onclick = () => {LD.Journal.track(tracked ? null : quest.id);openPanel('quests');};qCol.appendChild(button);
        }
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

    function renderAchievements() {
        const saves = LD.SaveSystem.SLOTS.map(LD.SaveSystem.readSlot).filter(data => data && !data.corrupted);
        const goals = [
            ['Salvager', 'Open a chest.', s => s.world.openedChests?.length > 0],
            ['Signal recovered', 'Read the laboratory telemetry log.', s => s.inventory.documents?.includes('doc_lab_warning')],
            ['Systems online', 'Repair all three laboratory systems.', s => LD.REGIONS.solar_lab.mechanisms.every(m => s.world.flags?.[m.flag])],
            ['Escape pod', 'Leave the solar laboratory.', s => s.quests?.completed?.includes('q_lab_escape')],
            ['A second chance', 'Spare an enemy.', s => s.world.spares > 0],
            ['Stronger together', 'Recruit a companion.', s => s.world.companions?.length > 0]
        ];
        for (const [name, description, earned] of goals) {
            const row = document.createElement('div');
            row.className = 'item-row';
            row.innerHTML = `<div><b>${name}</b><div class="small-note">${description}</div></div>
                ${saves.some(earned) ? '<strong>Unlocked</strong>' : '<span class="small-note">Locked</span>'}`;
            modalBody.appendChild(row);
        }
    }

    function renderHelp() {
        modalBody.insertAdjacentHTML('beforeend', `
            <div class="card">
                <p>Continue starts your first journey or loads the most recent save. Use the three blue bars to choose a different save or start over.</p>
                <p>Jump onto each platform and press E beside the console. Press Esc to pause or close a panel.</p>
                <button class="btn btn-primary" id="btnHelpLoad">New Game / Load Game</button>
                <button class="btn" id="btnCredits">Credits</button>
                ${controlsGuide()}
            </div>`);
        document.getElementById('btnHelpLoad').onclick = () => openPanel('menu_load');
        document.getElementById('btnCredits').onclick = () => openPanel('credits');
    }

    function renderSaveLoad(isMenuLoad) {
        if (isMenuLoad) {
            const start = document.createElement('button');
            start.className = 'btn btn-solar';
            start.id = 'btnStartOver';
            start.textContent = 'New Game';
            start.onclick = () => LD.SaveSystem.readSlot('autosave') ? openPanel('menu_new') : LD.startNewGame();
            modalBody.appendChild(start);
        } else {
            const info = document.createElement('p');
            info.className = 'small-note';
            info.textContent = 'Save or load your journey across 3 manual slots or the latest autosave.';
            modalBody.appendChild(info);
        }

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
                renderPanelBody(activePanel);
            };
            const lb = row.querySelector('[data-act="load"]');
            if (lb) lb.onclick = () => {
                if (LD.SaveSystem.load(slotId)) {
                    showGameUI();
                    LD.UI.toast(`Loaded ${label}`);
                }
            };
            const db = row.querySelector('[data-act="del"]');
            if (db) db.onclick = () => { LD.SaveSystem.removeSlot(slotId); renderPanelBody(activePanel); };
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
            ${controlsGuide()}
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

    function controlsGuide() {
        return `
            <h4 style="margin-top:16px">Key Controls</h4>
            <div class="stat-line"><span>Move / Up / Down</span><span>A / D · W / S (or Arrows)</span></div>
            <div class="stat-line"><span>Jump / Super Jump</span><span>SPACE · W + SPACE</span></div>
            <div class="stat-line"><span>Interact / Potion / Weapon</span><span>E / H / R</span></div>
            <div class="stat-line"><span>Dodge / Air Dash / Crystal Dash</span><span>SHIFT / X (Hold)</span></div>
            <div class="stat-line"><span>Light / Heavy / Special / Air Spin</span><span>J / K / L (Mid-Air L)</span></div>
            <div class="stat-line"><span>Up-Slash / Pogo Bounce / Ground Slam</span><span>W+J / Air S+J / Air S+K</span></div>
            <div class="stat-line"><span>Talk / ACT / Spare Enemy or Boss</span><span>T</span></div>
            <div class="stat-line"><span>Block &amp; Timed Parry / Reflect</span><span>F</span></div>
            <div class="stat-line"><span>Solar Resonator / Select (1-6)</span><span>Q / 1-6</span></div>
            <div class="stat-line"><span>Active Artifact / Cycle Artifact</span><span>G / U</span></div>
            <div class="stat-line"><span>Inventory / Gear / Map / Quests</span><span>I / C / M / TAB</span></div>
            <div class="stat-line"><span>Companions / Bestiary</span><span>O / N</span></div>
            <div class="stat-line"><span>Pip Mend / Bzz-7 Scan</span><span>V / B</span></div>
            <div class="stat-line"><span>Charge / Riposte / Dawn Cleave</span><span>Hold K / Parry→J / J,J,K</span></div>`;
    }

    function renderPause() {
        const w = LD.World.state;
        const p = LD.Player;
        const reg = w.region || { id: 'solar_lab', name: 'Solar Laboratory', subtitle: 'Countdown Sector', landmark: 'Containment Wing' };
        const bgUrl = LD.Art.backgroundUrl(reg.id);
        const wItem = LD.Combat.getWeaponItem();
        const activeArt = LD.Artifacts ? LD.Artifacts.getEquippedActive()?.item : null;
        const syns = LD.Inventory.getActiveSynergies ? LD.Inventory.getActiveSynergies() : [];
        const pathLabel = w.kills === 0 && w.spares > 0 ? '★ Path of Pure Mercy'
            : w.spares === 0 && w.kills > 2 ? '✕ Path of Burning Ash'
            : '◈ Walking the Twilight Balance';
        const pathColor = w.kills === 0 && w.spares > 0 ? '#54d68c' : w.spares === 0 && w.kills > 2 ? '#fb7185' : '#ffce6a';
        const quotes = {
            solar_lab: '"Repair the relays. Remember why Asterion built a cage out of starlight."',
            aetheris_landing: '"Even on an alien shore, kindness wakes allies where blades leave silence."',
            hq: '"Beneath broken solar panels, the survivors keep an ember of hope alive."',
            forgotten_lands: '"Stone guardians still salute the banners of a sunken crown."',
            ashen_desert: '"Phoenix ash remembers both destruction and rebirth."',
            the_abyss: '"Before the Forged Star burned, Void and Light shared the same sky."',
            heart_of_sun: '"Every soul you spared or struck stands beside you at the Containment Console."'
        };
        const loreQuote = quotes[reg.id] || '"Each realm holds a key to the Dying Sun—and to what sleeps within."';

        modalBody.innerHTML = `
            <div class="ld-pause-sanctum">
                <header class="ld-pause-banner" style="background-image:url('${bgUrl}')">
                    <div class="ld-pause-banner-inner">
                        <div>
                            <span class="ld-eyebrow">RESONATOR WAYSTONE · JOURNEY PAUSED</span>
                            <h2>${reg.name}</h2>
                            <p>${reg.subtitle}${reg.landmark ? ' · Landmark: ' + reg.landmark : ''}</p>
                        </div>
                        <div class="ld-pause-countdown">
                            <div class="ld-day-pill">${w.dayRemaining} DAY${w.dayRemaining === 1 ? '' : 'S'} LEFT</div>
                            <div class="small-note">Instability: <b style="color:#ff8ea1">${w.corruption}%</b></div>
                        </div>
                    </div>
                </header>

                <div class="ld-pause-grid">
                    <nav class="ld-pause-actions card" aria-label="Pause commands">
                        <h3>Sanctum Commands</h3>
                        <button class="ld-pause-btn ld-pause-resume" id="pResume">▶ Resume Journey <kbd>Esc</kbd></button>
                        <button class="ld-pause-btn" id="pSave">◈ Save / Load Waystones</button>
                        <button class="ld-pause-btn" id="pChar">✦ Wanderer, Gear &amp; 32 Artifacts <kbd>C</kbd></button>
                        <button class="ld-pause-btn" id="pMap">⚑ Atlas of Aetheris (16 Realms) <kbd>M</kbd></button>
                        <button class="ld-pause-btn" id="pQuests">★ Chronicle &amp; Quests <kbd>Tab</kbd></button>
                        <button class="ld-pause-btn" id="pSettings">⚙ Settings &amp; Controls</button>
                        <button class="ld-pause-btn ld-pause-quit" id="pMenu">⏻ Return to Title Screen</button>
                    </nav>

                    <aside class="ld-pause-chronicle card">
                        <h3>Wanderer Telemetry</h3>
                        <div class="ld-alignment-banner" style="border-color:${pathColor};color:${pathColor}">${pathLabel}</div>
                        <div class="stat-line"><span>Wanderer Level</span><span>LV ${p.level} · ${LD.Inventory.shards} Shards</span></div>
                        <div class="stat-line"><span>Vitality / Solar</span><span>${Math.ceil(p.hp)}/${p.maxHp} HP · ${Math.floor(p.solar)}/${p.maxSolar} Solar</span></div>
                        <div class="stat-line"><span>Armed Weapon</span><span>${wItem.name}</span></div>
                        <div class="stat-line"><span>Active Artifact [G]</span><span>${activeArt ? activeArt.name : 'None'}</span></div>
                        <div class="stat-line"><span>Foes Spared / Slain</span><span>★${w.spares} Spared · ✕${w.kills} Slain</span></div>
                        <div class="stat-line"><span>Puzzles &amp; Allies</span><span>${w.puzzlesSolved} Puzzles · ${w.companions.length} Companions</span></div>
                        <div class="stat-line"><span>Parkour Unlocked</span><span>${(p.unlockedMovement || []).length} / 6 Shrines</span></div>
                        ${syns.length ? `<div class="small-note" style="margin-top:8px;color:#fde047">✦ Synergies: ${syns.map(s => s.name).join(', ')}</div>` : ''}
                        <blockquote class="ld-pause-quote">${loreQuote}</blockquote>
                    </aside>
                </div>
            </div>`;
        document.getElementById('pResume').onclick = () => closeModal();
        document.getElementById('pSave').onclick = () => openPanel('saveload');
        document.getElementById('pChar').onclick = () => openPanel('character');
        document.getElementById('pMap').onclick = () => openPanel('map');
        document.getElementById('pQuests').onclick = () => openPanel('quests');
        document.getElementById('pSettings').onclick = () => openPanel('settings');
        document.getElementById('pMenu').onclick = () => showMainMenu();
        document.getElementById('pResume').focus();
    }

    function renderCredits() {
        modalBody.innerHTML = `
            <div class="card">
                <h3>LAST DAWN</h3>
                <p>An original atmospheric 2D Action RPG built entirely with HTML5 Canvas, CSS3, ES6+ JavaScript, Web Audio API, and localStorage.</p>
                <p class="small-note">Animated pixel-art characters, illustrated pixel landscapes, an adaptive synthesized soundtrack, Headquarters restoration, 7 weapon classes, 6 Solar Resonator powers and multi-phase bosses with relationship outcomes.</p>
                <p class="small-note">Solar Laboratory menu and background supplied for LAST DAWN. Additional artwork generated with ImageGen. Interface font by Peter Hull (VT323, SIL Open Font License).</p>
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
                    <button class="btn btn-solar" id="btnRespawnWaystone">Return to Last Waystone</button>
                    <button class="btn" id="btnLoadDeath">Load Last Save</button>
                </div>
            </div>
        `;
        document.getElementById('btnRespawnWaystone').onclick = () => {
            const checkpoint = LD.World.state.lastWaystone;
            LD.Player.fullRestore();
            const regionId = checkpoint?.regionId || LD.World.state.currentRegionId;
            const spawnX = checkpoint ? Math.max(30, checkpoint.x - 16) : LD.World.region?.spawn.x;
            LD.World.loadRegion(regionId, spawnX);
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
        document.getElementById('modalContainer').dataset.panel = 'ending';
        modalBackdrop.classList.remove('hidden');
        renderTabs('ending');

        const ENDINGS = {
            good: {
                title: 'GOOD ENDING — A NEW DAWN (TRUE PACIFIST)',
                color: '#54d68c',
                text: 'You spared every creature and guardian you encountered! Pip, Bzz-7, Argos, Solara, and Nyx unite around your Solar Resonator, weaving their light and shadow into the fractured Sun. Instead of exploding on Day 7, the star heals into a warm, peaceful dawn across both worlds!'
            },
            neutral: {
                title: 'NEUTRAL ENDING — ASHES OF TOMORROW',
                color: '#5aa9ff',
                text: 'Some foes fell to your blade while others were shown mercy. With partial allies and salvaged relays, you shield Planet Aetheris from the worst of the solar shockwave—humanity and its new neighbors survive, though the sky carries scars of your mixed choices.'
            },
            bad: {
                title: 'BAD ENDING — THE LAST DAY (PATH OF RUIN)',
                color: '#e95b68',
                text: 'You slew every creature and guardian in your path, claiming their weapons while silencing every voice. Alone at the Heart of the Sun without harmony to mend it, the unstable core detonates—leaving only silence, ash, and empty victory.'
            }
        };

        const ed = ENDINGS[endingKey] || ENDINGS.neutral;
        const w = LD.World.state;
        const flags = w.flags;
        const originNote = flags.knows_true_origin
            ? '<p style="color:#facc15;font-size:0.86rem">✦ TRUE ORIGIN DISCOVERED: You uncovered the Architects\' Cipher—knowing the Sun was a stellar cage around the First Devourer.</p>'
            : '';
        modalBody.innerHTML = `
            <div class="card" style="text-align:center;padding:24px">
                <h2 style="color:${ed.color};margin-top:0">${ed.title}</h2>
                <p style="line-height:1.65;font-size:1rem">${ed.text}</p>
                ${originNote}
                <div class="small-note" style="margin:16px 0">
                    Spared: ${w.spares} · Killed: ${w.kills} · Puzzles Solved: ${w.puzzlesSolved} · Companions: ${w.companions.join(', ') || 'None'}<br/>
                    Argos: ${flags.argos_outcome || 'Unresolved'} · Solara: ${flags.solara_outcome || 'Unresolved'} · Nyx: ${flags.nyx_outcome || 'Unresolved'}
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
    document.getElementById('btnHudPause').onclick = () => {
        if (LD.Engine.state.mode === 'playing' && !LD.Player.dead) openPause();
    };
    const talkBtn = document.getElementById('btnHudTalk');
    if (talkBtn) {
        talkBtn.onclick = () => {
            if (LD.Engine.state.mode !== 'playing') return;
            if (!LD.Bosses.openTalk() && !LD.Enemies.openTalkNearest()) {
                toast('Move closer to an enemy or boss and press [T] to Talk!');
            }
        };
    }
    document.querySelectorAll('.hud-btn[data-panel]').forEach(btn => {
        btn.onclick = () => {
            if (LD.Engine.state.mode === 'playing' && !LD.Player.dead) openPanel(btn.dataset.panel);
        };
    });
    document.getElementById('hudWeaponSlot').onclick = () => {
        if (LD.Engine.state.mode === 'playing' && !LD.Player.dead) LD.Inventory.cycleWeapon();
    };
    document.getElementById('hudPotionSlot').onclick = () => LD.Player.useQuickPotion();
    document.getElementById('hudResonatorSlot').onclick = () => LD.Player.castResonator();
    const artSlotBtn = document.getElementById('hudArtifactSlot');
    if (artSlotBtn) artSlotBtn.onclick = () => { if (LD.Artifacts && LD.Engine.state.mode === 'playing') LD.Artifacts.useActive(); };

    return {
        toast,
        showRegionBanner,
        setInteractPrompt,
        updateBossHUD,
        updateHUD,
        refreshMainMenu,
        showGameUI,
        showMainMenu,
        togglePanel,
        openPanel,
        openCustomModal,
        openPause,
        closeModal,
        openDeathModal,
        showEnding
    };
})();
