/*
 * SpeakiRPG Desktop / SpeakiMod+
 * Copyright (C) 2026 DJTOMATO (and contributors, where applicable)
 * Repository: https://github.com/DJTOMATO/SpeakiRPG
 *
 * Licensed under the GNU General Public License v3.0 (GPL-3.0).
 * See the LICENSE file in the repository root for full terms.
 *
 * Attribution & Distribution Notice:
 * - Retain this copyright and origin header and credit SpeakiRPG Desktop /
 *   SpeakiMod+ (DJTOMATO) in copies or derivative works.
 * - Under GPL-3.0, distributed modifications must remain licensed under
 *   GPL-3.0 with corresponding source availability.
 * - Provided "AS IS", without warranty of any kind, express or implied.
 */
function mountSpkSnowmanGallery(root, { base, voter, canCollect, setCollect, nativePreview, initial, discussion, ensureArchived } = {}) {
	const { readLocal, writeLocal, request, unpack, paintTile, paintModel, cleanName } = spkSnowmanGallery;
	const cacheKey = 'spkmod_snowman_gallery_v1';
	const cache = readLocal(cacheKey, { pages: {}, designs: {}, hearts: {} });
	const date = time => new Intl.DateTimeFormat(spkmodLang, { dateStyle: 'medium' }).format(time);
	let page = 0, creator = '', order = 'new', listVersion = 0, detailVersion = 0;
	let disposePreview;
	const label = (key, fallback, ...args) => key ? tCustom(`snowman_${key}`,
		args.reduce((text, arg, i) => text.replaceAll(`{${i}}`, arg), fallback), ...args) : '';
	function localized(node, key, fallback, args = [], attr) {
		const updates = node.spkSnowLabels ||= new Map();
		node.dataset.spkSnowLabel = '';
		const apply = () => {
			const text = label(key, fallback, ...args.map(arg => typeof arg === 'function' ? arg() : arg));
			if (attr) node.setAttribute(attr, text);
			else node.textContent = text;
		};
		updates.set(attr || 'text', apply);
		apply();
		return node;
	}
	const renderLanguage = () => root.querySelectorAll('[data-spk-snow-label]').forEach(node => node.spkSnowLabels?.forEach(apply => apply()));
	spkmodI18nRenderers.push(renderLanguage);

	function element(tag, parent, label, className) {
		const node = document.createElement(tag);
		if (label) node.textContent = label;
		if (className) node.className = className;
		parent.append(node);
		return node;
	}
	function button(parent, label, run) {
		const node = element('button', parent, label);
		node.type = 'button';
		node.addEventListener('click', run);
		return node;
	}
	function remember(bucket, key, value, limit) {
		delete bucket[key];
		bucket[key] = value;
		const keys = Object.keys(bucket);
		for (let i = 0; i < keys.length - limit; i++) delete bucket[keys[i]];
		writeLocal(cacheKey, cache);
	}
	if (!document.getElementById('spk-snow-styles')) {
		const style = element('style', document.head);
		style.id = 'spk-snow-styles';
		style.textContent = `
.spk-snow-gallery{color:#eef6ff;font:14px system-ui,sans-serif}.spk-snow-gallery h1,.spk-snow-gallery h2,.spk-snow-gallery p{margin:0 0 10px}.spk-snow-gallery h1{font-size:clamp(22px,4vw,36px)}.spk-snow-gallery h2{font-size:18px}.spk-snow-gallery [hidden]{display:none!important}
.spk-snow-gallery button,.spk-snow-gallery input,.spk-snow-gallery select,.spk-snow-dialog>.spk-snow-close{font:inherit;color:inherit;background:#233852;border:1px solid #4a6480;border-radius:6px;padding:6px 9px;min-height:32px;box-sizing:border-box}.spk-snow-gallery input[type=checkbox]{min-height:auto;vertical-align:middle}.spk-snow-gallery button:disabled{opacity:.5}.spk-snow-gallery button:not(:disabled){cursor:pointer}.spk-snow-gallery button[aria-pressed=true]{background:#365a75;border-color:#a8d8f5}.spk-snow-gallery :focus-visible{outline:2px solid #a8d8f5;outline-offset:2px}
.spk-snow-close{float:right;cursor:pointer}.spk-snow-controls,.spk-snow-nav{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}.spk-snow-controls input[type=search]{width:min(40vw,230px)}
.spk-snow-gallery{container-type:inline-size}.spk-snow-columns{display:grid;grid-template-columns:minmax(200px,1fr) minmax(210px,1fr);gap:12px}.spk-snow-columns:has(.spk-snow-preview[hidden]){grid-template-columns:1fr}.spk-snow-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:6px}.spk-snow-list li{min-width:0}.spk-snow-list button{width:100%;height:100%;overflow-wrap:anywhere}.spk-snow-list canvas{display:block;width:56px;height:63px;margin:0 auto 4px;image-rendering:pixelated}.spk-snow-list small{display:block;color:#bcd1e7}.spk-snow-preview{background:#0c1727;border:1px solid #36516d;border-radius:10px;padding:12px;min-width:0}.spk-snow-preview p{overflow-wrap:anywhere}.spk-snow-preview canvas{display:block;width:min(100%,360px);aspect-ratio:1;margin:8px auto;background:#172b42;border-radius:8px}.spk-snow-preview input[type=range]{width:100%;padding:0;display:block;margin:auto}.spk-snow-gallery .spk-snow-status:empty{display:none}.spk-snow-thread{margin-top:12px}.spk-snow-thread textarea{display:block;width:100%;box-sizing:border-box;background:#233852;color:inherit;border:1px solid #51677e;border-radius:6px;padding:8px;margin:6px 0}.spk-snow-thread article{margin:6px 0;padding:8px;border:1px solid #36516d;border-radius:6px}.spk-snow-thread article p{white-space:pre-wrap;margin:6px 0}
@container(max-width:500px){.spk-snow-columns{grid-template-columns:1fr}.spk-snow-preview{grid-row:1}.spk-snow-preview canvas{width:min(100%,250px)}}`;
		style.textContent += `.spk-snow-thread article header{display:flex;align-items:center;justify-content:space-between;gap:8px}.spk-snow-preview .spk-snow-controls>p{margin:0}.spk-snow-columns>section:first-child{container-type:inline-size}.spk-snow-list{grid-template-columns:repeat(2,minmax(0,1fr))}@container(min-width:440px){.spk-snow-list{grid-template-columns:repeat(4,minmax(0,1fr))}}@container(min-width:900px){.spk-snow-list{grid-template-columns:repeat(8,minmax(0,1fr))}}`;
	}
	root.classList.add('spk-snow-gallery');
	if (setCollect) {
		const opt = element('label', root);
		const checkbox = element('input', opt);
		checkbox.type = 'checkbox';
		checkbox.checked = canCollect();
		checkbox.onchange = () => setCollect(checkbox.checked);
		localized(element('span', opt), 'collect', ' Archive snowmen I see');
	}
	const controls = element('form', root, null, 'spk-snow-controls');
	const sort = element('select', controls);
	localized(sort, 'sort', 'Sort designs', [], 'aria-label');
	for (const [value, name] of [['new', 'Newest'], ['weekly', 'Weekly hearts'], ['total', 'All-time hearts']]) {
		localized(element('option', sort), value, name).value = value;
	}
	const search = element('input', controls);
	search.type = 'search';
	search.maxLength = 80;
	localized(search, 'creator', 'Find a creator', [], 'placeholder');
	localized(search, 'creator', 'Find a creator', [], 'aria-label');
	const find = localized(element('button', controls), 'find', 'Find');
	find.type = 'submit';
	controls.onsubmit = event => { event.preventDefault(); creator = cleanName(search.value); page = 0; loadPage(); };
	sort.onchange = () => { order = sort.value; page = 0; loadPage(); };
	const status = element('p', root, null, 'spk-snow-status');
	status.setAttribute('role', 'status');
	const columns = element('div', root, null, 'spk-snow-columns');
	const results = element('section', columns);
	const list = element('ul', results, null, 'spk-snow-list');
	const nav = element('div', results, null, 'spk-snow-nav');
	const prev = localized(button(nav, '', () => { page--; loadPage(); }), 'prev', 'Previous');
	const pageLabel = element('span', nav);
	const next = localized(button(nav, '', () => { page++; loadPage(); }), 'next', 'Next');
	const preview = element('section', columns, null, 'spk-snow-preview');
	preview.hidden = true;
	let selection;

	function markSelection() {
		for (const item of list.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item.dataset.hash === selection));
	}
	function renderList(data) {
		list.replaceChildren();
		prev.disabled = page === 0;
		next.disabled = !data?.hasMore;
		localized(pageLabel, 'page', 'Page {0}', [page + 1]);
		for (const row of data?.items || []) {
			const pick = button(element('li', list), `${row.rank ? `#${row.rank} · ` : ''}${row.creator}`, () => showDesign(row));
			pick.dataset.hash = row.hash;
			const tile = element('canvas', pick);
			tile.setAttribute('aria-hidden', 'true');
			paintTile(tile, row.tile);
			localized(element('small', pick), 'tile', '{0} · ♥ {1}', [() => date(row.archivedAt), () => order === 'weekly' ? row.weeklyHearts : row.hearts]);
		}
		markSelection();
	}
	async function loadPage() {
		const version = ++listVersion;
		const query = '?' + new URLSearchParams({ sort: order, page, limit: 32, ...(creator && { creator }) });
		const saved = cache.pages[query];
		renderList(saved?.data);
		localized(status, saved?.data.items.length ? '' : 'loading', saved?.data.items.length ? '' : 'Loading designs…');
		try {
			const stale = !saved || Date.now() - saved.time >= 120000;
			const data = stale ? await request(base, query, undefined, saved?.time === 0 ? 'no-cache' : 'default') : saved.data;
			if (stale) remember(cache.pages, query, { time: Date.now(), data }, 24);
			if (version !== listVersion) return;
			renderList(data);
			if (!data.items.length) localized(status, 'empty', 'No designs found.');
			else if (order === 'weekly') localized(status, 'weekReset', 'Weekly rankings reset Monday at 00:00 UTC.');
			else localized(status, '', '');
		} catch (_) {
			if (version === listVersion) localized(status, saved ? 'cached' : 'offline', saved ? 'Showing saved results. The archive is unavailable.' : 'The archive is unavailable. Try searching again.');
		}
	}

	async function showDesign(row) {
		const version = ++detailVersion;
		selection = row.hash;
		markSelection();
		disposePreview?.();
		disposePreview = null;
		preview.replaceChildren();
		preview.hidden = false;
		element('h2', preview, row.creator);
		if (row.archivedAt) localized(element('p', preview), 'credit', 'Archived {0} · Found by {1}', [() => date(row.archivedAt), row.collector]);
		const feedback = localized(element('p', preview, '', 'spk-snow-status'), 'detailLoading', 'Loading design…');
		feedback.setAttribute('role', 'status');
		try {
			const saved = cache.designs[row.hash];
			const detail = row.data ? row : saved || await request(base, '/' + row.hash);
			const bytes = unpack(detail.data);
			if (!bytes) throw new Error('Unknown design format');
			if (!saved && !row.data) remember(cache.designs, row.hash, detail, 64);
			if (version !== detailVersion) return;
			localized(feedback, '', '');
			const model = element('div', preview);
			const rotate = element('input', preview);
			rotate.type = 'range';
			rotate.min = '0'; rotate.max = '360'; rotate.value = '0';
			localized(rotate, 'rotate', 'Rotate snowman', [], 'aria-label');
			let draw;
			let frame;
			function drawModel() {
				cancelAnimationFrame(frame);
				frame = requestAnimationFrame(() => draw(Number(rotate.value) * Math.PI / 180));
			}
			{
				const canvas = element('canvas', model);
				canvas.width = canvas.height = 320;
				localized(canvas, 'model', '3D snowman', [], 'aria-label');
				let native;
				try { native = nativePreview?.(canvas, bytes, row.stage); }
				catch (_) { /* Fall back to the portable viewer. */ }
				if (native) {
					draw = native.draw;
				} else {
					const fallback = canvas.cloneNode();
					localized(fallback, 'model', '3D snowman', [], 'aria-label');
					canvas.replaceWith(fallback);
					draw = yaw => paintModel(fallback, bytes, yaw);
				}
				disposePreview = () => { cancelAnimationFrame(frame); native?.dispose(); };
				rotate.oninput = drawModel;
				drawModel();
			}
			let hearts = row.hearts ?? 0, weekly = row.weeklyHearts ?? 0;
			let wroteHeart = false;
			const token = voter?.();
			const heartKey = `${token}:${row.hash}`;
			let hearted = !!cache.hearts[heartKey];
			const tools = element('div', preview, null, 'spk-snow-controls');
			const tally = element('p', tools);
			const heart = token ? button(tools, '', async () => {
				heart.disabled = true;
				try {
					await ensureArchived?.(row);
					const result = await request(base, '/heart', { hash: row.hash, voter: token, heart: !hearted });
					wroteHeart = true;
					({ hearts, weeklyHearts: weekly, heart: hearted } = result);
					if (hearted) cache.hearts[heartKey] = true;
					else delete cache.hearts[heartKey];
					for (const entry of Object.values(cache.pages)) {
						const item = entry.data.items.find(item => item.hash === row.hash);
						if (item) Object.assign(item, { hearts, weeklyHearts: weekly });
						entry.time = 0;
					}
					writeLocal(cacheKey, cache);
					if (version === detailVersion) {
						localized(feedback, '', '');
						updateHeart();
						const pick = list.querySelector(`[data-hash="${row.hash}"] small`);
						if (pick) localized(pick, 'tile', '{0} · ♥ {1}', [() => date(row.archivedAt), () => order === 'weekly' ? weekly : hearts]);
					}
				} catch (_) { localized(feedback, 'heartError', 'Could not save your heart. Try again.'); }
				finally { heart.disabled = false; }
			}) : null;
			function updateHeart() {
				localized(tally, 'tally', '♥ {0} all time · {1} this week', [hearts, weekly]);
				if (heart) {
					localized(heart, hearted ? 'hearted' : 'heart', hearted ? '♥ Hearted' : '♡ Heart');
					heart.setAttribute('aria-pressed', String(hearted));
				}
			}
			updateHeart();
			if (discussion) {
				const thread = element('div', preview, null, 'spk-snow-thread');
				discussion(thread, row, localized, counts => {
					if (version !== detailVersion || wroteHeart || typeof counts.hearts !== 'number') return;
					hearts = counts.hearts;
					weekly = counts.weeklyHearts;
					updateHeart();
				});
			}
		} catch (_) {
			if (version === detailVersion) localized(feedback, 'detailError', 'Could not load this design. Select it again to retry.');
		}
	}

	if (initial) {
		localized(button(controls, '', loadPage), 'browse', 'Browse archive');
		prev.disabled = next.disabled = true;
		showDesign(initial);
	} else loadPage();
	return () => {
		listVersion++; detailVersion++; disposePreview?.();
		const i = spkmodI18nRenderers.indexOf(renderLanguage);
		if (i >= 0) spkmodI18nRenderers.splice(i, 1);
	};
}
