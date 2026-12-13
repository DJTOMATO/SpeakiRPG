// Aura wardrobe, using the same card, tab, drag and resize conventions as other cosmetics.
let spkmodAuraTab = "all", spkmodAuraSearch = "", spkmodAuraUiSignature = "";
const SPKMOD_AURA_ICONS = ["🟢", "❄️", "🔥", "🌊", "⚡", "🌸", "🌀", "☀️", "🌠", "🌈"];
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
	return spkmodAuraUiNode("button", { type: "button", className: "spkmod-panel-btn", text, title, onclick });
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
		#spkmod-auras-modal {position:fixed;width:min(880px,calc(100vw - 24px));height:min(620px,calc(100vh - 32px));background:var(--spkmod-bg,rgba(15,23,42,.94));backdrop-filter:var(--spkmod-blur,blur(10px));border:2px solid var(--spkmod-accent,#ffd54a);border-radius:12px;color:#f8fafc;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 16px 42px rgba(0,0,0,.65);z-index:2147483645;font-family:Pretendard,system-ui,sans-serif;}
		#spkmod-auras-modal.hidden,body.spkmod-ui-hidden #spkmod-auras-modal {display:none!important;}
		#spkmod-auras-header {display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:rgba(15,23,42,.95);border-bottom:1px solid #ffffff20;cursor:move;user-select:none;}
		#spkmod-auras-title {font-size:14px;font-weight:800;color:var(--spkmod-accent,#ffd54a);}
		#spkmod-auras-status,#spkmod-auras-controls {padding:8px 14px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;border-bottom:1px solid #ffffff15;font-size:12px;}
		#spkmod-auras-controls {flex-direction:column;align-items:stretch;background:rgba(15,23,42,.75);}
		#spkmod-auras-description {font-size:11px;color:#cbd5e1;margin:0;}
		#spkmod-auras-search {flex:1 1 180px;min-width:120px;padding:5px 10px;border-radius:8px;border:1px solid #94a3b859;background:rgba(30,41,59,.85);color:#f8fafc;}
		#spkmod-auras-scroll {flex:1;min-height:0;overflow-y:auto;padding:10px 14px 16px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;}
		#spkmod-auras-grid {display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;}
		.spkmod-aura-card {background:rgba(30,41,59,.78);border:1.5px solid #94a3b83d;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:8px;}
		.spkmod-aura-card.equipped {border-color:#4ade80;background:rgba(20,83,45,.35);box-shadow:0 0 14px #4ade8047;}
		.spkmod-aura-card.locked {opacity:.62;}
		.spkmod-aura-card .spkmod-panel-btn {padding:4px 6px;font-size:11px;}
		#spkmod-auras-tabs {display:flex;gap:5px;flex-wrap:wrap;}
		#spkmod-auras-tabs button {padding:4px 9px;font-size:11px;}
		#spkmod-auras-tabs button.active {background:var(--spkmod-accent,#ffd54a);color:#0f172a;}
		#spkmod-auras-resize {position:absolute;right:2px;bottom:2px;width:16px;height:16px;cursor:nwse-resize;color:#94a3b8;user-select:none;}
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
	if (typeof makeResizable === "function") makeResizable(modal, resize, 320, 320);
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
	const unlocked = spkmodLocalAuraTier(), query = spkmodAuraSearch.trim().toLowerCase();
	const tiers = SPKMOD_AURA_TIERS.map((theme, i) => ({ ...theme, tier: i + 1 }));
	const filtered = tiers.filter(theme => {
		if (spkmodAuraTab === "unlocked" && theme.tier > unlocked) return false;
		if (spkmodAuraTab === "favorites" && !spkmodAuraSettings.favorites.includes(theme.tier)) return false;
		return !query || `${t(theme.name)} ${theme.motion} ${theme.tier * 10}`.toLowerCase().includes(query);
	}).sort((a, b) => Number(spkmodAuraSettings.favorites.includes(b.tier)) - Number(spkmodAuraSettings.favorites.includes(a.tier)) || a.tier - b.tier);
	let hidden = 0;
	for (const theme of filtered) {
		const tier = theme.tier, available = tier <= unlocked, equipped = spkmodAuraState?.tier === tier;
		if (!query && spkmodAuraTab === "all" && tier > unlocked + 1) { hidden++; continue; }
		const card = spkmodAuraUiNode("div", { className: "spkmod-aura-card" + (equipped ? " equipped" : "") + (!available ? " locked" : "") });
		const favorite = spkmodAuraSettings.favorites.includes(tier);
		const fav = spkmodAuraUiButton(favorite ? "★" : "☆", () => {
			spkmodAuraSettings.favorites = favorite ? spkmodAuraSettings.favorites.filter(n => n !== tier) : [...spkmodAuraSettings.favorites, tier];
			spkmodSaveAuraSetting("spkmod-aura-favorites", spkmodAuraSettings.favorites);
			spkmodRenderAurasGrid();
		}, t(favorite ? "auraFavRemove" : "auraFavAdd"));
		fav.setAttribute("aria-label", fav.title); fav.setAttribute("aria-pressed", String(favorite));
		const badges = [spkmodAuraUiNode("span", { text: t("auraLevel", tier * 10), style: "color:#7dd3fc;font-size:11px;font-weight:800;" }), fav];
		if (tier === unlocked + 1) badges.splice(1, 0, spkmodAuraUiNode("span", { text: t("auraUpcoming"), style: "font-size:10px;color:#fcd34d;" }));
		card.appendChild(spkmodAuraUiNode("div", { style: "display:flex;justify-content:space-between;align-items:center;gap:4px;" }, badges));
		card.appendChild(spkmodAuraUiNode("div", { text: SPKMOD_AURA_ICONS[tier - 1] + " " + t(theme.name), style: "font-weight:800;font-size:12px;" }));
		const swatches = theme.colors.map(color => spkmodAuraUiNode("span", { style: `display:inline-block;width:13px;height:13px;border-radius:50%;border:1px solid #ffffff60;background:#${color.toString(16).padStart(6, "0")};` }));
		card.appendChild(spkmodAuraUiNode("div", { style: "display:flex;gap:5px;" }, swatches));
		const equip = spkmodAuraUiButton(t(!available ? "auraRequiresLevel" : equipped ? "auraEquipped" : "auraEquip", tier * 10), () => void spkmodEquipAura(equipped ? 0 : tier));
		equip.disabled = !available; equip.style.flex = "1";
		const preview = spkmodAuraUiButton("✨", () => void spkmodPreviewAura(tier), t("auraPreview"));
		preview.setAttribute("aria-label", t("auraPreview"));
		card.appendChild(spkmodAuraUiNode("div", { style: "display:flex;gap:4px;" }, [equip, preview]));
		grid.appendChild(card);
	}
	if (!filtered.length) grid.appendChild(spkmodAuraUiNode("div", { text: t("auraEmpty"), style: "grid-column:1/-1;text-align:center;padding:24px;color:#94a3b8;" }));
	if (hidden) grid.appendChild(spkmodAuraUiNode("div", { text: t("auraMoreLocked", hidden, (unlocked + 1) * 10), style: "grid-column:1/-1;padding:14px;border:1px dashed #facc1570;border-radius:10px;color:#fde047;font-size:12px;" }));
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
		status.replaceChildren(spkmodAuraUiNode("span", { text: t("auraStatus", spkmodLocalAuraTier(), tier ? t(SPKMOD_AURA_TIERS[tier - 1].name) : t("auraNone")) }));
		if (tier) status.appendChild(spkmodAuraUiButton(t("auraUnequip"), () => void spkmodEquipAura(0)));
		const sync = spkmodAuraUiButton(t("auraResync"), () => spkmodQueueAuraSync("aura_manual_sync"));
		sync.disabled = !tier || !spkmodAuraSettings.share; status.appendChild(sync);
	}
	const tabs = document.getElementById("spkmod-auras-tabs");
	if (tabs) {
		tabs.replaceChildren();
		for (const [id, key] of [["all", "auraAll"], ["unlocked", "auraUnlocked"], ["favorites", "auraFavorites"]]) {
			const button = spkmodAuraUiButton(t(key), () => { spkmodAuraTab = id; spkmodRefreshAurasModalUI(); });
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
