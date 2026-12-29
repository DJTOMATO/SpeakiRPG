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
(function spkStatsWait() {
	if (window.__spkStatsStarted) return; window.__spkStatsStarted = true;
	let tries = 0;
	const iv = setInterval(() => {
		const g = window.gameState;
		const cr = g && ((g.parts && g.parts.combatResults) || g);
		if (cr && typeof cr.handleSkillResult === "function") { clearInterval(iv); try { spkStatsBoot(g); } catch (_) {} }
		else if (++tries > 600) clearInterval(iv);
	}, 500);
})();
function spkStatsBoot(gs) {
	const CFG = {
		roleMap: { 0: "dealer", 1: "tank", 2: "healer" },
		colors: { tank: "#1d3f8f", dealer: "#8f2222", healer: "#1f7a3d", unknown: "#4b5563" },
		rightMargin: 12, gap: 28, topFallback: 160, width: 250, rowH: 20, smallRowH: 16,
		title: "Damage", label: "MOD", healTitle: "Heal", takenTitle: "Damage taken",
		enabled: (function () { try { return localStorage.getItem("spkmod-stats-panel") !== "false"; } catch (_) { return true; } })(),
	};
	const RAID_ZONES = new Set([11, 12, 13, 181, 182, 281, 282, 283, 285, 910]);
	const ON_KEY = "spkmod-stats-panel", X_KEY = "spkmod-stats-x-dismissed", OPEN_KEY = "spkmod-stats-heal-open";
	const lc = s => String(s == null ? "" : s).trim().toLowerCase();
	const lsGet = k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
	const tR = (k, fb) => (typeof tCustom === "function" ? tCustom(k, fb) : fb);

	// ---- players, names, roles
	const totals = new Map(), takenTotals = new Map(), healTotals = new Map(), nameCache = new Map(), seenSkillRole = new Map(), classSeen = new Map();
	const nameFromObj = o => { if (!o || typeof o !== "object") return null; for (const k of ["name", "nickname", "playerName", "displayName", "nick"]) if (typeof o[k] === "string" && o[k].trim()) return o[k].trim(); return null; };
	const remote = () => (gs.remotePlayers && gs.remotePlayers.remotePlayers) || new Map();
	const myName = () => (gs.myPlayerName || nameFromObj(gs.myStat) || ((document.querySelector(".sr-player-card__name") || {}).innerText) || "").trim() || null;
	function nameOfId(id) {
		if (nameCache.has(id)) return nameCache.get(id);
		let n = null;
		if (id === gs.myPlayerId) n = myName();
		else { const e = remote().get && remote().get(id); if (e) n = nameFromObj(e) || nameFromObj(e.info) || nameFromObj(e.stat) || nameFromObj(e.data) || nameFromObj(e.player) || nameFromObj(e.avatar) || nameFromObj(e.container && e.container.userData); }
		if (n) nameCache.set(id, n); return n;
	}
	const isPlayerId = id => id === gs.myPlayerId || (remote().has && remote().has(id));
	const idOfName = nm => { const k = lc(nm); if (!k) return null; if (lc(myName()) === k) return gs.myPlayerId; for (const id of remote().keys()) if (lc(nameOfId(id)) === k) return id; return null; };
	const roleOfClass = c => typeof c !== "number" ? null : c === 0 ? "dealer" : c === 2 ? "healer" : "tank";      // 0 = dealer, 2 = healer, everything else = tank
	const roleOfSkill = s => (typeof s !== "number" || s < 2 || s >= 9000) ? null : s >= 21 ? CFG.roleMap[2] : s >= 11 ? CFG.roleMap[1] : CFG.roleMap[0];
	function myClassField() { const la = gs.parts && gs.parts.localAvatar; for (const o of [gs.localAvatar, la, la && la.localBaseAvatar, gs.localBaseAvatar, gs.myStat, gs.myInfo, gs]) { try { if (o && typeof o.classId === "number") return o.classId; if (o && typeof o.myClassId === "number") return o.myClassId; } catch (_) {} } return null; }
	function hotbarRole() { try { for (const sl of gs.skillHotbar.slots || []) { const r = roleOfSkill(sl && sl.skillId); if (r) return r; } } catch (_) {} return null; }
	function roleOf(id) {
		if (id == null) return null;
		if (classSeen.has(id)) return roleOfClass(classSeen.get(id));
		if (id === gs.myPlayerId) { const c = myClassField(); if (c !== null) return roleOfClass(c); const hb = hotbarRole(); if (hb) return hb; }
		const e = remote().get && remote().get(id);
		if (e && typeof e.classId === "number") return roleOfClass(e.classId);
		if (e && e.avatar && typeof e.avatar.__spkClassId === "number") return roleOfClass(e.avatar.__spkClassId);
		return seenSkillRole.get(id) || null;
	}

	// ---- counting (always, whether or not the panel is visible)
	let dirty = true, raidStartMs = 0;
	const seenRes = new WeakSet(), seenKeys = new Map(), recentKills = new Map();
	let mySessionDmg = 0;
	const healOf = r => { for (const k of ["healedAmount", "healAmount", "healed", "heal", "amountHealed", "hpHealed", "restored"]) if (typeof r[k] === "number" && r[k] > 0) return r[k]; return 0; };
	const countRes = res => {          // one result is counted once, whichever game function delivers it first
		if (!res || typeof res !== "object" || seenRes.has(res)) return; seenRes.add(res);
		const key = [res.casterId, res.targetId, res.skillId, res.targetHpAfter, res.damage, res.healedAmount].join("|"), nowT = Date.now();
		if (seenKeys.has(key) && nowT - seenKeys.get(key) < 150) return; seenKeys.set(key, nowT);
		if (seenKeys.size > 400) for (const [k, t] of seenKeys) if (nowT - t > 1000) seenKeys.delete(k);
		const fromPlayer = res.casterId != null && isPlayerId(res.casterId);
		if (typeof res.damage === "number" && res.damage > 0 && res.targetId != null && isPlayerId(res.targetId) && !fromPlayer) { takenTotals.set(res.targetId, (takenTotals.get(res.targetId) || 0) + res.damage); dirty = true; }
		if (!fromPlayer) return;
		const sr = roleOfSkill(res.skillId); if (sr && !seenSkillRole.has(res.casterId)) seenSkillRole.set(res.casterId, sr);
		const h = healOf(res); if (h > 0) { healTotals.set(res.casterId, (healTotals.get(res.casterId) || 0) + h); if (res.casterId === gs.myPlayerId) window.spkmodUnlockAchievement?.("healer"); dirty = true; }
		if (typeof res.damage === "number" && res.damage > 0 && !isPlayerId(res.targetId)) {
			if (!raidStartMs) raidStartMs = nowT;
			totals.set(res.casterId, (totals.get(res.casterId) || 0) + res.damage);
			if (res.casterId === gs.myPlayerId) {
				mySessionDmg += res.damage;
				window.spkmodUnlockAchievement?.("raider");
				if (mySessionDmg >= 10000) window.spkmodUnlockAchievement?.("dmg_10k");
				if (mySessionDmg >= 100000) window.spkmodUnlockAchievement?.("dmg_100k");
				if (mySessionDmg >= 1000000) window.spkmodUnlockAchievement?.("dmg_1m");
				if (res.targetHpAfter === 0 && res.targetId != null && res.targetId !== gs.myPlayerId) {
					const lastK = recentKills.get(res.targetId) || 0;
					if (nowT - lastK > 2500) {
						recentKills.set(res.targetId, nowT);
						if (recentKills.size > 200) for (const [tk, tt] of recentKills) if (nowT - tt > 5000) recentKills.delete(tk);
						window.spkmodRecordEnemyKill?.(1);
					}
				}
			}
			dirty = true;
		}
	};
	const cr = (gs.parts && gs.parts.combatResults) || gs;
	const origHSR = cr.handleSkillResult;
	cr.handleSkillResult = function (res) { try { countRes(res); } catch (_) {} return origHSR.apply(this, arguments); };
	if (typeof cr.applySkillResultEffects === "function") { const origASE = cr.applySkillResultEffects; cr.applySkillResultEffects = function (res) { try { countRes(res); } catch (_) {} return origASE.apply(this, arguments); }; }
	const avProto = gs.localAvatar && Object.getPrototypeOf(gs.localAvatar), origSetClass = avProto && avProto.setClassId;
	if (avProto && typeof origSetClass === "function" && !origSetClass.__spk) {
		avProto.setClassId = function (c) { try { this.__spkClassId = c; dirty = true; } catch (_) {} return origSetClass.apply(this, arguments); };
		avProto.setClassId.__spk = true;
	}
	const ve = cr.volleyEffects || gs.volleyEffects, origHandle = ve && ve.handle;      // skill meta of a cast carries the real classId
	if (ve && typeof origHandle === "function") ve.handle = function (a, b) {
		try { const cid = a && a.casterId, c = b && b.classId; if (cid != null && typeof c === "number" && isPlayerId(cid)) { classSeen.set(cid, c); dirty = true; } } catch (_) {}
		return origHandle.apply(this, arguments);
	};

	// ---- DOM
	const css = document.createElement("style"); css.id = "spk-stats-css";
	css.textContent = `
		#spk-stats { position: fixed; z-index: 60; box-sizing: border-box; display: none; flex-direction: column; gap: 6px; pointer-events: none; user-select: none; }
		#spk-stats .spk-stats__head { display: flex; align-items: center; justify-content: space-between; }
		#spk-stats .spk-stats__left { display: flex; align-items: baseline; gap: 8px; justify-content: flex-start; }
		#spk-stats .spk-x { pointer-events: auto; cursor: pointer; line-height: 1 !important; min-width: 0 !important; min-height: 0 !important; width: 18px !important; height: 14px !important; padding: 0 !important; margin: 0 !important; font-size: 9px !important; border-radius: 5px !important; display: inline-flex !important; align-items: center; justify-content: center; box-sizing: border-box; }
		#spk-stats .spk-stats__rows { display: flex; flex-direction: column; gap: 4px; }
		#spk-stats .spk-stats__heal { display: flex; flex-direction: column; gap: 5px; margin-top: 2px; }
		#spk-stats .spk-stats__takenhead, #spk-stats .spk-stats__healhead { margin-top: 4px; padding-top: 6px; border-top: 1px solid rgba(255,255,255,.18); }
		#spk-stats .spk-stats__heal[hidden] { display: none; }
		#spk-stats .spk-heal-title { font-size: 11px; }
		#spk-stats .spk-stats__takenrows, #spk-stats .spk-stats__healrows { display: flex; flex-direction: column; gap: 4px; }
		#spk-stats .spk-stats__foot { display: flex; justify-content: flex-end; margin-top: -2px; }
		#spk-stats .spk-dd { pointer-events: auto; cursor: pointer; line-height: 1; min-width: 0; width: 16px; height: 12px; padding: 0; font-size: 9px; display: inline-flex; align-items: center; justify-content: center; background: #3a3d44 !important; color: #8d9098 !important; border: 0 !important; border-radius: 4px !important; box-shadow: none !important; text-shadow: none !important; opacity: .85; }
		#spk-stats .spk-dd:hover { background: #4a4e57 !important; color: #b6b9c0 !important; opacity: 1; }
		#spk-stats .spk-copy:hover { background: #4a4e57 !important; color: #fff !important; }
		#spk-stats .spk-row.spk-small { font-size: 10px; }
		#spk-stats .spk-row { position: relative; overflow: hidden; display: flex; align-items: center; justify-content: space-between; padding: 0 10px; color: #fff; font-weight: 700; font-size: 11px; text-shadow: 0 1px 2px rgba(0,0,0,.85); }
		#spk-stats .spk-row__fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0%; transition: width .35s ease-out; }
		#spk-stats .spk-row__name, #spk-stats .spk-row__dmg { position: relative; z-index: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
		#spk-stats .spk-row__name { flex: 1 1 auto; min-width: 0; }                                  /* long names get cut with ... */
		#spk-stats .spk-row__dmg { flex: 0 0 auto; margin-left: 8px; font-variant-numeric: tabular-nums; overflow: visible; text-overflow: clip; }   /* the damage text is never cut */`;
	document.head.appendChild(css);
	const root = document.createElement("div"); root.id = "spk-stats";
	root.innerHTML = '<div class="sr-party__header spk-stats__head" style="cursor:move;pointer-events:auto;" title="Drag to move (double-click to reset)"><span class="spk-stats__left"><span class="sr-party__title"></span><span class="sr-party__count"></span></span><span style="display:inline-flex;align-items:center;gap:4px;"><button type="button" class="sr-btn spk-cd" title="Start 3-2-1 pull countdown" style="pointer-events:auto;cursor:pointer;line-height:1;min-width:0;height:16px;padding:0 5px;font-size:9px;font-weight:700;border-radius:4px;display:inline-flex;align-items:center;justify-content:center;background:#3a3d44;color:#fde047;border:0;white-space:nowrap;">⏱</button><button type="button" class="sr-btn spk-copy" title="Copy raid damage summary to clipboard" style="pointer-events:auto;cursor:pointer;line-height:1;min-width:0;height:16px;padding:0 5px;font-size:9px;font-weight:700;border-radius:4px;display:inline-flex;align-items:center;justify-content:center;background:#3a3d44;color:#e5e7eb;border:0;white-space:nowrap;">Copy</button><button type="button" class="sr-btn sr-btn--danger spk-x" title="Hide (shows again at the next raid or with spkStats.show())">X</button></span></div><div class="spk-stats__rows"></div><div class="spk-stats__heal" hidden><div class="spk-stats__takenhead"><span class="sr-party__title spk-heal-title spk-taken-title"></span></div><div class="spk-stats__takenrows"></div><div class="spk-stats__healhead"><span class="sr-party__title spk-heal-title spk-heal-only"></span></div><div class="spk-stats__healrows"></div></div><div class="spk-stats__foot"><button type="button" class="sr-btn spk-dd" title="Healing">\u25BE</button></div>';
	document.body.appendChild(root);
	const titleEl = root.querySelector(".sr-party__title"), countEl = root.querySelector(".sr-party__count"), rowsEl = root.querySelector(".spk-stats__rows");
	const headEl = root.querySelector(".spk-stats__head"), copyBtn = root.querySelector(".spk-copy"), cdBtn = root.querySelector(".spk-cd");
	const xBtn = root.querySelector(".spk-x"), healEl = root.querySelector(".spk-stats__heal"), healRowsEl = root.querySelector(".spk-stats__healrows"), takenRowsEl = root.querySelector(".spk-stats__takenrows"), ddBtn = root.querySelector(".spk-dd");
	const PB_KEY = "spkmod-stats-pb-dps";
	let pbDpsByZone = {};
	try { const rawPb = JSON.parse(lsGet(PB_KEY) || "{}"); if (rawPb && typeof rawPb === "object") pbDpsByZone = rawPb; } catch (_) {}
	let cdTimer = null, cdOverlay = null;
	const stopCountdown = () => {
		if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
		if (cdOverlay) { cdOverlay.remove(); cdOverlay = null; }
	};
	const beep = (freq, dur = 0.09) => {
		try {
			const AC = window.AudioContext || window.webkitAudioContext;
			if (!AC) return;
			const ac = window.__spkStatsAc || (window.__spkStatsAc = new AC());
			if (ac.state === "suspended") ac.resume().catch(() => {});
			const osc = ac.createOscillator(), g = ac.createGain();
			osc.frequency.value = freq; g.gain.value = 0.08;
			osc.connect(g); g.connect(ac.destination);
			osc.start(); osc.stop(ac.currentTime + dur);
		} catch (_) {}
	};
	cdBtn.addEventListener("mousedown", e => e.stopPropagation());
	cdBtn.addEventListener("click", e => {
		e.stopPropagation();
		if (cdTimer) { stopCountdown(); return; }
		let step = 3;
		cdOverlay = document.createElement("div");
		cdOverlay.style.cssText = "position:fixed;top:28%;left:50%;transform:translate(-50%,-50%);z-index:2147483645;font-size:64px;font-weight:900;color:#fde047;text-shadow:0 4px 18px rgba(0,0,0,0.9);pointer-events:none;transition:transform 0.15s ease-out;";
		document.body.appendChild(cdOverlay);
		const showStep = () => {
			if (!cdOverlay) return;
			if (step > 0) {
				cdOverlay.textContent = String(step);
				cdOverlay.style.color = step === 1 ? "#fb923c" : "#fde047";
				beep(step === 1 ? 660 : 480, 0.1);
			} else if (step === 0) {
				cdOverlay.textContent = "GO!";
				cdOverlay.style.color = "#4ade80";
				beep(880, 0.18);
			} else {
				stopCountdown();
				return;
			}
			step--;
		};
		showStep();
		cdTimer = setInterval(showStep, 1000);
	});
	const POS_KEY = "spkmod-stats-pos";
	let dragging = false, dOffX = 0, dOffY = 0;
	headEl.addEventListener("mousedown", e => {
		if (window.spkmodUiLocked) return;
		if (e.target === xBtn || e.target === copyBtn || e.target === cdBtn) return;
		const r = root.getBoundingClientRect();
		dragging = true; dOffX = e.clientX - r.left; dOffY = e.clientY - r.top;
		e.stopPropagation(); e.preventDefault();
	});
	window.addEventListener("mousemove", e => {
		if (!dragging) return;
		const L = Math.max(0, Math.min(window.innerWidth - 80, e.clientX - dOffX));
		const T = Math.max(0, Math.min(window.innerHeight - 40, e.clientY - dOffY));
		root.style.left = Math.round(L) + "px"; root.style.top = Math.round(T) + "px";
		lsSet(POS_KEY, JSON.stringify({ left: Math.round(L), top: Math.round(T) }));
	});
	window.addEventListener("mouseup", () => { dragging = false; });
	headEl.addEventListener("dblclick", e => { if (e.target === xBtn || e.target === copyBtn || e.target === cdBtn) return; try { localStorage.removeItem(POS_KEY); } catch (_) {} place(); });
	const pullHistory = []; // max 5 archived pull snapshots
	let viewPullIdx = -1; // -1 = Live
	let pullCounter = 0;
	const histWrap = document.createElement("span");
	histWrap.style.cssText = "display:none;align-items:center;gap:3px;margin-right:auto;pointer-events:auto;font-size:10px;opacity:.9;";
	const prevPullBtn = document.createElement("button");
	prevPullBtn.type = "button"; prevPullBtn.textContent = "‹"; prevPullBtn.title = "Previous pull";
	prevPullBtn.style.cssText = "cursor:pointer;background:#3a3d44;color:#e5e7eb;border:0;border-radius:3px;width:14px;height:13px;padding:0;line-height:1;font-size:10px;";
	const pullLbl = document.createElement("span");
	pullLbl.textContent = "Live";
	pullLbl.style.cssText = "font-weight:700;min-width:34px;text-align:center;";
	const nextPullBtn = document.createElement("button");
	nextPullBtn.type = "button"; nextPullBtn.textContent = "›"; nextPullBtn.title = "Next pull";
	nextPullBtn.style.cssText = prevPullBtn.style.cssText;
	histWrap.append(prevPullBtn, pullLbl, nextPullBtn);
	const footEl = root.querySelector(".spk-stats__foot");
	if (footEl) footEl.insertBefore(histWrap, ddBtn);
	const syncPullUi = () => {
		histWrap.style.display = pullHistory.length > 0 ? "inline-flex" : "none";
		pullLbl.textContent = viewPullIdx < 0 ? tR("raidLive", "Live") : `P${pullHistory[viewPullIdx]?.num ?? viewPullIdx + 1}`;
	};
	prevPullBtn.onclick = e => {
		e.stopPropagation();
		if (!pullHistory.length) return;
		viewPullIdx = viewPullIdx < 0 ? pullHistory.length - 1 : Math.max(0, viewPullIdx - 1);
		syncPullUi(); dirty = true; try { update(); } catch (_) {}
	};
	nextPullBtn.onclick = e => {
		e.stopPropagation();
		if (viewPullIdx < 0) return;
		viewPullIdx = viewPullIdx >= pullHistory.length - 1 ? -1 : viewPullIdx + 1;
		syncPullUi(); dirty = true; try { update(); } catch (_) {}
	};
	function archiveCurrentPull() {
		const totalDmg = [...totals.values()].reduce((a, b) => a + b, 0);
		if (totalDmg <= 0) return;
		pullCounter++;
		const durationSec = raidStartMs ? Math.max(1, (Date.now() - raidStartMs) / 1000) : 1;
		const list = roster().map(n => {
			const id = idOfName(n);
			return { name: n, id, dmg: id != null ? totals.get(id) || 0 : 0, taken: id != null ? takenTotals.get(id) || 0 : 0, heal: id != null ? healTotals.get(id) || 0 : 0, role: roleOf(id) || "unknown" };
		});
		pullHistory.push({ num: pullCounter, durationSec, totalDmg, list });
		if (pullHistory.length > 5) pullHistory.shift();
		viewPullIdx = -1;
		syncPullUi();
	}

	copyBtn.addEventListener("click", e => {
		e.stopPropagation();
		const snap = (viewPullIdx >= 0 && pullHistory[viewPullIdx]) ? pullHistory[viewPullIdx] : null;
		const elapsed = snap ? snap.durationSec : (raidStartMs ? Math.max(1, (Date.now() - raidStartMs) / 1000) : 0);
		const mmss = elapsed >= 1 ? `${Math.floor(elapsed / 60)}:${String(Math.floor(elapsed % 60)).padStart(2, "0")}` : "0:00";
		const listForCopy = snap
			? snap.list
			: roster().map(n => { const id = idOfName(n); return { name: n, dmg: id != null ? totals.get(id) || 0 : 0 }; });
		const totalPartyDmg = listForCopy.reduce((a, b) => a + (b.dmg || 0), 0);
		const lines = listForCopy.map(p => `${p.name}: ${fmt(p.dmg)}${elapsed >= 1 ? ` (${fmtDps(p.dmg / elapsed)}/s)` : ""}`);
		const pbVal = pbDpsByZone[String(gs.zoneId ?? "0")] || 0;
		const tag = snap ? `Pull #${snap.num}` : "Live";
		const txt = `[Raid Damage - ${tag} | ${mmss} | Total: ${fmt(totalPartyDmg)}${pbVal > 0 ? ` | PB: ${fmtDps(pbVal)}/s` : ""}] ` + lines.join(" | ");
		const onCopied = () => {
			copyBtn.textContent = tR("raidCopied", "✓ Copied");
			if (typeof chatLog === "function") chatLog("📋 " + tR("raidCopied", "✓ Copied"));
			setTimeout(() => { copyBtn.textContent = tR("raidCopyBtn", "Copy"); }, 1500);
		};
		const fallbackCopy = () => {
			try {
				const ta = document.createElement("textarea");
				ta.value = txt;
				ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;";
				document.body.appendChild(ta);
				ta.focus();
				ta.select();
				const ok = document.execCommand("copy");
				ta.remove();
				if (ok) onCopied();
			} catch (_) {}
		};
		if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
			navigator.clipboard.writeText(txt).then(onCopied).catch(fallbackCopy);
		} else {
			fallbackCopy();
		}
	});
	copyBtn.addEventListener("mousedown", e => e.stopPropagation());
	const announce = on => { try { window.dispatchEvent(new CustomEvent("spk-stats-enabled", { detail: !!on })); } catch (_) {} };
	let forced = null, active = false, wasIn = false, healOpen = lsGet(OPEN_KEY) === "true", styled = null;
	if (lsGet(X_KEY) === "true") xBtn.remove();            // dismissed once: the X never comes back, only the settings checkbox decides
	xBtn.addEventListener("click", e => { e.stopPropagation(); CFG.enabled = false; forced = null; lsSet(ON_KEY, "false"); lsSet(X_KEY, "true"); xBtn.remove(); announce(false); tick(); });
	xBtn.addEventListener("mousedown", e => e.stopPropagation());
	root.querySelector(".spk-heal-only").textContent = CFG.healTitle; root.querySelector(".spk-taken-title").textContent = CFG.takenTitle;
	titleEl.textContent = CFG.title; countEl.textContent = CFG.label;
	const syncDD = () => { healEl.hidden = !healOpen; ddBtn.textContent = healOpen ? "\u25B4" : "\u25BE"; };
	syncDD();
	ddBtn.addEventListener("click", e => { e.stopPropagation(); healOpen = !healOpen; lsSet(OPEN_KEY, String(healOpen)); syncDD(); dirty = true; });
	ddBtn.addEventListener("mousedown", e => e.stopPropagation());
	const rows = new Map(), healRows = new Map(), takenRows = new Map();
	const healNote = document.createElement("div"); healNote.textContent = tR("raidNoHealer", "No healer in the party"); healNote.style.cssText = "font-size:11px;opacity:.6;padding:2px 2px"; healNote.hidden = true; healEl.appendChild(healNote);
	const applyRaidI18n = () => {
		titleEl.textContent = tR("raidDamageTitle", CFG.title);
		root.querySelector(".spk-heal-only").textContent = tR("raidHealTitle", CFG.healTitle);
		root.querySelector(".spk-taken-title").textContent = tR("raidTakenTitle", CFG.takenTitle);
		copyBtn.textContent = tR("raidCopyBtn", "Copy");
		copyBtn.title = tR("raidCopyTip", "Copy raid damage summary to clipboard");
		cdBtn.title = tR("raidCountdownTip", "Start 3-2-1 pull countdown");
		prevPullBtn.title = tR("raidPrevPull", "Previous pull");
		nextPullBtn.title = tR("raidNextPull", "Next pull");
		healNote.textContent = tR("raidNoHealer", "No healer in the party");
		syncPullUi();
	};
	applyRaidI18n();
	if (typeof window.spkmodI18nRenderers !== "undefined" && Array.isArray(window.spkmodI18nRenderers)) {
		window.spkmodI18nRenderers.push(applyRaidI18n);
	}

	function copyStyle() {          // look (background, radius, padding, font, bar track) is copied from the real Party window
		const p = document.querySelector(".sr-party"), tr = document.querySelector(".sr-party__hp-track"), key = p ? "p" : "d";
		if (styled === key && !(p && !root.__fromParty)) return; styled = key;
		const cs = p ? getComputedStyle(p) : null, ts = tr ? getComputedStyle(tr) : null;
		root.style.background = cs ? cs.backgroundColor : "rgba(48,58,78,.92)"; if (cs && cs.backgroundImage && cs.backgroundImage !== "none") root.style.backgroundImage = cs.backgroundImage;
		root.style.borderRadius = cs ? cs.borderRadius : "12px"; root.style.padding = cs ? cs.padding : "10px 12px"; root.style.boxShadow = cs ? cs.boxShadow : "0 4px 14px rgba(0,0,0,.35)";
		root.style.fontFamily = cs ? cs.fontFamily : "system-ui,sans-serif"; root.style.border = cs && cs.borderTopWidth !== "0px" ? cs.borderTopWidth + " " + cs.borderTopStyle + " " + cs.borderTopColor : "none";
		root.style.color = cs ? cs.color : "#fff"; root.style.backdropFilter = cs && cs.backdropFilter !== "none" ? cs.backdropFilter : "";
		const zi = cs && parseInt(cs.zIndex, 10); root.style.zIndex = String(Number.isFinite(zi) ? zi : 60);
		root.__track = { bg: ts ? ts.backgroundColor : "rgba(20,24,32,.85)", r: ts ? ts.borderRadius : "8px" }; root.__fromParty = !!p;
		for (const r of [...rows.values(), ...healRows.values(), ...takenRows.values()]) { r.el.style.background = root.__track.bg; r.el.style.borderRadius = root.__track.r; }
	}
	function xLook() {
		const bg = getComputedStyle(xBtn).backgroundColor;
		if (!bg || bg === "rgba(0, 0, 0, 0)" || bg === "transparent") Object.assign(xBtn.style, { background: "#ef4a5a", color: "#fff", border: "0", boxShadow: "0 2px 0 rgba(0,0,0,.25)" });
	}
	function mapBottom() {          // bottom edge of the (collapsible) map UI in the top-right area, or null
		const H = window.innerHeight, W = window.innerWidth; let bottom = null;
		for (const sel of ['[class*="minimap" i]', '[id*="minimap" i]', '[class*="mini-map" i]', '[class*="sr-map" i]', '[id*="sr-map" i]', '[class*="worldmap" i]']) {
			let list = []; try { list = document.querySelectorAll(sel); } catch (_) {}
			for (const e of list) {
				if (e === root || root.contains(e)) continue; const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
				if (r.width < 20 || r.height < 12 || cs.visibility === "hidden" || cs.display === "none") continue;
				if (r.left < W * 0.5 || r.top > H * 0.5 || r.width > W * 0.6 || r.height > H * 0.7) continue;
				if (bottom === null || r.bottom > bottom) bottom = r.bottom;
			}
		}
		return bottom;
	}
	function place() {          // saved pos if dragged, else directly under the map UI
		const set = (k, v) => { if (root.style[k] !== v) root.style[k] = v; };
		set("width", CFG.width + "px");
		const saved = lsGet(POS_KEY);
		if (saved) {
			try {
				const p = JSON.parse(saved);
				if (Number.isFinite(p.left) && Number.isFinite(p.top)) {
					set("left", Math.max(0, Math.min(window.innerWidth - 80, p.left)) + "px");
					set("top", Math.max(0, Math.min(window.innerHeight - 40, p.top)) + "px");
					return;
				}
			} catch (_) {}
		}
		const mb = mapBottom(), T = mb !== null ? mb + CFG.gap : CFG.topFallback, L = Math.max(0, window.innerWidth - CFG.width - CFG.rightMargin);
		set("left", Math.round(L) + "px"); set("top", Math.round(T) + "px");
	}
	const fmt = n => Math.round(n).toLocaleString("en-US");
	const fmtDps = n => n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(Math.round(n));
	const isVis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
	function roster() {            // you + the members listed in the visible Party window (max 4)
		const names = new Map(), add = n => { n = (n || "").trim(); if (n) names.set(lc(n), n); };
		add(myName());
		[...document.querySelectorAll(".sr-party .sr-party__list .sr-party__member .sr-party__name")].filter(isVis).map(e => e.textContent).forEach(add);
		return [...names.values()].slice(0, 4);
	}
	function paint(container, map, items, sum, top, rowH, small) {      // bar = value relative to the top value, text = value (share of the sum)
		const keep = new Set();
		items.forEach((p, i) => {
			keep.add(p.key); let r = map.get(p.key);
			if (!r) {
				const el = document.createElement("div"); el.className = "spk-row" + (small ? " spk-small" : ""); el.style.height = rowH + "px"; if (root.__track) { el.style.background = root.__track.bg; el.style.borderRadius = root.__track.r; }
				el.innerHTML = '<div class="spk-row__fill"></div><span class="spk-row__name"></span><span class="spk-row__dmg"></span>';
				r = { el, fill: el.firstChild, nm: el.children[1], dmg: el.children[2], name: "", dtxt: "", w: "", col: "" }; map.set(p.key, r); container.appendChild(el);
			}
			const dpsSuffix = (!small && raidStartMs && Date.now() - raidStartMs >= 1000) ? ` · ${fmtDps(p.val / ((Date.now() - raidStartMs) / 1000))}/s` : "";
			const w = (top > 0 ? Math.max(0, Math.min(100, p.val / top * 100)) : 0).toFixed(1) + "%", dtxt = fmt(p.val) + " (" + (sum > 0 ? Math.round(p.val / sum * 100) : 0) + "%)" + dpsSuffix;
			if (r.name !== p.name) { r.nm.textContent = p.name; r.name = p.name; }
			if (r.dtxt !== dtxt) { r.dmg.textContent = dtxt; r.dtxt = dtxt; }
			if (r.w !== w) { r.fill.style.width = w; r.w = w; }
			if (r.col !== p.col) { r.fill.style.background = p.col; r.col = p.col; }
			r.el.style.order = String(i); r.el.title = p.tip + ": " + dtxt;
		});
		for (const [k, r] of map) if (!keep.has(k)) { r.el.remove(); map.delete(k); }
	}
	const sumOf = (list, f) => list.reduce((a, b) => a + f(b), 0), maxOf = (list, f) => list.reduce((a, b) => Math.max(a, f(b)), 0);
	function update() {
		dirty = false; copyStyle(); xLook(); place(); syncPullUi();
		const snap = (viewPullIdx >= 0 && pullHistory[viewPullIdx]) ? pullHistory[viewPullIdx] : null;
		const list = snap ? snap.list : roster().map(n => { const id = idOfName(n); return { name: n, id, dmg: id != null ? totals.get(id) || 0 : 0, taken: id != null ? takenTotals.get(id) || 0 : 0, heal: id != null ? healTotals.get(id) || 0 : 0, role: roleOf(id) || "unknown" }; });
		if (!snap && raidStartMs && gs.myPlayerId != null) {
			const elSec = (Date.now() - raidStartMs) / 1000;
			if (elSec >= 5) {
				const myDps = (totals.get(gs.myPlayerId) || 0) / elSec;
				const zk = String(gs.zoneId ?? "0");
				if (myDps > (pbDpsByZone[zk] || 0)) {
					pbDpsByZone[zk] = Math.round(myDps);
					lsSet(PB_KEY, JSON.stringify(pbDpsByZone));
				}
			}
		}
		const zkNow = String(gs.zoneId ?? "0");
		const curPb = pbDpsByZone[zkNow] || 0;
		countEl.textContent = curPb > 0 ? `${CFG.label} · 🏆 ${fmtDps(curPb)}/s` : CFG.label;
		countEl.title = curPb > 0 ? `Personal Best DPS in zone ${zkNow}: ${fmt(curPb)}/s` : "";
		const byName = (f) => (a, b) => f(b) - f(a) || a.name.localeCompare(b.name), col = p => CFG.colors[p.role] || CFG.colors.unknown;
		const item = f => p => ({ key: lc(p.name), name: p.name, val: f(p), col: col(p), tip: p.name + " (" + p.role + ")" });
		const dmg = p => p.dmg, taken = p => p.taken, heal = p => p.heal;
		const byDmg = [...list].sort(byName(dmg));
		paint(rowsEl, rows, byDmg.map(item(dmg)), sumOf(list, dmg), maxOf(list, dmg), CFG.rowH, false);
		if (healOpen) {
			const byTaken = [...list].sort(byName(taken));
			paint(takenRowsEl, takenRows, byTaken.map(item(taken)), sumOf(list, taken), maxOf(list, taken), CFG.smallRowH, true);
			const healers = list.filter(p => p.role === "healer").sort(byName(heal));
			paint(healRowsEl, healRows, healers.map(item(heal)), sumOf(list, heal), maxOf(healers, heal), CFG.smallRowH, true);
			healNote.hidden = healers.length > 0;
		} else { takenRows.forEach(r => r.el.remove()); takenRows.clear(); healRows.forEach(r => r.el.remove()); healRows.clear(); healNote.hidden = true; }
	}

	// ---- raid detection: counting starts at the raid START, the checkbox only decides visibility
	const inRaidNow = () => { try { return (typeof gs.isInRaid === "function" && !!gs.isInRaid()) || RAID_ZONES.has(gs.zoneId); } catch (_) { return false; } };
	wasIn = inRaidNow();
	function tick() {
		if (typeof document !== "undefined" && document.hidden) return;
		const now = inRaidNow();
		if (now && !wasIn) { raidStartMs = 0; totals.clear(); healTotals.clear(); takenTotals.clear(); viewPullIdx = -1; active = true; dirty = true; }
		if (!now && wasIn) { archiveCurrentPull(); raidStartMs = 0; totals.clear(); healTotals.clear(); takenTotals.clear(); [rows, takenRows, healRows].forEach(m => { m.forEach(r => r.el.remove()); m.clear(); }); forced = null; active = false; dirty = true; }
		wasIn = now;
		const show = CFG.enabled && (forced !== null ? forced : active);
		root.style.display = show ? "flex" : "none";
		if (show) { try { update(); } catch (_) {} }
	}
	setInterval(tick, 300);
	tick();
	window.spkStats = {
		cfg: CFG,
		setEnabled(on) { CFG.enabled = !!on; lsSet(ON_KEY, String(!!on)); if (on && inRaidNow()) active = true; announce(on); tick(); },     // used by the settings checkbox
		show() { forced = true; tick(); }, hide() { forced = false; tick(); }, auto() { forced = null; tick(); },
		reset() { archiveCurrentPull(); raidStartMs = 0; totals.clear(); healTotals.clear(); takenTotals.clear(); dirty = true; tick(); },
		history: pullHistory
	};
}
