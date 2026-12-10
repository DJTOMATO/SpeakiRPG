const spkmodLibrary = (() => {
	const assetRoot = SPKMOD_REPO_ASSETS + 'assets/';
	const cachedTexts = new Map();
	let browser, index, selected, revision = 0;
	let reading = false;
	const label = (key, fallback) => tCustom(`library_${key}`, fallback);

	function entryTitle(entry) {
		return entry.labels?.[spkmodLang] || entry.labels?.en || entry.title;
	}

	function renderTitle() {
		if (!browser) return;
		browser.title.textContent = label('title', 'Library');
		browser.close.setAttribute('aria-label', tCustom('snowman_close', 'Close'));
		if (selected) browser.heading.textContent = entryTitle(selected);
		for (const button of browser.list.children) button.textContent = entryTitle(button.libraryEntry);
	}
	spkmodI18nRenderers.push(renderTitle);

	function renderEntries() {
		const entries = index.entries;
		browser.list.replaceChildren(...entries.map(entry => {
			const button = buildElement('button', { type: 'button', className: 'spkmod-panel-btn', onclick: () => read(entry) });
			button.libraryEntry = entry;
			return button;
		}));
		renderTitle();
	}

	async function read(entry) {
		selected = entry;
		const current = ++revision;
		browser.body.scrollTop = 0;
		browser.heading.textContent = entryTitle(entry);
		browser.content.replaceChildren();
		if (entry.url) {
			let url;
			try { url = new URL(entry.url); } catch (_) { return; }
			if (url.protocol !== 'https:') return;
			if (entry.embed && url.origin === 'https://qq-speaki.github.io' && url.pathname === '/speaki-survey/') {
				const frame = buildElement('iframe', { src: url.href, title: entryTitle(entry),
					style: 'display:block;width:100%;height:clamp(240px,52vh,650px);border:0;border-radius:8px;background:#fff;margin-bottom:8px' });
				frame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
				frame.referrerPolicy = 'no-referrer';
				browser.content.append(frame);
			}
			browser.content.append(buildElement('a', { href: url.href, target: '_blank', rel: 'noopener noreferrer', textContent: url.href }));
			return;
		}
		if (!/^library\/[A-Za-z0-9_-]+\.txt$/.test(entry.file)) return;
		browser.content.textContent = label('loading', 'Loading…');
		try {
			let text = cachedTexts.get(entry.file);
			if (text === undefined) {
				const response = await window.spkmodSafeFetch(assetRoot + entry.file);
				if (!response.ok) throw new Error('Could not read document');
				text = await response.text();
				if (cachedTexts.size >= 12) cachedTexts.delete(cachedTexts.keys().next().value);
				cachedTexts.set(entry.file, text);
			}
			if (current === revision) browser.content.textContent = text;
		} catch (_) {
			if (current === revision) browser.content.textContent = label('failed', 'Could not load the document. Select it to try again.');
		}
	}

	async function open() {
		if (!browser) {
			browser = createSpkmodBrowseWindow('spkmod-library', () => { browser.panel.hidden = true; });
			browser.list = buildElement('nav', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px' });
			browser.heading = buildElement('h3');
			browser.content = buildElement('div', { style: 'white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55' });
			browser.body.append(browser.list, browser.heading, browser.content);
			renderTitle();
		}
		const reopening = browser.panel.hidden;
		browser.panel.hidden = false;
		bringToFront(browser.panel);
		if (index) {
			if (reopening && selected?.embed) read(selected);
			return;
		}
		if (reading) return;
		reading = true;
		browser.content.textContent = label('loading', 'Loading…');
		try {
			const response = await window.spkmodSafeFetch(assetRoot + 'library.json');
			if (!response.ok) throw new Error('Could not load library');
			const data = await response.json();
			if (!Array.isArray(data?.entries)) throw new Error('Invalid library index');
			index = data;
			renderEntries();
			browser.content.textContent = '';
		} catch (_) { browser.content.textContent = label('failedIndex', 'Could not load the Library. Reopen it to try again.'); }
		finally { reading = false; }
	}
	return { open };
})();
