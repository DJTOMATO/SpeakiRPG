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
// Aura wardrobe, using the same card, tab, drag and resize conventions as other cosmetics.
let spkmodAuraTab = "all", spkmodAuraSearch = "", spkmodAuraUiSignature = "";
const spkmodAuraThumbnailCache = new Map();
function spkmodAuraThumbnail(theme) {
	const cacheKey = theme.id || theme.level;
	if (spkmodAuraThumbnailCache.has(cacheKey)) return spkmodAuraThumbnailCache.get(cacheKey);
	const points = Array.from({length: 80}, (_, i) => {
		const [x,y,z] = spkmodAuraParticlePosition(theme.shape || theme.level, i/80, 1.25, i);
		return [x+z*0.35, -y+z*0.2];
	});
	const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
	const minX = Math.min(...xs), minY = Math.min(...ys), w = Math.max(...xs)-minX, h = Math.max(...ys)-minY;
	const scale = 32/Math.max(w,h,0.1);
	const path = points.map(([x,y]) => `M${(8+(32-w*scale)/2+(x-minX)*scale).toFixed(2)} ${(8+(32-h*scale)/2+(y-minY)*scale).toFixed(2)}h.01`).join("");
	const color = "#" + theme.colors[1].toString(16).padStart(6,"0");
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="42" height="42" aria-hidden="true"><path d="${path}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/></svg>`;
	spkmodAuraThumbnailCache.set(cacheKey,svg);
	return svg;
}
function spkmodAuraUiNode(tag, options = {}, children = []) {
	const node = document.createElement(tag);
	for (const [key, value] of Object.entries(options)) {
		if (key === "text") setText(node, value);
		else if (key === "style") node.style.cssText = value;
		else node[key] = value;
	}
	children.forEach(child => node.appendChild(child));
	return node;
}
function spkmodAuraUiButton(text, onclick, title = text) {
	return spkmodAuraUiNode("button", { type: "button", className: "spkmod-aura-btn", text, title, onclick });
}
function spkmodSetAuraSharing(value) {
	spkmodAuraSettings.share = !!value;
	spkmodSaveAuraSetting("spkmod-aura-share", !!value);
	spkmodQueueAuraSync();
	spkmodRefreshAurasModalUI();
}
function spkmodSetRemoteAurasVisible(value) {
	spkmodAuraSettings.showRemote = !!value;
	spkmodSaveAuraSetting("spkmod-aura-show-remote", !!value);
	if (!value) {
		for (const key of spkmodAuraInstances.keys()) if (key.startsWith("remote:")) spkmodRemoveAuraInstance(key);
	} else void spkmodStartAuraLoop();
	spkmodRefreshAurasModalUI();
}
function spkmodBuildAurasModal() {
	const existing = document.getElementById("spkmod-auras-modal");
	if (existing) return existing;
	const style = spkmodAuraUiNode("style", { id: "spkmod-auras-styles", textContent: `
		#spkmod-auras-modal {position:fixed;width:min(900px,calc(100vw - 24px));height:min(640px,calc(100dvh - 24px));max-width:calc(100vw - 24px);max-height:calc(100dvh - 24px);box-sizing:border-box;background:var(--spkmod-bg,rgba(15,23,42,.94));backdrop-filter:var(--spkmod-blur,blur(10px));border:1px solid var(--spkmod-accent,#ffd54a);border-radius:12px;color:#f8fafc;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 16px 42px rgba(0,0,0,.65);z-index:2147483645;font-family:Pretendard,system-ui,sans-serif;}
		#spkmod-auras-modal.hidden,body.spkmod-ui-hidden #spkmod-auras-modal {display:none!important;}
		#spkmod-auras-header {display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:rgba(15,23,42,.95);border-bottom:1px solid #ffffff20;cursor:move;user-select:none;}
		#spkmod-auras-title {font-size:14px;font-weight:800;color:var(--spkmod-accent,#ffd54a);}
		#spkmod-auras-header,#spkmod-auras-status,#spkmod-auras-controls {flex-shrink:0;}
		#spkmod-auras-header {gap:10px;padding:7px 12px;}
		#spkmod-auras-modal .spkmod-aura-btn {box-sizing:border-box;flex:0 0 auto;width:auto;min-width:0;font:inherit;font-size:10.5px;font-weight:700;color:#cbd5e1;background:#1e293b;border:1px solid #94a3b84d;border-radius:6px;padding:3px 7px;cursor:pointer;line-height:1.25;}
		#spkmod-auras-modal .spkmod-aura-btn:hover {filter:brightness(1.2);border-color:#94a3b8;}
		#spkmod-auras-modal .spkmod-aura-btn:disabled {opacity:.5;cursor:not-allowed;}
		#spkmod-auras-modal .spkmod-aura-btn:focus-visible {outline:2px solid #7dd3fc;outline-offset:2px;}
		#spkmod-auras-modal #spkmod-auras-close {flex:0 0 26px;width:26px;height:26px;padding:0;font-size:19px;font-weight:400;line-height:22px;background:#ef444425;border-color:#ef444470;color:#fca5a5;}
		#spkmod-auras-status > span {flex:1 1 220px;font-weight:700;color:#cbd5e1;}
		#spkmod-auras-status,#spkmod-auras-controls {padding:5px 10px;display:flex;flex-wrap:wrap;align-items:center;gap:5px;border-bottom:1px solid #ffffff15;font-size:11px;}
		#spkmod-auras-controls {flex-direction:column;align-items:stretch;background:rgba(15,23,42,.75);}
		#spkmod-auras-description {font-size:10px;color:#94a3b8;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
		#spkmod-auras-search {flex:1 1 160px;min-width:110px;padding:4px 8px;border-radius:6px;border:1px solid #94a3b859;background:rgba(30,41,59,.85);color:#f8fafc;font-size:11px;}
		#spkmod-auras-scroll {flex:1;min-height:0;overflow-y:auto;padding:8px 10px 12px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;}
		#spkmod-auras-grid {display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:6px;}
		.spkmod-aura-card {min-width:0;background:linear-gradient(135deg,#1e293bf2,#182233e6);border:1px solid #94a3b83d;border-radius:9px;padding:6px 7px;display:flex;flex-direction:column;gap:4px;}
		.spkmod-aura-art {display:flex;align-items:center;gap:6px;min-width:0;}
		.spkmod-aura-icon {width:34px;height:34px;flex:0 0 34px;border:1px solid var(--aura-color);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:19px;background:radial-gradient(circle,var(--aura-color),#0f172a 72%);text-shadow:0 2px 3px #000;}
		.spkmod-aura-name {font-size:11px;font-weight:800;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
		.spkmod-aura-swatches {display:flex;gap:3px;margin-top:3px;}
		#spkmod-auras-modal .spkmod-aura-fav {width:20px;height:20px;padding:0;font-size:15px;border:0;background:transparent;color:#94a3b8;}
		#spkmod-auras-modal .spkmod-aura-fav[aria-pressed="true"] {color:#facc15;text-shadow:0 0 9px #facc1570;}
		#spkmod-auras-modal .spkmod-aura-equip {flex:1;color:#f8fafc;background:linear-gradient(100deg,#0284c7,#2563eb);border-color:transparent;padding:3px 6px;font-size:10.5px;}
		#spkmod-auras-modal .equipped .spkmod-aura-equip {background:#059669;}
		#spkmod-auras-modal .spkmod-aura-preview {flex:0 0 26px;padding:3px;}
		.spkmod-aura-card.equipped {border-color:#4ade80;background:rgba(20,83,45,.35);box-shadow:0 0 12px #4ade8047;}
		.spkmod-aura-card.locked {opacity:.58;}
		#spkmod-auras-tabs {display:flex;gap:4px;flex-wrap:nowrap;overflow-x:auto;}
		#spkmod-auras-tabs button {padding:3px 8px;font-size:10.5px;white-space:nowrap;}
		#spkmod-auras-tabs button.active {background:var(--spkmod-accent,#ffd54a);color:#0f172a;}
		#spkmod-auras-resize {position:absolute;right:2px;bottom:2px;width:16px;height:16px;cursor:nwse-resize;color:#94a3b8;user-select:none;}
		@media(max-width:480px) { #spkmod-auras-grid {grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;} .spkmod-aura-card {padding:8px;} .spkmod-aura-art {flex-wrap:wrap;} #spkmod-auras-controls {padding:8px;} #spkmod-auras-scroll {padding:8px;} }
		@media(max-height:480px) { #spkmod-auras-description {display:none;} #spkmod-auras-header {padding:5px 10px;} #spkmod-auras-controls,#spkmod-auras-status {padding:5px 10px;gap:5px;} }
	` });
	document.head.appendChild(style);
	const title = spkmodAuraUiNode("div", { id: "spkmod-auras-title" });
	const close = spkmodAuraUiButton("×", () => window.spkmodToggleAurasModal(false));
	close.id = "spkmod-auras-close";
	const header = spkmodAuraUiNode("div", { id: "spkmod-auras-header" }, [title, close]);
	const status = spkmodAuraUiNode("div", { id: "spkmod-auras-status" });
	const search = spkmodAuraUiNode("input", { id: "spkmod-auras-search", type: "search", value: spkmodAuraSearch });
	search.oninput = () => { spkmodAuraSearch = search.value; spkmodRenderAurasGrid(); };
	search.onkeydown = e => e.stopPropagation();
	function toggle(id, checked, change) {
		const input = spkmodAuraUiNode("input", { id, type: "checkbox", checked, onchange: e => change(e.target.checked) });
		return spkmodAuraUiNode("label", { style: "display:inline-flex;align-items:center;gap:5px;font-size:11px;cursor:pointer;" }, [input, spkmodAuraUiNode("span", { id: id + "-label" })]);
	}
	const top = spkmodAuraUiNode("div", { style: "display:flex;flex-wrap:wrap;gap:10px;align-items:center;" }, [search,
		toggle("spkmod-auras-share", spkmodAuraSettings.share, spkmodSetAuraSharing),
		toggle("spkmod-auras-remote", spkmodAuraSettings.showRemote, spkmodSetRemoteAurasVisible)]);
	const controls = spkmodAuraUiNode("div", { id: "spkmod-auras-controls" }, [top,
		spkmodAuraUiNode("div", { id: "spkmod-auras-tabs" }), spkmodAuraUiNode("p", { id: "spkmod-auras-description" })]);
	const grid = spkmodAuraUiNode("div", { id: "spkmod-auras-grid" });
	const scroll = spkmodAuraUiNode("div", { id: "spkmod-auras-scroll" }, [grid]);
	const resize = spkmodAuraUiNode("div", { id: "spkmod-auras-resize", text: "◢" });
	const modal = spkmodAuraUiNode("div", { id: "spkmod-auras-modal", className: "spkmod-modal hidden" }, [header, status, controls, scroll, resize]);
	modal.setAttribute("role", "dialog"); modal.setAttribute("aria-labelledby", title.id);
	document.body.appendChild(modal);
	lunHudElements.aurasModal = modal;
	if (typeof makeDraggable === "function") makeDraggable(modal, [header]);
	if (typeof makeResizable === "function") makeResizable(modal, resize, { minWidth: 320, minHeight: 280 });
	for (const el of [status, controls, scroll]) {
		for (const event of ["pointerdown", "mousedown", "keydown"]) el.addEventListener(event, e => e.stopPropagation());
	}
	for (const el of [scroll, modal]) {
		for (const event of ["wheel", "touchmove"]) el.addEventListener(event, e => e.stopPropagation(), { passive: true });
	}
	modal.addEventListener("mouseenter", () => { if (document.pointerLockElement) document.exitPointerLock?.(); });
	return modal;
}
function spkmodRenderAurasGrid() {
	const grid = document.getElementById("spkmod-auras-grid");
	if (!grid) return;
	const scroll = document.getElementById("spkmod-auras-scroll"), scrollTop = scroll.scrollTop;
	grid.replaceChildren();
	const unlocked = spkmodLocalAuraTier(), level = unlocked, query = spkmodAuraSearch.trim().toLowerCase();
	const tiers = SPKMOD_AURA_TIERS;
	const filtered = tiers.filter(theme => {
		if (spkmodAuraTab === "unlocked" && theme.level > level) return false;
		if (spkmodAuraTab === "favorites" && !spkmodAuraSettings.favorites.includes(theme.id)) return false;
		if (spkmodAuraTab.startsWith("band") && Math.floor((theme.level - 1) / 20) !== Number(spkmodAuraTab.slice(4))) return false;
		return !query || (/^\d+$/.test(query) ? theme.level === Number(query) : `${spkmodAuraName(theme)} ${t("auraTier" + (theme.family + 1))}`.toLowerCase().includes(query));
	}).sort((a, b) => Number(spkmodAuraSettings.favorites.includes(b.id)) - Number(spkmodAuraSettings.favorites.includes(a.id)) || a.level - b.level || a.id - b.id);
	let hidden = 0;
	for (const theme of filtered) {
		const tier = theme.id, available = theme.level <= level, equipped = spkmodAuraState?.tier === tier;
		if (!query && spkmodAuraTab === "all" && theme.level > level + 1) { hidden++; continue; }
		const card = spkmodAuraUiNode("div", { className: "spkmod-aura-card" + (equipped ? " equipped" : "") + (!available ? " locked" : "") });
		const favorite = spkmodAuraSettings.favorites.includes(tier);
		const fav = spkmodAuraUiButton(favorite ? "★" : "☆", () => {
			spkmodAuraSettings.favorites = favorite ? spkmodAuraSettings.favorites.filter(n => n !== tier) : [...spkmodAuraSettings.favorites, tier];
			spkmodSaveAuraSetting("spkmod-aura-favorites", spkmodAuraSettings.favorites);
			spkmodRenderAurasGrid();
		}, t(favorite ? "auraFavRemove" : "auraFavAdd"));
		fav.setAttribute("aria-label", fav.title); fav.setAttribute("aria-pressed", String(favorite));
		fav.className += " spkmod-aura-fav";
		const badges = [spkmodAuraUiNode("span", { text: t("auraLevel", theme.level), style: "color:#7dd3fc;font-size:10px;font-weight:800;background:#38bdf820;border-radius:5px;padding:2px 5px;" }), fav];
		card.appendChild(spkmodAuraUiNode("div", { style: "display:flex;justify-content:space-between;align-items:center;gap:4px;" }, badges));
		const swatches = theme.colors.map(color => spkmodAuraUiNode("span", { style: `display:inline-block;width:13px;height:13px;border-radius:50%;border:1px solid #ffffff60;background:#${color.toString(16).padStart(6, "0")};` }));
		const name = spkmodAuraName(theme);
		card.appendChild(spkmodAuraUiNode("div", { className: "spkmod-aura-art" }, [
			spkmodAuraUiNode("div", { className: "spkmod-aura-icon", innerHTML: spkmodAuraThumbnail(theme), style: `--aura-color:#${theme.colors[0].toString(16).padStart(6, "0")};background:#0f172a;` }),
			spkmodAuraUiNode("div", { style: "min-width:0;flex:1;" }, [spkmodAuraUiNode("div", { className: "spkmod-aura-name", text: name, title: name }), spkmodAuraUiNode("div", { className: "spkmod-aura-swatches" }, swatches)])
		]));
		const equip = spkmodAuraUiButton(t(!available ? "auraRequiresLevel" : equipped ? "auraEquipped" : "auraEquip", theme.level), () => void spkmodEquipAura(equipped ? 0 : tier));
		equip.className += " spkmod-aura-equip";
		equip.disabled = !available; equip.style.flex = "1";
		const preview = spkmodAuraUiButton("✨", () => void spkmodPreviewAura(tier), t("auraPreview"));
		preview.className += " spkmod-aura-preview";
		preview.setAttribute("aria-label", t("auraPreview"));
		card.appendChild(spkmodAuraUiNode("div", { style: "display:flex;gap:4px;" }, [equip, preview]));
		grid.appendChild(card);
	}
	if (!filtered.length) grid.appendChild(spkmodAuraUiNode("div", { text: t("auraEmpty"), style: "grid-column:1/-1;text-align:center;padding:24px;color:#94a3b8;" }));
	if (hidden) grid.appendChild(spkmodAuraUiNode("div", { text: t("auraMoreLocked", hidden, level + 1), style: "grid-column:1/-1;padding:14px;border:1px dashed #facc1570;border-radius:10px;color:#fde047;font-size:12px;" }));
	scroll.scrollTop = scrollTop;
}
function spkmodRefreshAurasModalUI() {
	const modal = document.getElementById("spkmod-auras-modal");
	if (!modal) return;
	const set = (id, key, ...args) => { const el = document.getElementById(id); if (el) setText(el, t(key, ...args)); };
	set("spkmod-auras-title", "auraBrowserTitle");
	set("spkmod-auras-description", "auraTip");
	set("spkmod-auras-share-label", "auraShare"); set("spkmod-auras-remote-label", "auraShowRemote");
	const close = document.getElementById("spkmod-auras-close");
	if (close) { close.title = t("auraClose"); close.setAttribute("aria-label", t("auraClose")); }
	const search = document.getElementById("spkmod-auras-search");
	if (search) { search.placeholder = t("auraSearch"); search.setAttribute("aria-label", t("auraSearch")); }
	for (const [id, value] of [["spkmod-auras-share", spkmodAuraSettings.share], ["spkmod-auras-remote", spkmodAuraSettings.showRemote]]) {
		const checkbox = document.getElementById(id); if (checkbox) checkbox.checked = value;
	}
	const status = document.getElementById("spkmod-auras-status");
	if (status) {
		const tier = spkmodAuraState?.tier;
		status.replaceChildren(spkmodAuraUiNode("span", { text: t("auraStatus", spkmodLocalAuraTier(), tier ? spkmodAuraName(SPKMOD_AURA_TIERS[tier - 1]) : t("auraNone")) }));
		if (tier) status.appendChild(spkmodAuraUiButton(t("auraUnequip"), () => void spkmodEquipAura(0)));
		const sync = spkmodAuraUiButton(t("auraResync"), () => spkmodQueueAuraSync("aura_manual_sync"));
		sync.disabled = !tier || !spkmodAuraSettings.share; status.appendChild(sync);
	}
	const tabs = document.getElementById("spkmod-auras-tabs");
	if (tabs) {
		tabs.replaceChildren();
		for (const [id, key] of [["all", "auraAll"], ["unlocked", "auraUnlocked"], ["favorites", "auraFavorites"], ...Array.from({ length: 5 }, (_, i) => ["band" + i, "auraBand" + i])]) {
			const button = spkmodAuraUiButton(t(key), () => { spkmodAuraTab = id; const scroll = document.getElementById("spkmod-auras-scroll"); if (scroll) scroll.scrollTop = 0; spkmodRefreshAurasModalUI(); });
			button.classList.toggle("active", spkmodAuraTab === id); button.setAttribute("aria-pressed", String(spkmodAuraTab === id)); tabs.appendChild(button);
		}
	}
	spkmodRenderAurasGrid();
	spkmodAuraUiSignature = spkmodGetAuraUiSignature();
}
function spkmodGetAuraUiSignature() {
	return JSON.stringify([spkmodLocalAuraTier(), spkmodAuraState?.tier || 0, spkmodAuraSettings]);
}
function spkmodRefreshAurasIfChanged() {
	const modal = document.getElementById("spkmod-auras-modal");
	if (modal && !modal.classList.contains("hidden") && spkmodAuraUiSignature !== spkmodGetAuraUiSignature()) spkmodRefreshAurasModalUI();
}
window.spkmodRefreshAurasModalUI = spkmodRefreshAurasModalUI;
window.spkmodToggleAurasModal = function (force) {
	if (!spkmodAuraSettings.enabled) return;
	const modal = spkmodBuildAurasModal();
	const open = force === undefined ? modal.classList.contains("hidden") : !!force;
	modal.classList.toggle("hidden", !open);
	if (open) {
		spkmodRefreshAurasModalUI();
		if (typeof positionModalNicely === "function") positionModalNicely(modal);
		if (typeof bringToFront === "function") bringToFront(modal);
	} else spkmodStopAuraPreview();
};
