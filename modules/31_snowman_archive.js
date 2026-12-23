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
const spkSnowmanArchive = (() => {
	const { encodeDesign, pack, cleanName, hashHeader, readLocal, writeLocal, request } = spkSnowmanGallery;
	const queueKey = 'spkmod_snowman_queue_v1';
	const confirmedKey = 'spkmod_snowman_confirmed_v1';
	const collectKey = 'spkmod_snowman_collect_v1';
	const pending = new Map(readLocal(queueKey, []).map(entry => [entry.hash, entry]));
	const confirmed = new Set(readLocal(confirmedKey, []));
	const seen = new WeakMap();
	let timer, saving = false, collecting = readLocal(collectKey, true);
	let hashing = 0;
	let backoff = 0;
	let nextAttempt = 0;
	let gallery;
	let opening = 0;

	function schedule() {
		if (timer || saving || !pending.size || !collecting || !navigator.onLine) return;
		timer = setTimeout(upload, Math.max(0, nextAttempt - Date.now()) + 3000 + Math.random() * 5000);
	}

	async function upload() {
		timer = null;
		if (saving || !pending.size || !collecting || !navigator.onLine) return;
		saving = true;
		try {
			const entries = Array.from(pending.values()).slice(0, 8);
			const { missing } = await request(SPKMOD_SERVER_URL, '/check', { hashes: entries.map(entry => entry.hash) });
			if (!collecting) return;
			const wanted = new Set(missing);
			const known = entries.filter(entry => !wanted.has(entry.hash)).map(entry => entry.hash);
			const result = wanted.size ? await request(SPKMOD_SERVER_URL, '/submit', {
				designs: entries.filter(entry => wanted.has(entry.hash))
			}) : { saved: [], rejected: [] };
			for (const hash of [...known, ...result.saved]) {
				pending.delete(hash);
				confirmed.add(hash);
			}
			for (const hash of result.rejected) pending.delete(hash);
			while (confirmed.size > 3000) confirmed.delete(confirmed.values().next().value);
			writeLocal(confirmedKey, [...confirmed]);
			writeLocal(queueKey, [...pending.values()]);
			backoff = 0;
			nextAttempt = Date.now() + 30000;
		} catch (_) {
			backoff = Math.min(900000, backoff ? backoff * 2 : 60000);
			nextAttempt = Date.now() + backoff;
		} finally {
			saving = false;
			schedule();
		}
	}

	function capture(design, ownerName, stage) {
		const player = window.gameState;
		if (!collecting || !player?.myPlayerId || !crypto.subtle) return false;
		const creator = cleanName(ownerName);
		const collector = cleanName(player.myPlayerName || player.myStat?.name);
		if (!collector || !creator || !Number.isInteger(stage) || stage < 1 || stage > 32) return true;
		let keys = seen.get(design);
		if (!keys) seen.set(design, keys = new Set());
		const key = hashHeader(creator, stage);
		if (keys.has(key)) return true;
		if (pending.size + hashing >= 64) return false;
		keys.add(key);
		const bytes = encodeDesign(design);
		if (!bytes) return true;
		hashing++;
		makeEntry(bytes, creator, collector, stage).then(entry => {
			if (!collecting || confirmed.has(entry.hash) || pending.has(entry.hash)) return;
			pending.set(entry.hash, entry);
			writeLocal(queueKey, [...pending.values()]);
			schedule();
		}).catch(() => keys.delete(key)).finally(() => { hashing--; });
		return true;
	}

	async function makeEntry(bytes, creator, collector, stage) {
		const header = new TextEncoder().encode(hashHeader(creator, stage));
		const content = new Uint8Array(header.length + bytes.length);
		content.set(header);
		content.set(bytes, header.length);
		const digest = await crypto.subtle.digest('SHA-256', content);
		const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
		return { hash, creator, collector, stage, data: pack(bytes) };
	}

	function voter() {
		const id = window.gameState?.myPlayerId;
		if (!id) return undefined;
		const key = `spkmod_snowman_voter_${id}`;
		let token = readLocal(key, '');
		if (!/^[0-9a-f]{32}$/.test(token)) {
			token = crypto.randomUUID().replaceAll('-', '');
			writeLocal(key, token);
			// If storage is unavailable, an account can't reliably remove a vote later.
			if (readLocal(key, '') !== token) return undefined;
		}
		return token;
	}

	function preview(canvas, bytes, stage) {
		const native = window.spkSnowmanNative;
		if (!native) return null;
		const design = native.decode(bytes);
		if (!design) return null;
		const renderer = new native.Renderer({ canvas, antialias: true, alpha: true });
		let mesh, disposed = false;
		function dispose() {
			disposed = true;
			if (mesh) native.dispose(mesh.group);
			renderer.dispose();
			renderer.forceContextLoss();
		}
		try {
			const scene = new native.Scene();
			const camera = new native.Camera(40, 1, .01, 100);
			const key = new native.Directional(0xffffff, 2.1);
			key.position.set(3, 5, 4);
			scene.add(new native.Ambient(0xffffff, 1.5), key);
			renderer.setSize(canvas.width, canvas.height, false);
			mesh = native.build(design, stage);
			scene.add(mesh.group);
			let yaw = 0;
			function draw(angle) {
				if (disposed) return;
				yaw = angle;
				const height = Math.max(stage * .25, mesh.topWithPropsY);
				const distance = Math.max(stage * .63, height * 1.68);
				camera.position.set(distance * Math.sin(yaw), height * .72, distance * Math.cos(yaw));
				camera.lookAt(0, height * .48, 0);
				renderer.render(scene, camera);
			}
			if (mesh.pendingPropIds.length) native.load(mesh.pendingPropIds).then(() => {
				if (disposed) return;
				const loaded = native.build(design, stage);
				scene.remove(mesh.group);
				native.dispose(mesh.group);
				mesh = loaded;
				scene.add(mesh.group);
				draw(yaw);
			}).catch(() => {});
			return { draw, dispose };
		} catch (error) {
			dispose();
			throw error;
		}
	}

	async function submitDiscussion(path, body) {
		let token = getAuthToken()?.trim();
		if (!token && typeof window.refreshAuthToken === 'function') {
			await window.refreshAuthToken();
			token = getAuthToken()?.trim();
		}
		if (!token) throw Object.assign(new Error('Sign-in required'), { status: 401 });
		try { return await request(SPKMOD_SERVER_URL, path, body, 'no-store', token); }
		catch (error) {
			if (error.status !== 401) throw error;
			let refreshed = getAuthToken()?.trim();
			if (refreshed === token && typeof window.refreshAuthToken === 'function') {
				await window.refreshAuthToken();
				refreshed = getAuthToken()?.trim();
			}
			if (!refreshed || refreshed === token) throw error;
			return request(SPKMOD_SERVER_URL, path, body, 'no-store', refreshed);
		}
	}

	async function ensureArchived(row) {
		if (!row.data || confirmed.has(row.hash)) return;
		const { missing } = await request(SPKMOD_SERVER_URL, '/check', { hashes: [row.hash] });
		if (missing.includes(row.hash)) {
			const { saved } = await request(SPKMOD_SERVER_URL, '/submit', { designs: [row] });
			if (!saved.includes(row.hash)) throw new Error('The design was rejected');
		}
		confirmed.add(row.hash);
		pending.delete(row.hash);
		writeLocal(confirmedKey, [...confirmed]);
		writeLocal(queueKey, [...pending.values()]);
	}

	function mountDiscussion(root, row, localize, onCounts) {
		const route = `/${row.hash}/comments`;
		const likesKey = `spkmod_snowman_comment_likes_${window.gameState?.myPlayerId || ''}`;
		const likes = readLocal(likesKey, {});
		const heading = localize(document.createElement('h2'), 'discussion', 'Comments');
		const status = document.createElement('p');
		status.className = 'spk-snow-status';
		status.setAttribute('role', 'status');
		const list = document.createElement('div');
		const form = document.createElement('form');
		const message = document.createElement('textarea');
		message.maxLength = 500;
		message.rows = 3;
		localize(message, 'writeComment', 'Write a comment', [], 'aria-label');
		localize(message, 'writeComment', 'Write a comment', [], 'placeholder');
		const send = localize(document.createElement('button'), 'postComment', 'Post comment');
		send.type = 'submit';
		form.append(message, send);
		const more = localize(document.createElement('button'), 'olderComments', 'Older comments');
		more.type = 'button';
		more.hidden = true;
		root.append(heading, form, status, list, more);
		let offset = 0, draftId, draftText;
		const shown = new Set();
		function failed(error) {
			if (error.status === 401) localize(status, 'sessionError', 'Sign in again to comment or like.');
			else if (error.status === 429) localize(status, 'rateError', 'Please wait before trying again.');
			else localize(status, 'commentError', 'Comments are unavailable. Try again.');
		}
		function renderComment(comment, prepend = false) {
			if (shown.has(comment.id)) return;
			shown.add(comment.id);
			const item = document.createElement('article');
			const name = document.createElement('strong');
			name.textContent = comment.username;
			name.title = new Date(comment.createdAt).toLocaleString();
			const text = document.createElement('p');
			text.textContent = comment.message;
			const react = document.createElement('button');
			react.type = 'button';
			function update() {
				localize(react, likes[comment.id] ? 'commentLiked' : 'commentLike', likes[comment.id] ? '♥ {0}' : '♡ {0}', [comment.likes]);
				react.setAttribute('aria-pressed', String(!!likes[comment.id]));
			}
			react.onclick = async () => {
				react.disabled = true;
				try {
					const result = await submitDiscussion(`/${row.hash}/comment-like`, { id: comment.id, like: !likes[comment.id] });
					if (result.liked) likes[comment.id] = true;
					else delete likes[comment.id];
					writeLocal(likesKey, likes);
					comment.likes = result.likes;
					localize(status, '', '');
					update();
				} catch (error) { failed(error); }
				finally { react.disabled = false; }
			};
			update();
			const header = document.createElement('header');
			header.append(name, react);
			item.append(header, text);
			if (prepend) list.prepend(item);
			else list.append(item);
		}
		async function load() {
			more.disabled = true;
			try {
				const data = await request(SPKMOD_SERVER_URL, `${route}?offset=${offset}`);
				onCounts?.(data);
				for (const item of data.items) renderComment(item);
				offset += data.items.length;
				more.hidden = !data.hasMore;
				localize(status, shown.size ? '' : 'noComments', shown.size ? '' : 'No comments yet.');
			} catch (error) {
				if (error.status === 404 && row.data) localize(status, 'noComments', 'No comments yet.');
				else { failed(error); more.hidden = false; }
			} finally { more.disabled = false; }
		}
		more.onclick = load;
		form.onsubmit = async event => {
			event.preventDefault();
			const text = message.value.trim();
			if (!text || send.disabled) return;
			if (draftText !== text) { draftText = text; draftId = crypto.randomUUID().replaceAll('-', ''); }
			send.disabled = true;
			try {
				await ensureArchived(row);
				const { comment } = await submitDiscussion(route, { id: draftId, message: text });
				if (!shown.has(comment.id)) offset++;
				renderComment(comment, true);
				if (message.value.trim() === text) message.value = '';
				draftText = undefined;
				localize(status, '', '');
			} catch (error) { failed(error); }
			finally { send.disabled = false; }
		};
		load();
	}

	function open(initial) {
		if (!gallery) {
			gallery = createSpkmodBrowseWindow('spkmod-snowman-archive', () => {
				opening++;
				gallery.unmount?.();
				gallery.unmount = null;
				gallery.body.replaceChildren();
				gallery.panel.hidden = true;
			});
			const title = () => {
				gallery.title.textContent = tCustom('snowman_title', 'Snowman Archive');
				gallery.close.setAttribute('aria-label', tCustom('snowman_close', 'Close'));
			};
			spkmodI18nRenderers.push(title);
			title();
		}
		gallery.panel.hidden = false;
		bringToFront(gallery.panel);
		if (gallery.unmount && !initial) return;
		gallery.unmount?.();
		const root = document.createElement('div');
		gallery.body.replaceChildren(root);
		gallery.unmount = mountSpkSnowmanGallery(root, {
			base: SPKMOD_SERVER_URL, voter, nativePreview: preview, initial, discussion: mountDiscussion, ensureArchived,
			canCollect: () => collecting,
			setCollect: enabled => {
				collecting = enabled;
				writeLocal(collectKey, enabled);
				if (enabled) schedule();
				else { clearTimeout(timer); timer = null; }
			}
		});
	}

	let press;
	window.addEventListener('pointerdown', event => {
		press = event.button === 0 && event.target === window.spkSnowmanScene?.canvas && !document.pointerLockElement
			? { x: event.clientX, y: event.clientY, id: event.pointerId } : null;
	}, true);
	window.addEventListener('pointerup', event => {
		const start = press;
		press = null;
		const view = window.spkSnowmanScene;
		const player = window.gameState;
		const manager = player?.snowPiles || player?.parts?.snow?.snowPiles;
		const Raycaster = window.spkSnowmanNative?.Raycaster;
		if (!start || start.id !== event.pointerId || Math.hypot(start.x - event.clientX, start.y - event.clientY) > 6 ||
			event.target !== view?.canvas || !Raycaster || !manager?.active) return;
		const bounds = view.canvas.getBoundingClientRect();
		const eye = view.camera.matrixWorld.elements;
		const nearby = new Map();
		for (const [id, pile] of manager.piles) {
			const group = pile.fineGroup?.visible ? pile.fineGroup : pile.coarseGroup;
			const cached = manager.designCache.get(id);
			if (group?.visible && cached?.rev === pile.designRev && Math.hypot(eye[12] - pile.x, eye[14] - pile.z) <= 26) nearby.set(group, [pile, cached.design]);
		}
		if (!nearby.size) return;
		const ray = new Raycaster();
		ray.setFromCamera({ x: (event.clientX - bounds.left) / bounds.width * 2 - 1,
			y: 1 - (event.clientY - bounds.top) / bounds.height * 2 }, view.camera);
		let hit = ray.intersectObjects([...nearby.keys()], true)[0]?.object;
		while (hit && !nearby.has(hit)) hit = hit.parent;
		if (!hit) return;
		const [pile, design] = nearby.get(hit);
		const bytes = encodeDesign(design, true);
		const creator = cleanName(pile.ownerName);
		const collector = cleanName(player.myPlayerName || player.myStat?.name);
		if (!bytes || !creator || !collector || !Number.isInteger(pile.sizeStage) || pile.sizeStage < 1 || pile.sizeStage > 32) return;
		const ticket = ++opening;
		makeEntry(bytes, creator, collector, pile.sizeStage).then(entry => {
			if (ticket === opening) open(entry);
		}).catch(error => console.warn('[SpeakiMod] Could not open snowman:', error.message));
	}, true);

	window.spkArchiveRenderedSnowman = capture;
	window.addEventListener('online', schedule);
	schedule();
	return { open };
})();
