window.LD = window.LD || {};
LD.ExplorationUI = (() => {
    const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    function root(body, className = '') { const node = document.createElement('section');node.className = className;body.appendChild(node);return node; }
    function portrait(node, sprite) {
        const canvas = document.createElement('canvas');canvas.width = canvas.height = 96;canvas.className = 'journal-portrait';
        const ctx = canvas.getContext('2d');ctx.imageSmoothingEnabled = false;ctx.drawImage(sprite, 0, 0, 96, 96);node.prepend(canvas);
    }
    function renderMap(body) {
        const wrap = root(body, 'exploration-map');
        let selectedRegion = LD.World.state.currentRegionId;
        const filters = new Set(['quest', 'portal', 'chest', 'sites', 'unvisited']);
        function draw() {
            wrap.innerHTML = '';
            const reg = LD.REGIONS[selectedRegion], w = LD.World.state;
            const section = document.createElement('div');section.className = 'card regional-atlas';
            const weather = LD.Weather.conditions(selectedRegion, w.stormTimer);
            section.innerHTML = `<h3>${escape(reg.name)}</h3><p class="small-note">${escape(weather.kind)} · Select a marker to inspect it. Gold stars show unfinished quest objectives.</p>`;
            const bar = document.createElement('div');bar.className = 'map-filters';
            for (const [id, label] of [['quest', 'Quest'], ['portal', 'Portals'], ['chest', 'Chests'], ['sites', 'Runes & people'], ['unvisited', 'Unvisited ?']]) {
                const button = document.createElement('button');button.className = 'btn btn-small';button.textContent = label;
                button.setAttribute('aria-pressed', String(filters.has(id)));
                button.onclick = () => { filters.has(id) ? filters.delete(id) : filters.add(id);draw(); };bar.appendChild(button);
            }
            section.appendChild(bar);
            const map = document.createElement('div');map.className = 'region-map';map.setAttribute('aria-label', reg.name + ' regional map');
            map.style.backgroundImage = `linear-gradient(#0b162a88,#0b162acc),url("${LD.Art.backgroundUrl(selectedRegion)}")`;
            for (const pl of reg.platforms) {
                const platform = document.createElement('span');platform.className = 'map-platform';
                Object.assign(platform.style, { left: pl.x / reg.width * 100 + '%', top: pl.y / reg.height * 100 + '%', width: pl.w / reg.width * 100 + '%' });map.appendChild(platform);
            }
            const detail = document.createElement('p');detail.className = 'map-marker-detail small-note';detail.textContent = 'P Portal · C Chest · R Rune · L Lore · N Person · ? Unvisited · @ You';
            for (const point of [...LD.Journal.points(selectedRegion), ...LD.Journal.objectiveTargets(selectedRegion)]) {
                const category = ['quest', 'portal', 'chest'].includes(point.kind) ? point.kind : 'sites';
                if (!filters.has(category) || (!point.discovered && !filters.has('unvisited'))) continue;
                const marker = document.createElement('button');marker.type = 'button';
                marker.className = `map-marker marker-${point.kind}${point.complete ? ' complete' : ''}${point.discovered ? '' : ' unvisited'}`;
                marker.style.left = Math.max(2, Math.min(98, point.x / reg.width * 100)) + '%';
                marker.style.top = Math.max(5, Math.min(91, point.y / reg.height * 100)) + '%';
                marker.textContent = !point.discovered ? '?' : point.kind === 'quest' ? '*' : ({portal:'P',chest:'C',mechanism:'R',lore:'L',npc:'N'}[point.kind] || '?');
                const text = point.discovered ? point.label + (point.complete ? ' — completed' : point.locked ? ' — locked: resolve its gate requirement' : '') : 'Unvisited location — approach it to identify';
                marker.title = text;marker.setAttribute('aria-label', text);
                marker.onclick = () => {detail.textContent = text;};map.appendChild(marker);
            }
            if (selectedRegion === w.currentRegionId) {
                const player = document.createElement('span');player.className = 'map-marker marker-player';player.textContent = '@';player.title = 'You are here';
                player.style.left = (LD.Player.x + LD.Player.w / 2) / reg.width * 100 + '%';player.style.top = (LD.Player.y + LD.Player.h) / reg.height * 100 + '%';map.appendChild(player);
            }
            section.append(map, detail);wrap.appendChild(section);
            const grid = document.createElement('div');grid.className = 'grid-3';
            for (const region of Object.values(LD.REGIONS)) {
                const unlocked = w.unlockedRegions.includes(region.id), current = region.id === w.currentRegionId;
                const points = LD.Journal.points(region.id), known = points.filter(p => p.discovered).length;
                const card = document.createElement('div');card.className = `card map-card${unlocked ? '' : ' locked'}${current ? ' current' : ''}`;
                card.innerHTML = `<img class="map-preview" src="${LD.Art.backgroundUrl(region.id)}" alt="" loading="lazy"><h4>${escape(region.name)}</h4>
                    <p class="small-note">${unlocked ? `${known}/${points.length} locations identified` : 'Unvisited region'} · ${LD.Journal.objectiveTargets(region.id).length} quest goals</p>`;
                const inspect = document.createElement('button');inspect.className = 'btn btn-small';inspect.textContent = 'Inspect';inspect.disabled = !unlocked;
                inspect.onclick = () => {selectedRegion = region.id;draw();};card.appendChild(inspect);
                const travel = document.createElement('button');travel.className = 'btn btn-small btn-primary';travel.textContent = current ? 'Here' : 'Fast Travel';
                travel.disabled = !unlocked || current || !!LD.Bosses.active || LD.Player.dead;
                travel.onclick = () => {LD.UI.closeModal();LD.World.loadRegion(region.id);};card.appendChild(travel);grid.appendChild(card);
            }
            wrap.appendChild(grid);
        }
        draw();
    }
    function renderBestiary(body) {
        const wrap = root(body, 'journal-collection'), entries = LD.Journal.state().creatures;
        const filter = document.createElement('input');filter.type = 'search';filter.placeholder = 'Search discovered creatures';filter.setAttribute('aria-label', 'Search bestiary');
        wrap.appendChild(filter);
        const grid = document.createElement('div');grid.className = 'grid-3';wrap.appendChild(grid);
        function draw() {
            grid.innerHTML = '';
            const catalogue = { ...LD.Enemies.catalogue, ...LD.Bosses.catalogue };
            for (const [id, info] of Object.entries(catalogue)) {
                if (!entries[id] || !info.name.toLowerCase().includes(filter.value.toLowerCase())) continue;
                const enemy = !!LD.Enemies.catalogue[id], tactic = LD.EnemyTactics.profile(id), entry = entries[id];
                const card = document.createElement('article');card.className = 'card creature-entry';
                card.innerHTML = `<h4>${escape(info.name)}</h4><p class="small-note">Defeated: ${entry.kills} · Spared: ${entry.spares}</p>
                    <p class="small-note">${escape(enemy ? tactic.attack : 'Multi-phase guardian — watch its warning ring.')}</p>
                    <p class="weakness-note">${escape(enemy ? tactic.hint : 'Adapt to each phase, or use Talk to seek peace.')}</p>`;
                portrait(card, enemy ? LD.Sprites.getEnemySprite(id, 0) : LD.Sprites.getBossSprite(id, 1, 0));grid.appendChild(card);
            }
            if (!grid.children.length) grid.innerHTML = '<p class="small-note">No matching encounters yet. Meet creatures to record their behavior.</p>';
        }
        filter.oninput = draw;draw();
        const w = LD.World.state, collection = document.createElement('div');collection.className = 'grid-2 collection-sections';
        const runes = Object.values(LD.REGIONS).flatMap(reg => reg.mechanisms).filter(m => w.activatedMechanisms.includes(m.id));
        const documents = LD.Inventory.documents.map(id => LD.ITEMS[id]).filter(Boolean);
        const secrets = Object.values(LD.REGIONS).flatMap(reg => reg.chests.filter(ch => ch.isSecret && w.openedChests.includes(ch.id)).map(() => reg.name + ' — hidden cache'));
        const sections = [ ['Recovered runes', runes.map(m => m.puzzleTitle || m.label)], ['Architect documents', documents.map(doc => doc.name)], ['Secret caches found', secrets] ];
        for (const [title, items] of sections) {
            const card = document.createElement('article');card.className = 'card';
            card.innerHTML = `<h3>${title} (${items.length})</h3>${items.length ? items.map(item => `<p class="small-note">${escape(item)}</p>`).join('') : '<p class="small-note">Keep exploring to fill this collection.</p>'}`;
            collection.appendChild(card);
        }
        wrap.appendChild(collection);
    }
    function renderCompanions(body) {
        const wrap = root(body, 'grid-2 companion-roster');
        for (const [id, info] of Object.entries(LD.COMPANION_INFO)) {
            const recruited = LD.World.state.companions.includes(id), card = document.createElement('article');card.className = 'card';
            if (!recruited) {
                card.innerHTML = `<h3>${info.name}</h3><p class="small-note">Meet this traveler on Aetheris. Talk and Spare to recruit a friend.</p>`;
            } else {
                const entry = LD.Companions.entry(id), level = LD.Companions.level(id), quest = LD.Quests.state.active[info.quest];
                card.innerHTML = `<h3>${info.name} · Bond ${level}/3</h3><p class="small-note">Bond XP: ${entry.xp}${level < 3 ? ` / ${level === 1 ? 60 : 180}` : ' · MAX'}</p>
                    <h4>[${info.key}] ${info.ability}</h4><p>${escape(info.desc)}</p><p class="small-note">${entry.cooldown > 0 ? `Ready in ${Math.ceil(entry.cooldown)}s` : 'Ready to assist in the world'} · Assists: ${entry.assists}</p>
                    <h4>${escape(LD.QUESTS[info.quest].title)}</h4><p class="small-note">${LD.Quests.state.completed.includes(info.quest) ? 'Completed — companion ability enhanced!' : escape(LD.QUESTS[info.quest].desc)}</p>`;
                if (quest) for (const objective of LD.QUESTS[info.quest].objectives) {
                    const line = document.createElement('p');line.className = 'small-note';line.textContent = `${objective.text}: ${quest.progress[objective.id] || 0}/${objective.target}`;card.appendChild(line);
                }
                const talk = document.createElement('button');talk.className = 'btn btn-primary';talk.textContent = 'Talk';talk.onclick = () => LD.Companions.openTalk(id);card.appendChild(talk);
            }
            portrait(card, LD.Sprites.getEnemySprite(info.sprite, 0));wrap.appendChild(card);
        }
        const note = document.createElement('p');note.className = 'small-note';note.textContent = 'Bond grows through exploration puzzles and resolved encounters. V: Pip mend · B: Bzz-7 scan. Assists never deal damage.';body.appendChild(note);
    }
    return { renderMap, renderBestiary, renderCompanions };
})();
