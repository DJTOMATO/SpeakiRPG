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
const spkmodLibrary = (() => {
	const assetRoot = SPKMOD_REPO_ASSETS + 'assets/';
	const cachedTexts = new Map();
	const patchNotes = { title: 'Patch Notes' };
	const patchNotesSeenKey = 'spkmod-library-patch-notes-seen';
	const translatedNotes = new Map();
	let notesRequest, notesLanguage, seenRelease;
	let browser, index, selected, revision = 0;
	let reading = false;
	const label = (key, fallback) => tCustom(`library_${key}`, fallback);

	function entryTitle(entry) {
		if (entry === patchNotes) return label('patchNotes', 'Patch Notes');
		return entry.labels?.[spkmodLang] || entry.labels?.en || entry.title;
	}

	function renderTitle() {
		if (!browser) return;
		browser.title.textContent = label('title', 'Library');
		browser.close.setAttribute('aria-label', tCustom('snowman_close', 'Close'));
		if (selected) browser.heading.textContent = entryTitle(selected);
		for (const button of browser.list.children) {
			button.textContent = entryTitle(button.libraryEntry);
			button.setAttribute('aria-pressed', String(button.libraryEntry === selected));
		}
	}
	spkmodI18nRenderers.push(() => {
		renderTitle();
		if (selected === patchNotes && !browser.panel.hidden && notesLanguage !== spkmodLang) read(patchNotes);
	});

	function renderEntries() {
		const entries = [patchNotes, ...(index?.entries || [])];
		browser.list.replaceChildren(...entries.map(entry => {
			const button = buildElement('button', { type: 'button', className: 'spkmod-panel-btn', onclick: () => read(entry) });
			button.libraryEntry = entry;
			return button;
		}));
		renderTitle();
	}

	function loadPatchNotes() {
		if (!notesRequest) {
			notesRequest = (async () => {
				const response = await window.spkmodSafeFetch(assetRoot + 'library/patch-notes.json', { cache: 'no-cache' });
				if (!response.ok) throw new Error('Could not load patch notes');
				const { releases } = await response.json();
				if (!Array.isArray(releases) || !releases.length || !releases.every(release =>
					typeof release?.id === 'string' && typeof release.version === 'string' &&
					Array.isArray(release.notes) && release.notes.every(note => typeof note === 'string'))) {
					throw new Error('Invalid patch notes');
				}
				return releases;
			})().catch(error => { notesRequest = undefined; throw error; });
		}
		return notesRequest;
	}

	async function readPatchNotes(current) {
		notesLanguage = spkmodLang;
		const target = notesLanguage === 'es-419' ? 'es' : notesLanguage;
		const isCurrent = () => current === revision && !browser.panel.hidden;
		browser.content.textContent = label('loading', 'Loading…');
		try {
			const releases = await loadPatchNotes();
			if (!isCurrent()) return;
			browser.content.replaceChildren();
			const sections = releases.map(({ id, version, notes }) => {
				const source = notes.map(note => `• ${note}`).join('\n');
				const key = `${id}:${target}`;
				const text = buildElement('div', { textContent: translatedNotes.get(key) || source });
				browser.content.append(buildElement('section', { style: 'margin-bottom:18px' }, [
					buildElement('h4', { textContent: version, style: 'margin:0 0 6px' }), text
				]));
				return { key, source, text };
			});
			seenRelease = releases[0].id;
			try { localStorage.setItem(patchNotesSeenKey, seenRelease); } catch (_) {}
			if (target === 'en') return;
			for (const { key, source, text } of sections) {
				if (!isCurrent()) return;
				if (translatedNotes.has(key)) continue;
				const translation = await translateTextToLang(source, target);
				if (translation && translation !== source) {
					translatedNotes.set(key, translation);
					if (isCurrent()) text.textContent = translation;
				}
			}
		} catch (_) {
			if (isCurrent()) browser.content.textContent = label('failed', 'Could not load the document. Select it to try again.');
		}
	}

	async function read(entry) {
		selected = entry;
		const current = ++revision;
		browser.body.scrollTop = 0;
		renderTitle();
		browser.content.replaceChildren();
		if (entry === patchNotes) return readPatchNotes(current);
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

	async function open(preferred) {
		if (!browser) {
			browser = createSpkmodBrowseWindow('spkmod-library', () => { browser.panel.hidden = true; });
			browser.list = buildElement('nav', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px' });
			browser.heading = buildElement('h3');
			browser.content = buildElement('div', { style: 'white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55' });
			browser.body.append(browser.list, browser.heading, browser.content);
			renderEntries();
		}
		const reopening = browser.panel.hidden;
		browser.panel.hidden = false;
		bringToFront(browser.panel);
		if (preferred) read(preferred);
		else if (reopening && (selected?.embed || selected === patchNotes)) read(selected);
		if (index || reading) return;
		reading = true;
		if (!selected) browser.content.textContent = label('loading', 'Loading…');
		try {
			const response = await window.spkmodSafeFetch(assetRoot + 'library.json');
			if (!response.ok) throw new Error('Could not load library');
			const data = await response.json();
			if (!Array.isArray(data?.entries)) throw new Error('Invalid library index');
			index = data;
			renderEntries();
			if (!selected) browser.content.textContent = '';
		} catch (_) {
			if (!selected) browser.content.textContent = label('failedIndex', 'Could not load the Library. Reopen it to try again.');
		}
		finally { reading = false; }
	}

	async function openNewPatchNotes() {
		try {
			const [latest] = await loadPatchNotes();
			let previous = seenRelease;
			try { previous ||= localStorage.getItem(patchNotesSeenKey); } catch (_) {}
			if (previous !== latest.id && (!browser || browser.panel.hidden)) await open(patchNotes);
		} catch (_) { /* The Patch Notes tab can retry when opened manually. */ }
	}
	return { open, openNewPatchNotes };
})();
