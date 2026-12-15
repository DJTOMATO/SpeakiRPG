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
// Shared by the in-game gallery and the poll server's public homepage.
const spkSnowmanGallery = (() => {
	const width = 96;
	const height = 48;
	const cells = width * height;
	const propOffset = 2 + cells * 2;
	const maxBytes = propOffset + 255 * 6;
	const palette = [0xf3f4f0, 0xa3a0a6, 0x5e5b63, 0x1e1b22, 0xa8322d, 0xde7a26, 0xe3c04a, 0x6b4a2e,
		0x8dbf45, 0x4e7a34, 0x7fb8d8, 0x2f8c8a, 0x34509a, 0x74409a, 0xb44a9c, 0xd98ba0];
	const api = '/api/snowmen';

	function valid(bytes, allowBlank = false) {
		if (bytes.length < propOffset || bytes[0] !== 3 || bytes.length !== propOffset + bytes[propOffset - 1] * 6) return false;
		for (let i = propOffset; i < bytes.length; i += 6) {
			if (!bytes[i] || bytes[i + 1] >= height || bytes[i + 2] >= width || bytes[i + 4] > 1) return false;
		}
		return allowBlank || bytes[propOffset - 1] > 0 || bytes.subarray(1, propOffset - 1).some(Boolean);
	}

	function encodeDesign({ body, head, props }, allowBlank = false) {
		if (body?.length !== cells || head?.length !== cells || !Array.isArray(props) || props.length > 255) return null;
		const bytes = new Uint8Array(propOffset + props.length * 6);
		bytes[0] = 3;
		bytes.set(body, 1);
		bytes.set(head, 1 + cells);
		bytes[propOffset - 1] = props.length;
		for (let i = 0; i < props.length; i++) {
			const { propId, row, col, rot, part, scale } = props[i];
			bytes.set([propId, row, col, rot, part, scale], propOffset + i * 6);
		}
		return valid(bytes, allowBlank) ? bytes : null;
	}

	// Runs of three or more bytes compress blank snow and solid paint. Literal blocks preserve noisy artwork.
	function pack(bytes) {
		const result = [];
		let literals = [];
		function flush() {
			if (literals.length) result.push(literals.length - 1, ...literals);
			literals = [];
		}
		for (let i = 0; i < bytes.length;) {
			let run = 1;
			while (run < 128 && i + run < bytes.length && bytes[i + run] === bytes[i]) run++;
			if (run >= 3) {
				flush();
				result.push(127 + run, bytes[i]);
				i += run;
			} else {
				literals.push(bytes[i++]);
				if (literals.length === 128) flush();
			}
		}
		flush();
		return typeof btoa === 'function' ? btoa(String.fromCharCode(...result)) : Buffer.from(result).toString('base64');
	}

	function unpack(data) {
		if (typeof data !== 'string' || data.length > Math.ceil((maxBytes + Math.ceil(maxBytes / 128)) / 3) * 4 ||
			data.length % 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return null;
		const bytes = new Uint8Array(maxBytes);
		let length = 0;
		try {
			const binary = typeof atob === 'function' ? atob(data) : Buffer.from(data, 'base64').toString('latin1');
			for (let i = 0; i < binary.length;) {
				const block = binary.charCodeAt(i++);
				const count = (block & 127) + 1;
				if (length + count > maxBytes || i + (block < 128 ? count : 1) > binary.length) return null;
				if (block < 128) {
					for (let j = 0; j < count; j++) bytes[length++] = binary.charCodeAt(i++);
				} else {
					bytes.fill(binary.charCodeAt(i++), length, length + count);
					length += count;
				}
			}
		} catch (_) { return null; }
		const design = bytes.subarray(0, length);
		return valid(design, true) ? design : null;
	}

	function cleanName(value) {
		return typeof value === 'string' ? value.trim().normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu, '').trim().slice(0, 80) : '';
	}

	function hashHeader(creator, stage) {
		return JSON.stringify([creator, stage]) + '\n';
	}

	function paintTile(canvas, data) {
		canvas.width = 16;
		canvas.height = 18;
		const ctx = canvas.getContext('2d');
		const pixels = typeof data === 'string' && /^[A-Za-z0-9+/]{192}$/.test(data) ? atob(data) : '';
		for (let y = 0; y < 18; y++) for (let x = 0; x < 16; x++) {
			const head = y < 8;
			if (((x - 7.5) / (head ? 5 : 7.7)) ** 2 + ((y - (head ? 4 : 12.4)) / (head ? 4 : 5.5)) ** 2 > 1) continue;
			const i = y * 16 + x, value = pixels.charCodeAt(i >> 1) || 0;
			ctx.fillStyle = '#' + palette[i % 2 ? value & 15 : value >> 4].toString(16).padStart(6, '0');
			ctx.fillRect(x, y, 1, 1);
		}
	}

	// A standalone 3D projection for the homepage and for clients without the seasonal renderer.
	function paintModel(canvas, bytes, yaw) {
		const ctx = canvas.getContext('2d');
		const size = canvas.width;
		ctx.clearRect(0, 0, size, size);
		const points = [];
		function project(row, col, radius, center) {
			const latitude = Math.PI * row / height;
			const longitude = 2 * Math.PI * col / width + yaw;
			const y = center + radius * Math.cos(latitude);
			const z = radius * Math.sin(latitude) * Math.cos(longitude);
			return [size * (.5 + radius * Math.sin(latitude) * Math.sin(longitude) * .26),
				size * (.53 - (y * .98 - z * .2) * .26), z * .98 + y * .2];
		}
		for (let part = 0; part < 2; part++) {
			const radius = part ? .6 : 1;
			const offset = 1 + part * cells;
			const center = part ? 1.11 : -.38;
			const grid = Array.from({ length: (width + 1) * (height + 1) }, (_, i) => {
				const row = Math.floor(i / (width + 1));
				const col = i % (width + 1);
				const north = offset + Math.max(0, row - 1) * width;
				const south = offset + Math.min(height - 1, row) * width;
				const west = (col + width - 1) % width;
				const east = col % width;
				const carve = Math.max(bytes[north + west] & 15, bytes[north + east] & 15, bytes[south + west] & 15, bytes[south + east] & 15);
				return project(row, col, radius * (1 - carve * .04), center);
			});
			for (let row = 0; row < height; row++) {
				for (let col = 0; col < width; col++) {
					const i = row * (width + 1) + col;
					const a = grid[i], b = grid[i + 1], c = grid[i + width + 2], d = grid[i + width + 1];
					if ((b[0] - a[0]) * (d[1] - a[1]) <= (b[1] - a[1]) * (d[0] - a[0])) continue;
					const depth = (a[2] + b[2] + c[2] + d[2]) / 4;
					const shade = .72 + .28 * Math.max(0, Math.sin(Math.PI * row / height) * Math.cos(2 * Math.PI * col / width + yaw + .4));
					points.push({ vertices: [a, b, c, d], depth, color: palette[bytes[offset + row * width + col] >> 4], shade });
				}
			}
			for (let i = propOffset; i < bytes.length; i += 6) {
				if (bytes[i + 4] !== part) continue;
				const position = project(bytes[i + 1] + .5, bytes[i + 2] + .5, radius, center);
				const scale = Math.max(3, size * .065 * bytes[i + 5] / 100);
				const colors = [0x2b2b2b, 0xe87e2a, 0x6b4a2e, 0x5a5a62, 0xc03b2b, 0xd45a5a, 0x1a1a1a, 0x2e7c32];
				points.push({ position, depth: position[2] + .015, color: colors[(bytes[i] - 1) % colors.length], shade: 1, scale });
			}
		}
		points.sort((a, b) => a.depth - b.depth);
		for (const point of points) {
			const { color, shade } = point;
			ctx.fillStyle = `rgb(${(color >> 16) * shade}, ${(color >> 8 & 255) * shade}, ${(color & 255) * shade})`;
			ctx.beginPath();
			if (point.vertices) {
				const [first, ...rest] = point.vertices;
				ctx.moveTo(first[0], first[1]);
				for (const vertex of rest) ctx.lineTo(vertex[0], vertex[1]);
				ctx.closePath();
				ctx.strokeStyle = ctx.fillStyle;
				ctx.lineWidth = .65;
				ctx.stroke();
			} else {
				ctx.arc(point.position[0], point.position[1], point.scale, 0, Math.PI * 2);
			}
			ctx.fill();
		}
	}

	function readLocal(key, fallback) {
		try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
		catch (_) { return fallback; }
	}

	function writeLocal(key, value) {
		try { localStorage.setItem(key, JSON.stringify(value)); }
		catch (_) { /* The active session can still use the in-memory copy. */ }
	}

	async function request(base, path, body, cache = 'default', token) {
		const fetcher = window.spkmodSafeFetch || window.fetch.bind(window);
		const response = await fetcher(base + api + path, {
			credentials: 'omit', signal: AbortSignal.timeout(12000), cache,
			...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
			...(body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) })
		}, token ? 12000 : undefined);
		if (!response.ok) throw Object.assign(new Error(`Archive request failed (${response.status})`), { status: response.status });
		return response.json();
	}

	return { encodeDesign, pack, unpack, cleanName, hashHeader, paintTile, paintModel, readLocal, writeLocal, request };
})();

