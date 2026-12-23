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
const SPKMOD_CSS_SNIPPETS = [
	{
		key: "customCssSnippetDarkGlass",
		defaultLabel: "Dark Glass Panels",
		code: `/* Dark Glass Panels */\n.spkmod-panel-cat, #spkmod-settings-modal, #spkmod-bbs-modal, #spkmod-quests-modal {\n  background: rgba(10, 10, 15, 0.75) !important;\n  backdrop-filter: blur(8px) !important;\n  border: 1px solid rgba(255, 255, 255, 0.15) !important;\n}\n`
	},
	{
		key: "customCssSnippetGolden",
		defaultLabel: "Golden Fantasy Theme",
		code: `/* Golden Fantasy Theme */\n.spkmod-panel-btn, .spkmod-panel-combo {\n  border-color: #d4af37 !important;\n  color: #f7e7a9 !important;\n  box-shadow: 0 0 5px rgba(212, 175, 55, 0.4) !important;\n}\n#spkmod-hud, #spkmod-settings-modal {\n  border: 2px solid #d4af37 !important;\n}\n`
	},
	{
		key: "customCssSnippetCyberpunk",
		defaultLabel: "Cyberpunk Neon Cyan",
		code: `/* Cyberpunk Neon Cyan */\n#spkmod-hud, #spkmod-settings-modal, #spkmod-bbs-modal, #spkmod-quests-modal, #spkmod-css-modal {\n  border: 1.5px solid #00f0ff !important;\n  box-shadow: 0 0 12px rgba(0, 240, 255, 0.5) !important;\n}\n.spkmod-panel-btn {\n  border-color: #00f0ff !important;\n  color: #00f0ff !important;\n}\n`
	},
	{
		key: "customCssSnippetCompactHud",
		defaultLabel: "Compact HUD",
		code: `/* Compact HUD */\n#spkmod-hud {\n  padding: 4px 6px !important;\n  gap: 2px !important;\n  opacity: 0.85 !important;\n}\n#spkmod-hud:hover {\n  opacity: 1 !important;\n}\n`
	},
	{
		key: "customCssSnippetCustomFont",
		defaultLabel: "Custom Game Font",
		code: `/* Custom Game Font */\nbody, button, input, select, textarea, #spkmod-main {\n  font-family: 'Segoe UI', system-ui, sans-serif !important;\n}\n`
	}
];

var lunCustomCssStyleElement = null;
var lunCustomCssProfiles = { "Default": SPKMOD_DEFAULT_CSS };
var lunCustomCssActiveProfile = "Default";
var lunCustomCssEnabled = true;
var lunCustomCssLivePreview = true;
var lunCustomCssHasUnsavedChanges = false;
var lunCustomCssLivePreviewTimer = null;

function loadCustomCssData() {
	if (typeof window !== "undefined" && window.localStorage) {
		try {
			const savedProfiles = localStorage.getItem(SPKMOD_CSS_STORAGE_PROFILES);
			if (savedProfiles) {
				const parsed = JSON.parse(savedProfiles);
				if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && Object.keys(parsed).length > 0) {
					lunCustomCssProfiles = parsed;
				}
			}
		} catch (_) {}

		try {
			const savedActive = localStorage.getItem(SPKMOD_CSS_STORAGE_ACTIVE);
			if (savedActive && lunCustomCssProfiles[savedActive] !== undefined) {
				lunCustomCssActiveProfile = savedActive;
			} else {
				lunCustomCssActiveProfile = Object.keys(lunCustomCssProfiles)[0] || "Default";
			}
		} catch (_) {}

		try {
			const savedEnabled = localStorage.getItem(SPKMOD_CSS_STORAGE_ENABLED);
			if (savedEnabled !== null) {
				lunCustomCssEnabled = savedEnabled === "true";
			}
		} catch (_) {}

		try {
			const savedLive = localStorage.getItem(SPKMOD_CSS_STORAGE_LIVE_PREVIEW);
			if (savedLive !== null) {
				lunCustomCssLivePreview = savedLive === "true";
			}
		} catch (_) {}
	}
	if (!lunCustomCssProfiles[lunCustomCssActiveProfile]) {
		lunCustomCssProfiles[lunCustomCssActiveProfile] = SPKMOD_DEFAULT_CSS;
	}
}

function saveCustomCssData() {
	if (typeof window !== "undefined" && window.localStorage) {
		try {
			localStorage.setItem(SPKMOD_CSS_STORAGE_PROFILES, JSON.stringify(lunCustomCssProfiles));
			localStorage.setItem(SPKMOD_CSS_STORAGE_ACTIVE, lunCustomCssActiveProfile);
			localStorage.setItem(SPKMOD_CSS_STORAGE_ENABLED, lunCustomCssEnabled ? "true" : "false");
			localStorage.setItem(SPKMOD_CSS_STORAGE_LIVE_PREVIEW, lunCustomCssLivePreview ? "true" : "false");
		} catch (_) {}
	}
}

function applyCustomCss(cssText) {
	if (!lunCustomCssStyleElement) {
		lunCustomCssStyleElement = document.getElementById("spkmod-custom-css");
		if (!lunCustomCssStyleElement) {
			lunCustomCssStyleElement = document.createElement("style");
			lunCustomCssStyleElement.id = "spkmod-custom-css";
			document.head.appendChild(lunCustomCssStyleElement);
		}
	}
	if (!lunCustomCssEnabled) {
		lunCustomCssStyleElement.textContent = "";
		return;
	}
	const code = typeof cssText === "string" ? cssText : (lunCustomCssProfiles[lunCustomCssActiveProfile] || "");
	lunCustomCssStyleElement.textContent = code;
	// Guarantee maximum cascade priority over game stylesheets and SpeakiMod defaults by re-appending to the end of <head>
	if (lunCustomCssStyleElement.parentNode === document.head) {
		document.head.appendChild(lunCustomCssStyleElement);
	}
}

function updateCustomCssStatus(saved) {
	lunCustomCssHasUnsavedChanges = !saved;
	if (customCssModalElements.statusBadge) {
		if (saved) {
			customCssModalElements.statusBadge.innerText = tCustom("customCssSaved", "✓ Saved");
			customCssModalElements.statusBadge.style.color = "#4ade80";
			customCssModalElements.statusBadge.style.borderColor = "rgba(74, 222, 128, 0.4)";
		} else {
			customCssModalElements.statusBadge.innerText = tCustom("customCssUnsaved", "● Unsaved");
			customCssModalElements.statusBadge.style.color = "#fbbf24";
			customCssModalElements.statusBadge.style.borderColor = "rgba(251, 191, 36, 0.4)";
		}
	}
}

function updateCustomCssProfileDropdown() {
	if (!customCssModalElements.profileSelect) return;
	const sel = customCssModalElements.profileSelect;
	sel.innerHTML = "";
	const names = Object.keys(lunCustomCssProfiles);
	if (names.length === 0) {
		lunCustomCssProfiles["Default"] = SPKMOD_DEFAULT_CSS;
		names.push("Default");
	}
	names.forEach(name => {
		const opt = document.createElement("option");
		opt.value = name;
		opt.innerText = name;
		if (name === lunCustomCssActiveProfile) opt.selected = true;
		sel.appendChild(opt);
	});
}

function loadActiveProfileIntoEditor() {
	if (customCssModalElements.textarea) {
		customCssModalElements.textarea.value = lunCustomCssProfiles[lunCustomCssActiveProfile] || "";
	}
	updateCustomCssStatus(true);
}

function saveAndApplyCustomCss() {
	if (customCssModalElements.textarea) {
		lunCustomCssProfiles[lunCustomCssActiveProfile] = customCssModalElements.textarea.value;
	}
	saveCustomCssData();
	applyCustomCss();
	updateCustomCssStatus(true);
}

function insertCssSnippet(snippetCode) {
	if (!snippetCode || !customCssModalElements.textarea) return;
	const ta = customCssModalElements.textarea;
	const start = ta.selectionStart;
	const end = ta.selectionEnd;
	const val = ta.value;
	const insert = (start > 0 && val[start - 1] !== "\n" ? "\n" : "") + snippetCode + (snippetCode.endsWith("\n") ? "" : "\n");
	ta.value = val.substring(0, start) + insert + val.substring(end);
	ta.selectionStart = ta.selectionEnd = start + insert.length;
	ta.focus();
	updateCustomCssStatus(false);
	if (lunCustomCssLivePreview && lunCustomCssEnabled) {
		clearTimeout(lunCustomCssLivePreviewTimer);
		lunCustomCssLivePreviewTimer = setTimeout(() => {
			applyCustomCss(ta.value);
		}, 150);
	}
}

function renderCustomCssSnippetsDropdown() {
	if (!customCssModalElements.snippetsSelect) return;
	const sel = customCssModalElements.snippetsSelect;
	sel.innerHTML = "";
	const placeholder = document.createElement("option");
	placeholder.value = "";
	placeholder.innerText = "📋 " + tCustom("customCssSnippets", "Snippets");
	sel.appendChild(placeholder);
	SPKMOD_CSS_SNIPPETS.forEach((snip, i) => {
		const opt = document.createElement("option");
		opt.value = String(i);
		opt.innerText = tCustom(snip.key, snip.defaultLabel);
		sel.appendChild(opt);
	});
}

function renderCustomCssExportDropdown() {
	if (!customCssModalElements.exportSelect) return;
	const sel = customCssModalElements.exportSelect;
	sel.innerHTML = "";
	const placeholder = document.createElement("option");
	placeholder.value = "";
	placeholder.innerText = "📤 " + tCustom("customCssExport", "Export");
	sel.appendChild(placeholder);

	const optCss = document.createElement("option");
	optCss.value = "css";
	optCss.innerText = tCustom("customCssExportCss", "Export .css");
	sel.appendChild(optCss);

	const optJson = document.createElement("option");
	optJson.value = "json";
	optJson.innerText = tCustom("customCssExportAll", "Export All (.json)");
	sel.appendChild(optJson);

	const optCopy = document.createElement("option");
	optCopy.value = "copy";
	optCopy.innerText = tCustom("customCssCopyClipboard", "Copy CSS");
	sel.appendChild(optCopy);
}

function downloadTextFile(filename, text, mimeType = "text/plain;charset=utf-8") {
	const blob = new Blob([text], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportCurrentProfileCss() {
	const safeName = lunCustomCssActiveProfile.replace(/[^a-zA-Z0-9_\-]/g, "_") || "profile";
	const content = (customCssModalElements.textarea ? customCssModalElements.textarea.value : lunCustomCssProfiles[lunCustomCssActiveProfile]) || "";
	downloadTextFile(`speakimod_theme_${safeName}.css`, content, "text/css;charset=utf-8");
}

function exportAllProfilesJson() {
	if (customCssModalElements.textarea) {
		lunCustomCssProfiles[lunCustomCssActiveProfile] = customCssModalElements.textarea.value;
	}
	const payload = {
		version: 1,
		activeProfile: lunCustomCssActiveProfile,
		exportedAt: new Date().toISOString(),
		profiles: lunCustomCssProfiles
	};
	downloadTextFile("speakimod_themes_backup.json", JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
}

function fallbackCopyText(text) {
	const dummy = document.createElement("textarea");
	dummy.value = text;
	document.body.appendChild(dummy);
	dummy.select();
	try {
		document.execCommand("copy");
		if (typeof chatLog === "function") chatLog(tCustom("customCssCopied", "CSS copied to clipboard!"));
		else alert(tCustom("customCssCopied", "CSS copied to clipboard!"));
	} catch (_) {}
	document.body.removeChild(dummy);
}

function copyCustomCssToClipboard() {
	const text = (customCssModalElements.textarea ? customCssModalElements.textarea.value : lunCustomCssProfiles[lunCustomCssActiveProfile]) || "";
	if (navigator.clipboard && navigator.clipboard.writeText) {
		navigator.clipboard.writeText(text).then(() => {
			if (typeof chatLog === "function") {
				chatLog(tCustom("customCssCopied", "CSS copied to clipboard!"));
			} else {
				alert(tCustom("customCssCopied", "CSS copied to clipboard!"));
			}
		}).catch(() => {
			fallbackCopyText(text);
		});
	} else {
		fallbackCopyText(text);
	}
}

function importCustomCssFile(file) {
	if (!file) return;
	const reader = new FileReader();
	reader.onload = e => {
		try {
			const text = e.target.result;
			if (file.name.endsWith(".json")) {
				const data = JSON.parse(text);
				if (data && typeof data === "object") {
					const incomingProfiles = data.profiles && typeof data.profiles === "object" ? data.profiles : data;
					let count = 0;
					for (const [k, v] of Object.entries(incomingProfiles)) {
						if (typeof v === "string") {
							lunCustomCssProfiles[k] = v;
							count++;
						}
					}
					if (count === 0) throw new Error("No valid profiles found in JSON");
					if (data.activeProfile && lunCustomCssProfiles[data.activeProfile]) {
						lunCustomCssActiveProfile = data.activeProfile;
					}
					saveCustomCssData();
					updateCustomCssProfileDropdown();
					loadActiveProfileIntoEditor();
					applyCustomCss();
					alert(tCustom("customCssImportSuccess", `Imported ${count} profile(s) successfully!`, count));
				}
			} else {
				let profileName = file.name.replace(/\.css$/i, "").trim();
				if (!profileName) profileName = "Imported";
				if (lunCustomCssProfiles[profileName] !== undefined && lunCustomCssProfiles[profileName] !== text) {
					profileName = `${profileName} (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
				}
				lunCustomCssProfiles[profileName] = text;
				lunCustomCssActiveProfile = profileName;
				saveCustomCssData();
				updateCustomCssProfileDropdown();
				loadActiveProfileIntoEditor();
				applyCustomCss();
				alert(tCustom("customCssImportSuccess", `Imported 1 profile(s) successfully!`, 1));
			}
		} catch (err) {
			alert("Failed to import file: " + (err && err.message ? err.message : "Invalid format"));
		}
	};
	reader.readAsText(file);
}

function createNewCssProfile() {
	const promptText = tCustom("customCssPromptNew", "Enter new profile name:");
	const name = prompt(promptText);
	if (!name || !name.trim()) return;
	const trimmed = name.trim();
	if (lunCustomCssProfiles[trimmed] !== undefined) {
		alert(tCustom("customCssProfileExists", "A profile with this name already exists."));
		return;
	}
	lunCustomCssProfiles[trimmed] = (customCssModalElements.textarea ? customCssModalElements.textarea.value : lunCustomCssProfiles[lunCustomCssActiveProfile]) || SPKMOD_DEFAULT_CSS;
	lunCustomCssActiveProfile = trimmed;
	saveCustomCssData();
	updateCustomCssProfileDropdown();
	loadActiveProfileIntoEditor();
}

function renameCurrentCssProfile() {
	const promptTpl = tCustom("customCssPromptRename", "Enter new name for profile '{0}':", lunCustomCssActiveProfile);
	const promptText = promptTpl.includes("{0}") ? promptTpl.replace("{0}", lunCustomCssActiveProfile) : promptTpl;
	const newName = prompt(promptText, lunCustomCssActiveProfile);
	if (!newName || !newName.trim() || newName.trim() === lunCustomCssActiveProfile) return;
	const trimmed = newName.trim();
	if (lunCustomCssProfiles[trimmed] !== undefined) {
		alert(tCustom("customCssProfileExists", "A profile with this name already exists."));
		return;
	}
	const currentContent = (customCssModalElements.textarea ? customCssModalElements.textarea.value : lunCustomCssProfiles[lunCustomCssActiveProfile]) || "";
	lunCustomCssProfiles[trimmed] = currentContent;
	delete lunCustomCssProfiles[lunCustomCssActiveProfile];
	lunCustomCssActiveProfile = trimmed;
	saveCustomCssData();
	updateCustomCssProfileDropdown();
}

function deleteCurrentCssProfile() {
	const keys = Object.keys(lunCustomCssProfiles);
	if (keys.length <= 1) {
		alert(tCustom("customCssCannotDeleteOnly", "Cannot delete the only profile."));
		return;
	}
	const confirmTpl = tCustom("customCssConfirmDelete", "Are you sure you want to delete profile '{0}'?", lunCustomCssActiveProfile);
	const confirmText = confirmTpl.includes("{0}") ? confirmTpl.replace("{0}", lunCustomCssActiveProfile) : confirmTpl;
	if (!confirm(confirmText)) return;
	delete lunCustomCssProfiles[lunCustomCssActiveProfile];
	lunCustomCssActiveProfile = Object.keys(lunCustomCssProfiles)[0] || "Default";
	saveCustomCssData();
	updateCustomCssProfileDropdown();
	loadActiveProfileIntoEditor();
	applyCustomCss();
}

function resetCurrentCssProfile() {
	if (!confirm(tCustom("customCssConfirmReset", "Reset current profile CSS to default template?"))) return;
	if (customCssModalElements.textarea) {
		customCssModalElements.textarea.value = SPKMOD_DEFAULT_CSS;
	}
	lunCustomCssProfiles[lunCustomCssActiveProfile] = SPKMOD_DEFAULT_CSS;
	saveCustomCssData();
	applyCustomCss();
	updateCustomCssStatus(true);
}

function buildCustomCssModal() {
	if (lunHudElements.customCssModal) return lunHudElements.customCssModal;

	const hiddenFileInput = buildElement("input", {
		type: "file",
		accept: ".css,.json",
		style: "display: none;",
		onchange: e => {
			const file = e.target.files && e.target.files[0];
			if (file) {
				importCustomCssFile(file);
			}
			hiddenFileInput.value = "";
		}
	});

	const modal = buildElement("div", {
		id: "spkmod-css-modal",
		className: "hidden"
	}, [
		hiddenFileInput,
		// Header row
		customCssModalElements.headerRow = buildElement("div", {
			className: "spkmod-panel-cat",
			style: "justify-content: space-between; align-items: center; border-bottom: 1px solid #444; padding-bottom: 6px; cursor: move; user-select: none;"
		}, [
			buildElement("div", { style: "display: flex; align-items: center; gap: 8px;" }, [
				customCssModalElements.headerTitle = buildElement("span", {
					style: "font-weight: bold; font-size: 13px; color: #FFF; display: flex; align-items: center; gap: 4px;",
					innerText: "🎨 " + tCustom("customCssTitle", "Custom CSS & Themes")
				}),
				customCssModalElements.statusBadge = buildElement("span", {
					style: "border: 1px solid rgba(74, 222, 128, 0.4); border-radius: 4px; padding: 1px 6px; font-size: 10px; color: #4ade80; user-select: none;",
					innerText: tCustom("customCssSaved", "✓ Saved")
				})
			]),
			buildElement("div", { style: "display: flex; align-items: center; gap: 10px;" }, [
				buildElement("label", {
					style: "display: flex; align-items: center; gap: 4px; font-size: 11px; color: #ddd; cursor: pointer; user-select: none;",
					title: "Enable or disable custom CSS injection"
				}, [
					customCssModalElements.enableToggle = buildElement("input", {
						type: "checkbox",
						checked: lunCustomCssEnabled,
						onchange: e => {
							lunCustomCssEnabled = e.target.checked;
							saveCustomCssData();
							applyCustomCss();
						}
					}),
					customCssModalElements.enableLabel = buildElement("span", { innerText: tCustom("customCssEnable", "Active") })
				]),
				buildElement("span", {
					style: "cursor: pointer; font-size: 14px; color: #aaa; padding: 0 4px; line-height: 1;",
					innerText: "✕",
					title: "Close (Esc)",
					onclick: () => toggleCustomCssModal(false)
				})
			])
		]),

		// Profile Toolbar
		buildElement("div", {
			className: "spkmod-panel-cat",
			style: "gap: 6px; align-items: center;"
		}, [
			customCssModalElements.profileLabel = buildElement("span", {
				style: "font-size: 11px; color: #aaa; user-select: none;",
				innerText: tCustom("customCssProfile", "Profile:")
			}),
			customCssModalElements.profileSelect = buildElement("select", {
				className: "spkmod-panel-combo",
				style: "flex: 1; padding: 3px 6px; font-size: 11px; cursor: pointer;",
				onchange: e => {
					if (lunCustomCssHasUnsavedChanges) {
						if (!confirm(tCustom("customCssConfirmSwitch", "You have unsaved changes. Switch profile anyway?"))) {
							e.target.value = lunCustomCssActiveProfile;
							return;
						}
					}
					lunCustomCssActiveProfile = e.target.value;
					saveCustomCssData();
					loadActiveProfileIntoEditor();
					applyCustomCss();
				}
			}),
			customCssModalElements.newBtn = buildElement("button", {
				className: "spkmod-panel-btn",
				style: "flex: 0 0 auto; padding: 3px 8px; font-size: 11px;",
				innerText: tCustom("customCssNewProfile", "+ New"),
				onclick: () => createNewCssProfile()
			}),
			customCssModalElements.renameBtn = buildElement("button", {
				className: "spkmod-panel-btn",
				style: "flex: 0 0 auto; padding: 3px 8px; font-size: 11px;",
				innerText: tCustom("customCssRenameProfile", "Rename"),
				onclick: () => renameCurrentCssProfile()
			}),
			customCssModalElements.deleteBtn = buildElement("button", {
				className: "spkmod-panel-btn",
				style: "flex: 0 0 auto; padding: 3px 8px; font-size: 11px; color: #f87171;",
				innerText: tCustom("customCssDeleteProfile", "Delete"),
				onclick: () => deleteCurrentCssProfile()
			})
		]),

		// Actions & Snippets Toolbar
		buildElement("div", {
			className: "spkmod-panel-cat",
			style: "gap: 6px; align-items: center; flex-wrap: wrap;"
		}, [
			customCssModalElements.saveBtn = buildElement("button", {
				className: "spkmod-panel-btn",
				style: "flex: 0 0 auto; padding: 3px 10px; font-size: 11px; font-weight: bold; background: #1a472a; border-color: #4ade80; color: #4ade80;",
				innerText: "💾 " + tCustom("customCssSaveApply", "Apply & Save"),
				title: "Save and apply styles (Ctrl+S)",
				onclick: () => saveAndApplyCustomCss()
			}),
			buildElement("label", {
				style: "display: flex; align-items: center; gap: 4px; font-size: 11px; color: #bbb; cursor: pointer; user-select: none;",
				title: "Automatically apply CSS as you type"
			}, [
				customCssModalElements.livePreviewToggle = buildElement("input", {
					type: "checkbox",
					checked: lunCustomCssLivePreview,
					onchange: e => {
						lunCustomCssLivePreview = e.target.checked;
						saveCustomCssData();
						if (lunCustomCssLivePreview && lunCustomCssEnabled && customCssModalElements.textarea) {
							applyCustomCss(customCssModalElements.textarea.value);
						}
					}
				}),
				customCssModalElements.livePreviewLabel = buildElement("span", { innerText: tCustom("customCssLivePreview", "Live Preview") })
			]),
			customCssModalElements.snippetsSelect = buildElement("select", {
				className: "spkmod-panel-combo",
				style: "flex: 1; min-width: 130px; padding: 3px 6px; font-size: 11px; cursor: pointer;",
				onchange: e => {
					const idx = parseInt(e.target.value, 10);
					if (!isNaN(idx) && SPKMOD_CSS_SNIPPETS[idx]) {
						insertCssSnippet(SPKMOD_CSS_SNIPPETS[idx].code);
					}
					e.target.selectedIndex = 0;
				}
			}),
			customCssModalElements.exportSelect = buildElement("select", {
				className: "spkmod-panel-combo",
				style: "flex: 0 0 auto; padding: 3px 6px; font-size: 11px; cursor: pointer;",
				onchange: e => {
					const val = e.target.value;
					if (val === "css") exportCurrentProfileCss();
					else if (val === "json") exportAllProfilesJson();
					else if (val === "copy") copyCustomCssToClipboard();
					e.target.selectedIndex = 0;
				}
			}),
			customCssModalElements.importBtn = buildElement("button", {
				className: "spkmod-panel-btn",
				style: "flex: 0 0 auto; padding: 3px 8px; font-size: 11px;",
				innerText: "📥 " + tCustom("customCssImport", "Import"),
				title: "Import .css or .json themes",
				onclick: () => hiddenFileInput.click()
			}),
			customCssModalElements.resetBtn = buildElement("button", {
				className: "spkmod-panel-btn",
				style: "flex: 0 0 auto; padding: 3px 8px; font-size: 11px;",
				innerText: tCustom("customCssReset", "Reset"),
				title: "Reset current profile to default template",
				onclick: () => resetCurrentCssProfile()
			})
		]),

		// Textarea editor
		customCssModalElements.textarea = buildElement("textarea", {
			id: "spkmod-css-textarea",
			spellcheck: false,
			autocomplete: "off",
			autocapitalize: "off",
			placeholder: "/* Enter your custom CSS here... */",
			onkeydown: e => {
				if (e.key === "Tab") {
					e.preventDefault();
					const ta = e.target;
					const start = ta.selectionStart;
					const end = ta.selectionEnd;
					ta.setRangeText("  ", start, end, "end");
					updateCustomCssStatus(false);
					if (lunCustomCssLivePreview && lunCustomCssEnabled) {
						clearTimeout(lunCustomCssLivePreviewTimer);
						lunCustomCssLivePreviewTimer = setTimeout(() => {
							applyCustomCss(ta.value);
						}, 150);
					}
				} else if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S")) {
					e.preventDefault();
					saveAndApplyCustomCss();
				}
			},
			oninput: e => {
				updateCustomCssStatus(false);
				if (lunCustomCssLivePreview && lunCustomCssEnabled) {
					clearTimeout(lunCustomCssLivePreviewTimer);
					lunCustomCssLivePreviewTimer = setTimeout(() => {
						applyCustomCss(e.target.value);
					}, 150);
				}
			}
		}),

		// Footer Row
		buildElement("div", {
			className: "spkmod-panel-cat",
			style: "justify-content: space-between; align-items: center; margin-top: 2px; position: relative;"
		}, [
			customCssModalElements.tipLabel = buildElement("span", {
				style: "font-size: 10px; color: #888; user-select: none; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;",
				innerText: tCustom("customCssTip", "Tip: Use !important to override game styles. Ctrl+S to save.")
			}),
			customCssModalElements.resizeHandle = buildElement("div", {
				style: "position: absolute; right: -6px; bottom: -6px; width: 18px; height: 18px; cursor: nwse-resize; display: flex; align-items: flex-end; justify-content: flex-end; padding: 2px; user-select: none; z-index: 10;",
				title: "Resize"
			}, [
				buildElement("span", {
					innerHTML: '<svg viewBox="0 0 10 10" width="10" height="10" style="opacity: 0.65; display: block; pointer-events: none;"><path d="M9 1 L1 9 M9 5 L5 9 M9 9 L9 9" stroke="#e8b84b" stroke-width="1.2" stroke-linecap="round"/></svg>'
				})
			])
		])
	]);

	lunHudElements.customCssModal = modal;
	document.body.appendChild(modal);

	modal.addEventListener("wheel", e => { e.stopPropagation(); }, { passive: true });
	modal.addEventListener("touchmove", e => { e.stopPropagation(); }, { passive: true });
	modal.addEventListener("mouseenter", () => {
		if (document.pointerLockElement) {
			try { document.exitPointerLock(); } catch (_) {}
		}
	});
	modal.addEventListener("mousedown", e => {
		e.stopPropagation();
		if (document.pointerLockElement) {
			try { document.exitPointerLock(); } catch (_) {}
		}
	}, true);

	updateCustomCssProfileDropdown();
	loadActiveProfileIntoEditor();
	renderCustomCssSnippetsDropdown();
	renderCustomCssExportDropdown();

	setTimeout(() => {
		if (typeof makeDraggable === "function" && lunHudElements.customCssModal && customCssModalElements.headerRow) {
			makeDraggable(lunHudElements.customCssModal, [customCssModalElements.headerRow]);
		}
		if (typeof makeResizable === "function" && lunHudElements.customCssModal && customCssModalElements.resizeHandle) {
			makeResizable(lunHudElements.customCssModal, customCssModalElements.resizeHandle, {
				minWidth: 420,
				minHeight: 320,
				storageKey: "spkmod-size-spkmod-css-modal"
			});
		}
		if (lunHudElements.customCssModal && !(window.localStorage && localStorage.getItem("spkmod-size-spkmod-css-modal"))) {
			lunHudElements.customCssModal.style.width = "580px";
			lunHudElements.customCssModal.style.height = "500px";
		}
		if (lunHudElements.customCssModal && !(window.localStorage && (localStorage.getItem("spkmod-pos-x-spkmod-css-modal") || localStorage.getItem("spkmod-pos-spkmod-css-modal")))) {
			if (typeof positionModalNicely === "function") {
				positionModalNicely(lunHudElements.customCssModal);
			}
		}
	}, 500);

	return modal;
}

function toggleCustomCssModal(explicitState) {
	if (!lunHudElements.customCssModal) {
		buildCustomCssModal();
	}
	const isHidden = lunHudElements.customCssModal.classList.contains("hidden");
	const shouldShow = explicitState !== undefined ? explicitState : isHidden;
	if (shouldShow) {
		updateCustomCssI18n();
		updateCustomCssProfileDropdown();
		loadActiveProfileIntoEditor();
		if (customCssModalElements.enableToggle) {
			customCssModalElements.enableToggle.checked = lunCustomCssEnabled;
		}
		if (customCssModalElements.livePreviewToggle) {
			customCssModalElements.livePreviewToggle.checked = lunCustomCssLivePreview;
		}
		if (typeof positionModalNicely === "function") {
			positionModalNicely(lunHudElements.customCssModal);
		}
		lunHudElements.customCssModal.classList.remove("hidden");
		if (customCssModalElements.textarea) {
			setTimeout(() => customCssModalElements.textarea.focus(), 50);
		}
	} else {
		lunHudElements.customCssModal.classList.add("hidden");
	}
}

function updateCustomCssI18n() {
	if (lunPanelElements.customCssSettingsBtn) {
		lunPanelElements.customCssSettingsBtn.innerText = "🎨 " + tCustom("customCssBtn", "Custom CSS");
		lunPanelElements.customCssSettingsBtn.title = tCustom("customCssBtnTooltip", "Edit custom CSS styles and themes");
	}
	if (lunPanelElements.customCssSectionBtn) {
		lunPanelElements.customCssSectionBtn.innerText = "🎨 " + tCustom("customCssTitle", "Custom CSS & Themes");
		lunPanelElements.customCssSectionBtn.title = tCustom("customCssBtnTooltip", "Edit custom CSS styles and themes");
	}
	if (customCssModalElements.headerTitle) {
		customCssModalElements.headerTitle.innerText = "🎨 " + tCustom("customCssTitle", "Custom CSS & Themes");
	}
	if (customCssModalElements.statusBadge) {
		updateCustomCssStatus(!lunCustomCssHasUnsavedChanges);
	}
	if (customCssModalElements.enableLabel) {
		customCssModalElements.enableLabel.innerText = tCustom("customCssEnable", "Active");
	}
	if (customCssModalElements.profileLabel) {
		customCssModalElements.profileLabel.innerText = tCustom("customCssProfile", "Profile:");
	}
	if (customCssModalElements.newBtn) {
		customCssModalElements.newBtn.innerText = tCustom("customCssNewProfile", "+ New");
	}
	if (customCssModalElements.renameBtn) {
		customCssModalElements.renameBtn.innerText = tCustom("customCssRenameProfile", "Rename");
	}
	if (customCssModalElements.deleteBtn) {
		customCssModalElements.deleteBtn.innerText = tCustom("customCssDeleteProfile", "Delete");
	}
	if (customCssModalElements.saveBtn) {
		customCssModalElements.saveBtn.innerText = "💾 " + tCustom("customCssSaveApply", "Apply & Save");
	}
	if (customCssModalElements.livePreviewLabel) {
		customCssModalElements.livePreviewLabel.innerText = tCustom("customCssLivePreview", "Live Preview");
	}
	renderCustomCssSnippetsDropdown();
	renderCustomCssExportDropdown();
	if (customCssModalElements.importBtn) {
		customCssModalElements.importBtn.innerText = "📥 " + tCustom("customCssImport", "Import");
	}
	if (customCssModalElements.resetBtn) {
		customCssModalElements.resetBtn.innerText = tCustom("customCssReset", "Reset");
	}
	if (customCssModalElements.tipLabel) {
		customCssModalElements.tipLabel.innerText = tCustom("customCssTip", "Tip: Use !important to override game styles. Ctrl+S to save.");
	}
}

if (typeof spkmodI18nRenderers !== "undefined") {
	spkmodI18nRenderers.push(updateCustomCssI18n);
}

loadCustomCssData();
buildCustomCssModal();
applyCustomCss();


// ============================================================================
// MINING GAME RESOURCE PACK & ASSET REPLACER SYSTEM
// ============================================================================

const SPKMOD_DEFAULT_MINING_ATLAS_B64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAA/ZklEQVR42u19d5xb1ZX/9zV1aUYjTR97XMCAMcYh9FBtAqSR7C4kWyALJGFD75hebQPBlBBC8iMJybIpQEjisCQQijHFFNPcuz1d0qiNRr288vtDc67v02jGM9YksAn385mPNE86uu/de+4531PuucIFF1xmeL1eFItFSJKEQqEAm80GTdPgdDoRiUSgqirsdjucTicymQw8Hg/S6TSy2Swc4bdgGAYMw4DT6UQsFoMkSbBardB1HZIkwW63QxAE6LoOURSRSCSgaRoURcHmo2U0NzcjEonAZrNBVVXoug6LxcLel0olSJIEt9vNfiOTycBisUA3VEAHdCdgLwCCAuRFADlAtQBSBnDIgG4FxCKQswGKDhRyZZrAj/LI5/Pw+XywWq1IJpOw2Wzo6+tDZ2cnwuEwSqUSrFYrXC4XotEoVFWFJEnw+Xz46Nf7oZb2vP9XEARAEADDAFRVgyAIEEURAGAYxsj/5c8BQNcNiKKA+3/zAea+/G32W8eduwxv/uLGcfur/I6s6zpyuRwymQxkWUZ9fT1SqRSKxSJEUUSpVEJ9fT0SiQQEQYDb7UYqlYLdbofb7cZgdxYOhwOKoiCbzcLr9SKZTMLhcCAajcLtdiOTyaBYLDLGoe/QAxqGAVmWkcvl4PV6EYvFoCgKJEmCw+HA0NAQfD4fYwaLxYLh4WHYbDaUBMApAlkAghUQADh0QNMAMQdYLEDaCth0IGMB5AxQsAOyAkh5QNM0+Hw+DA4OMsazWq2wWq0oFApobm7G0NAQXC4XUqkUDMOAzWaDz+dDPp9HrU0UgQ8DhZH34shC0djYH9psgSAI2BDRcWizjI+CRWiaBkmSGJPU0mSaXEmSYBgGCoUC8vk8GhoasH37drS2tiKRSKCtrQ3Dw8OIRqNoaGhAKpWCy+WCJEkoFouw2WzI5/OMkUqlEhRFQSqVgiAIcLlcMAwDHo8HxWIRTqcTyWQSimKFIAgoFApQFAXpdBotLS1QVRWlUgmiKMLpdCIej6NUKsHr9SKbzaKpqQmGYUApFmEUAEkGhCJQsgOKAWTtgFAAZLU82boGOAplRkEOgAIUATgcDpRKJTidThSLRciyDFmW4fP5EA6HYbfbIYoiBgYG0NLSAlowsVgM9fX1NU+AqurQdR2yLEPXdQiCAMMwoGkaFrRYAQAboxrmNyl4ry8LRVHYdwAgnjQzYeX/1Rr/HTmdTsPpdMLtdiMcDqNYLMLr9cJut2PGjBnQdR319fUIhULw+/2wWCymgXI6nSiVSlBVFVarFZlMBnV1dex/u90OTdOQz+fhdrsxNDQERVHgdDpHBkBlor6hoQG5XA6JRAKKosDhcEAQBACAJEnI58vi2uVyIZlMwuVyARKQU4G5b2swDAM7jpRh2ABogGEHdB3QpTJTSGJ5xckADlkjYXh4GDuGy4xWV1cHWZZhsVgAAIlEAoZhIJvNQpZldHR0YHBwEE6nky2KQqEArPqwJgYw/smAJElQVRWyLGPxwQq+t1nFPL8EANgQUbGgRcH7/TkoisImniRnzRJAlmUUCgXkcuUO7HY7ACAUCgEAfD4fYrEYvF4vSqUSDMNALpeDw+FAsVhEMpmEKIqwWCzIZDJoaGhg4r1UKsHlciGXy8FqtUKWZXg8HuRyOaiqCq/XC5utLO7q6+sZLhBFEYqioFQqQdd1JBIJOJ1O2Gw22Gw2pNNp1NfXIxqNwuER4XABgiAgk8lAtXmgWwB7CWj6YwKxU+oh60DHW2UG/OCwEiQRrH+nMwuPx4Pu7m44HA5ks1mmcorFIpqbm6HrOgYHB+F2uyFJEgKBAERRHBHBQk0TYLFIMAwVhmFg8cEKAOC6uTL+NKhjY1TDghYFHwYKEEWRMQnhAk3T0OCxmX6v8v9qjf+O7HA4IEkS4vE46uvrmZ71eDwwDANDQ0OwWq0oFots4v1+P1RVRT6fh81mY/pIkiREo1HIsgxVVZneVBQFbrcbxWIRpVIJbrcb6XQapVIJNls9RFGELMtIJBJwu92Ix+OwWCyMy+12O2RZhs1mQyQSgcvlQiwWgyzLmPZ8pty/xQJJktDxpyHWv9PlgvFSWeK4R4DugW+UxX26WO6/VFKZlBNFEcPDw/D5fAzPFAoFZDIZpp5sNhv8fj/i8Tj8fj+AWE0MoOtl3W8YBpatz+OGQ6x4MS5g3WARh7XZsDZUXgQAcNOhdixdl2PPNxVNJnDn8XggSRIGBwdht9thtVqhaRp0XYfH40EkEkFTUxPy+TxUVUUmk4FhGHA4HMhkMsCIPq2vr2cg0GKxoFAoMJFts9mgKArDEbFYDLGYxsS9y+VCNptlEyDLMlM3uVyOMQ+pgubmZjgcRk39G4aCQCAASZLg9/uRSCQQi8XQ1taGaDQKu92OlpYWFAoFpFIp5HI5+P1+pNNpZDIZfOv3QD6fZwugvKotyOVykCQJiqKYJKYoiuyZ7HY7vvZ1MCvn0GYLXoiWJ39+k4KPgmVwKAgCFh9cFv83HGLF3RsKEAQBgiDUjAFEp9PJdFAgEIDD4YDdbmcAjCbFYrFgaGgIqqoyrOB2uxGLxVBXV8ekQDKZhNVqNUkGXdeZBCDskE6nIUkSXC4XPB4PNE1DPB5nDEZqCQAymQzsdjsDR6qqoq2tDfl8vub+HQ4HwxqSJKGhoQEzZsyALMtobGyEoijo7+9HMBiEruvw+/2IxWJQVRWpVAoA2L0BgNVqhSiKsFqtUFWVqQrCSWQuS5KEVCoFXS8zzGfbrRBFAWtDBRzSKGN9uLzyDaOMEe7ZWIRhGLhnY5GpgSmxAmjCSf9qmsaQO92wz+cDAKxbtw5z5sxBY2MjNE2DLMtljorH2YNKksTs5mg0Cr/fj6GhIQYeXS4XbDYbDMNgJh2hcKfTaQKFbrebgcBEIgGPxwOXywWn0wnDMFAsFmvuX5IkeL1e9Pf3I5VKQVVV9n2n04lsNovm5mYEg0GIoohwOIzW1lbk8/mRhZKDxWJhAE1VVQiCgGKxCIvFgnQ6zfQ1PQtNnNvthigCC1pkqKoxIvatJrRPzygIAr63WWWMtqDFilWGUTMGEEulEorFIrLZLOx2OxwOBwYGBmCxWNgNFwoFBAIBNDU1MSxAZpnL5UJDQwOTCLRqSUfqug6r1QrDMNj3aHAURWGWQCQSYeBR13W0tLTA5XKxFdra2orh4WEUCgUEg0Ekk8kp6T8QCCAajTInj9PpxLRp05izx+v1IhQKMenT0NCARCIBl8sFr9fLGEvX9bJfolRi4l2WZUiSxFasw+GApmlIJpNQVRXZbBaCUMYBZOqtG1TZQqRVLkkSM9NFUcSCFsXkLKpJAmiahlwuB1EUkc/nYRgGDjjgAOi6jnQ6zfSZIAgMG5BTJxaLASPqgawHTdNgt9uZ/iUHkSzLyGQyzLFUKBRgtVrJFGHiOJ1OM4dINpuFKIqIx+Noa2tjQLGxsZENeDYbqKn/WbNmIZPJMNEdDocZ06XTaXg8HiiKwmiGh4ehKAri8Th8Ph+EOoFJQ2KsbDbLTDWbzYZCoQC32w0AjEksFgvy+Tw0DVg3WMShzRasDRVMZi8vLTStbC2Refj79wenBgMIggCbzcZMHJpkm82Guro65PN51NfXo7GxkQErURSxa9cudqOky1OpFEPvhFxpEAkcaZrGRC+Ja/qfrAGbzYahoSEUi0UkEgn4fD4MDAzA6/VC13XmJZyK/tPpNOx2O8LhMGKxGNrb21FXVwfDMOD3+5lLW9M0Zhnlcjn4fD4MDQ0x1zRNVjabZfiDTGOSpmTVSJIEQRCYBFzQYsGGiMruWVVVLD5YYb9NK5+8gn/8qKzyNE2rXQKQmZXL5ZhZR84Yl8sFq9WKRCKBnp4eAMCMGTPQ3d2NWbNmlQfX6WT+fRLf+XweuVwOuq6jrq6OuYK9Xi8DdeRpM4w9Ll5eb5J5Sh7EtrY26LqO5uZmqKqKRCIBv98PZ439JxI6kskkstmy3o1EIsjlcmhsbEQ0GoWmaWhvb2dml6IosFgsSCaTI9KhxCQoSSUCfQQGZVlGKpViMRZSJ4VCAaII5t4l8+7mBQ4AwPXzLFi2vrxaP9telnDPro2Z8FrNGIAABo9caSVpmsb0aGtrKzo7O6GqKmbPns10rqqqGBwchCzLzCHkcDgYcMlms8yFSx43ACyeoGkaHA4HGzhd15nfP51OY3h4GLquY2BggJlQdI0CM7X0397ejlwuh5kzZzJvIzGhzVYeqK6uLgQCAUQiEeaybW9vZ44wAtKqqrIgFk0yIXkCiKqqsthJ2e+/R7wTg9Gk0+thbXZomo7fvTfIzL8pwwCEUgEw8UUPQ8h/5syZcDqdGBoaYiuOzClNFJnDpFgswm63MwYivUxmZCKRYNfpAZxOJ5s0GmCy6wGgWCyivr6eOZ/IOvH5fCNeSKOm/jOZDARBwPDwMKxWK9rb29Hd3Q2Px8OetVQqMTte0zQ0NjZi9+7d8Pv9EMUME8fEOCTyeUuKvkPqqVAomKJ9xDB0X/duKkuQz7Raoaoanls/xD6j35oKDCDX19czBnA4HOzmSHR1dnayELGiKNi9ezc6OjrQ0NBQ9sqNrDK32810KwVWCAyR84UQeTqdZs4eihPwD2cY5klNp9MmYEQrqlQqQRCkmvpXFDt8Ph/sdjsGBgbgcrnQ1NSEaDSKTCbDAl4AkMvlMHv2bAwPD6Ourg7FYtk2J0cQrUhd15mDjFY6AV0yFynq+NDTHzFG4bEE4YFXRp6VRD7PWMEdu9BSowQQlt95WU0Rhf1sUTN3JdJmfVPvGvfzd6IzUEs+giAIn9LXQC+//d42tLe3IxAImII1NpuNJXRQCJRi85YRv7thGNjvcEeNvnBzPsKSu5dh/1mdOPPMf51QPkIoFKopn+EfnV602WyIRqNobGxkfgCyd0k8Z7NZFAoFlEoltLa2MmTd0NBQMwipr69HNptlDLX/rE52ffv27cz2b2trA4ByBHDERqeH4+kpn+FT+onRS8cdc+TtLpeLOWBKpRIKhQLsdjt0XYfL5WKZMYlEgtm6jY2NKJVK2M9v1iC5fNH0v91mGffzrmEn7HY7GhoakMlkcOihn8GRRx7NkDWFiiORCO5cugTfveBbmD9/Ach/MTw8bKI3DANut7sqfX19PRRFYWDy753+sfs6cXLn83i/Z8GY9GIsFkM2m4XVamWmUkdHxx6UORKgyWQyDP3TDZEjo8aEBBQKBYTDYVMSCIk2l8uFeDyOZffew6RDLpczRQpvOaaA09Mvj0tfmc/A01fr//J/+SzOPbaJ0d998Zdw1qHOCdNX6/+uc7pw2bwn95l+Ivf/w2VtuOMbf0EoFEJm+5PMLT4mvcvlYjpdkiS0trait7cX06dPRyAQQHNzM/Nf7wmhlv3qw8PDAGw1MQA5fK669hrsP6sTF154adV8BJr88877DlwuF8tHcDgc2PrO60xtTDafYax8iN6tGwGA0dP/FBGsRv/9i2MIrHkTD2/816r9B9a8CQAT6n9f758m3ePx4NYnTx1xcytj0svUQaFQYNk/zc3NDBTygRMKl2YyGZYxVCsDEDihCY5EIrDb7bj1jtux/6xOnHXWv8Hj8eCss/6taj5CJpPB/wiHwuPxwL6XfIa7F0nY+s7b+JN6some8iGuPOsI9G7diJ+vHsSv30+wqKTH48GPXulBU1MTy8ypRh9Y8ycWPHvwwggCa97EXau/wPpvO/I4BNa8OSb9vuRjVNJf8djRI/SCiX7pdQ5ktj+J2546zUQvU35eY2Mj85xlMhk0NTUhHo+b4vDknbPZbGhpaYEkSTjl2LU1McCG3x2MQqGA8877DlKpFPMKEkNU5iMoisJyBhsaGpgI5PMZKABDrmSi3/rOBwDAxGUlPa1yu91elX5v/d/55ukjutvGVjtPT9fG6n9v9z+R5//J8hnIbH8SN/1qkYk+s/1ZFmfg6YVLLjjX6O/vR2trK4LBINxuN0uGFEURHo+HZeiSHzyVSrHM4DMrzMDJ+gF2CUcwBqP8QsqOJQ9ZZT6CLMss6sf71v9e6O99cDnWbu/Bb370AxP94ltuxNrtPXjul78Yk/6+894o5xX+4oQJ9S91drTeTnFtq9UKp9OJRCIBr9fLolZ8JIzSq0qlEhobGzGjvlSTFRBWm5g+onz8rq4u+P1+U/QsHA7D5XIxEUzol/zrfw/09z64HI2zDkAoNgwA2PTBeyb61jkHlyfy3bfH7P/1LXPw2B/0CfcvzTtozu2UiKnrOlKpFNxuN0u+qKurQzKZRCaTYWKpvr6+LNICARza6aiJAQZLjSzfgCKCbW1tLMtXkiSWBma325mXi0wgyrn7W9Hf9q1FmGnPYFtUn/L+/TMPAAD88b9/hi0ffTCKftu6j7Br04ZJ3/+Dt/uxaOZf8Nrm/Uf1Lx11+Gdup+BIsVg0+a7Jc0TZLeRkoNx/l8uF2T69JgaI6i0sGYTfS8Dn7jU1NbFrZMfu2rWLpXftjX7pyQI6wuvRZd9/n+j5/qcp5dX5h9c37hP9eP1/9PZqbF+/FnfcvQTe6bPRtWXTlDz/KTP/AgB4e+fBo+il2TOm3U7OAwIHXq+XmRe0X4CCHm63m2XaqqqK/RtRswqw2+3M40g7dSi9nBhzx44dzIvV1dWFWbNmsaDV3ugXzgCi/SF89QgvvF1v47ndxUnR33DO8eiQE3jm1XXoTilY8camSdFP9v7rp80q7wh6fw2jv+PuJajrmImP3l496ed/deNsPP6/YtX+pc8uOOR2irM3NjayqBW5CimubrfbkUgkIMsyHA4Hy/ef0yTUxAARrZlFuqivdDrNnEwUtXM6nfD5fCwcWywWmdNkb/T1u98qS5v+sukaapg/Kfo2MV72Wiblfep/svf//puvY+P7a0z0jbMOYPp/KvuXydW4ZxdqOUZOJofb7WaeQpvNBpfLxUwRl8tVsyew1nyEZDK5V/rkzKNgtVoZvTRZ+uRMWK1W5PP5feq/1vufOXMmnn3i8Zrox+r/Yw8Hb9M+wx4gnU5D13UWtydHFGXypFIp9Pf3m/IR+HyGT+knTy/UWh+g1nj0T37yA+GyMxYYALDwggew8rGrxmU4/jsPP7tWwBS2Fc+tNMbqn/pa8dxK42tfXiiMRU+f0TNVu/+x6D+OVnN9gInGo5dfuAn46Src5L7KRF9ro4GmCZrs/2NN9Fj9jMUEK55baUzk9xdeAAOfoDbp+gBnL70FT/QNInXvfXC5XJgoPX66isWj+foC/GAtvADG3lb1RL5TqxSoXMUPP7tWoD4ffnYhVjy30uClxcILHgCAUSu7khmIST5RDDDZ+gBP9A2yMK4syxgeHjbRP3jJVuCnq3Crcq2J/oLYOfD7/fB4SqY9erU2GvzKlTXR/6uJ48vOWGDwk85fu+yMBcbXvrxQWPHcSoP6pt/hv1ONfqoYdLzPJ6teJlwf4MrHHsYTfYMoff8HzN7k49FETyt9ovUFKgdnIgPFr6xKPFCLClj52FVYeMEDqDZx/MQSE1RjGv6V7+fhZ9cKCy+AsTeMM9FJH0sF8d+dCDOY6gNc/MhyPNE3CPXhR0bFo2nljxcPr6+vx436lSPxbGNC8exPUqNJ4sU7zzj8ZI6FHXgm4BmIpMVk1Ve1Ca22SFY+dtUoVTMeYK1aH4AmmTxMpnj0XUv3Gg/fl3j2Jw0DVJvUSglVbZLHusZLg8mC20pswf/+eHT0fR6rjEVnqg8QvXMJsssfmFR9gL3VF3hscR+W6g/gscV9WKLdP4r+k9Zo8Gjw94bqJ8I4Y4HEiWCbaiqjkqnGYoxKkFqVAaiqBmX9UH0ASg4tFAq44MG74V58Lfr7+6EoChobG+F2u5lbeDx6wgT0WklPD0APRO/H+qv8/l+TCUiUVlMDY038WMh/MpNfSVOJQ8Zb/ZXMV/ksoxhgIvUBSDVUqw+wN/qLk+djsX4Zvh35D3wnevYo+k9qG2/1VDLCWBMz3ire2+SPBW73xTdCv1WNCcasD3De9+7EE32DSN7zPWTuux+5XK5qfQAqyrDP9QU+oRigrL/32PwTXcUPP7tWmCwS39uKHsuqqAZAx8MvVUEg5YfTnjlFUUyoP5/Po729HS6XixU0pHhyS0sLxqIngDc0NDQu/Se9kc1fuYIefnbhqNVe6WuY7ORXiu3xzNDKRbB3M7TMzJW0wtVX32RQTYBUKsVSkynaR7b+WPUB6urqMB79Q5duA366Cl/dfGpV+p/+9JGaYgG1etcmO0lT7YgZS/zvbYIr76OaI2pvVgVQLpo5qj4AVbWg+gDxeBytra1s7/vs2bNNZU/GoyfwNx79VOjqqYoFTDXDTIX5aXZF75l8HqfwNv9Y9NXiEPJfOx7/1c2nYubMmairs1al/yT7AT5OM7SSScczKavFJypd0ZXqbMrqA9RKP1WrZV///6S1sUAbv0iqSSGa3MlaDcLp75xbkw595PqtNT1w75m11duPLlxeE71/5TUf64QHQuV0s7OX/HlSjPnLm79o7AvdKBXw9yA2vz63ZZ8G4enNoarM/+zLG3HGKfP2eu3voYn4tP1Dt49dAjz78saa6I/lzPFo3jD8NmGUNBjr+nj9V7te671Wa4fPa/vHZoCpHAC/TRCqTfZY18fq//2NgVHXq12r1k6/+U/jfv7Cki99KgH+mm1fmGAq2zWP/Hbcz0/5FAP87Zig2vVPtf4nTAK8vzFQGwYYhwlq6b/a9Qnd63GT6+8fHgPUalpF/wr9j2cGHrlgI9asHfuen8hPrj/yA3yqAj5tn4LA/wttvNUPAN+0PfspA3xcfoCp7P9TP8D/QT/AVPVfix8An7qCP22fqoBP26QbRfc+9QPsgx9grKjex+IH+D+mAj/2+gAfN/3uNc+iyWNBe7MPwcgQuoJDmDO9CS6bjFzJQG84iQaHiNZGL5LZIvoiKTQ4RHS2N6O7P8QOm97XtnG+udLqfnNceOe5APxzPOz/ndvTiG4vH6lH16nNCc3HrFmz2LF0/H5NXdfR3d2Nzs5O08FchUKBVQzfa32Ahx+4HgBw4aV3Tbg+wH/+1yt4YNmC/xP18rtFkWUyERNRscdSSYWmaXC5PKxcW7FYhK2hnh1LAwDf/fdj92nyf/zrt9gE85Ptn+NBdHsS/jke9pl/jsfEHDwdFYzkTzCjau8M7I2cP1g+qEpkm3nHrQ+w7M5LEA93AwCW3nIOAKChaQZuvfPHbH8/0V990zrM6PgabrwuiuVL5qOhob5qfYFoNIqHHpmOa68MTqq+AE/P1xeolb580KSHnVguiuWDJf31DShoGXa+X1bU2ann5RO+LJAknRVnWr+5d1KTP3/u9FHX+JV/9Jfb2ARXa/xndMglUD5Wh3Zd06FXlLJHp49TOcBisTh+fQBqD/7oeXYS5x23/Jdpfz/VB/j146cjHO6FLMuj6gs8+INpuPziHvj9flgsFtx8fRwXX/0ufvWz00bVF9hbfQI6qXOs+gREL595F2b8evFe6en8HVoRtJLo/OJ0Oo1WbyM7lYxWkdLgQbGYZgO/r40mklY8LwmqSYfK9wCwbdu2cfvo7u7e9/oAAHDlhV8wEfH7+2VZxn9dvhoP3XPYmPUFLr+4Z1R9gJ/98ESI4uj6AmPVJxirvkA1evnMu3DRfOBR3AusuGNcelVV0TM4jKMO7kRkKMjq69LWdZvNxsrlOhwO2HMGrFaFHRQ1kZXNt7EkBS/iK8U/P+H8dQBoa2tj2/A0TUNvby/2228/totbURTIssxqP9OGHFJ1osPhgNfrhSAI7EQJjNSbp7Zk+TO456EVuO3u37B695Tj73A48D8/+XxVerfbbaoPUD4tWx9FP1b/lfTfPfKuvdLLZ96Fu48q3/dF8wF87bZx+6f+kskkZFlmm1xJOlDVLaCc9p7L5VipVRKx1Sa52t94Lbo9yfR/tevR7UnsN8fFXuk9HUNH5yOSvqcTWEulEjsal56DP8JOTCQSiMfjbH9/JBJBoVA+w/a6Gx9CQ9MMPPC9a5DJZOD3+3HDLT9gmz+o9PhY9DR4Ho+H0X/n0jfwb+c9v0/0q57egouPWTZm/9pXbsZF84G+3J4BvGg+4Dr7PtY/X9+AzvQDAKfTyVLZ6Rg7An65XI5V5KYzhgGw4+xqbYTwaVL5awQISV2QBKD3pMokSWIMSQdg0qkvVOOQsAB/KLXsdDpN9eYfffhmAMC1NzwISZKw+Kbvs3Pu9qVe/5U3fITHHj6O0f+/739uZA9hcdL18qmNVW9/6KeX4tFv/6C88kfao+uB/JM3jHn/ADCztaweCOAReKbNLbquw+l0IlcykCzmMBDLoL3Zt9cjc0gdTBQgVloAPDYgJqhkmj5P36jf2bJly7j9BINBc4kYMiMURUE83I077n3KdOplZb35xsZGdtZtJT3VByD6R5YfCZ/PPSn6Cw6/Aw+sunpU/yjvVx2XPvU/1+DRc5aXMcB6IPnE1fD5fCh96UZsXvaNUf2zgs4NbbDkVWhaGi5XHZtcm80Gp9POTCcSs/l8nkmIWhshfpps3syj99UwQxksAQcccMDIIZp7pBZZRTt27EBzczMrAk7nPpAUGFUfAMCo+gCFQgGBQGCf6gNU0p9/0aqq9N/57O2MftXTW3DVSfePoudB6Hj9b172DTy6Hkj/8loAwJ133oiL5gNzb3xq1P0TDkin08jn8+VzdEakConL7lACyWQSg8OFEbMRzIzaG+CbyOrnQV10e5Lpfd48HK+VSiWGScjEowot/PG0ZTN3z9GzkiRB1DQN2WzWhHwPOOAApkdowPn9/QTSYrHySdbZbBb33t+MfD6PdDo9Lv3Pf3RyVfpVT2/BRUcvNenVSnq+VdLT/VP/pd/ejHw+D88372eY4KL5gOPf7zXRG4bBjoClwxXy+Twrt0ornFdBbQ0Odjr5VGIAWv3VrhNGqPyM7o2en466tdvtzESl4+cIwxBNPp8fXR8AwKT29xP9Xbdl2Nm4VqsV/37+C/jZD0+cMD013v9QV1dnot/hewpd62STObO3+gThxy7Goxf8kKkE6X+XmOipALbdbke2qDNHCZxW5j4l1A8AbrebrSQeWU/GFBzPBOSZgL9OaoJUA+8o2rp1/O15tLW/qh/AMAzY7XbkcrmyB61pBm698du48NK74HK5YLVakUgkxqwPUElPtQIIRPH0Tz5zJK6/JlyVnhrvWKmkn0z/VJ/AarUi86vr8Ci+h83LvjGKnkyoZl8dE+20SjRNYxZJOp3GrLYG9EVSKBQKaPA4YBiFCdv5E5EA1Zw89L7SMUTM0tzcbNpt3dXVhQMPPJBZLRQXoecgxnc4HGVfRuX+/sU3fR+XXLHMVB9A13W0trais7OT7e/nq3z9x7f+YqoPcNfdXvzgviNG0S++erAqPS/eVVXFmoYf4/5Xr5pw/5X1CchPz9MP/fyKqvQkKVKpFNOLgiDAYrEwNdDuc5q+S9vahSnIMt9vjmuUqcebg7wp+M5zAfYZSQkCfnS0L90fmX+apjG9T/dLfhFd16emPsDjj55kor/h2ggDIGPRX3LNGvz8Ryeb6gsQ4Ptr1Nsfi55cvA6HA8OZoTLu8FgYQNR1g0kDOrtHVSXmMt5Xsc+v8EoTr5o0IJHPxwui25NQDlaY6iTMRK5sOvfQMAxYrVYmXfkxFhYvvs34R66Xv/2t36PD70Kd04pcqYz4mzwW+OqcSOdV7OyPYr8OP2wykCloGIhlMKutAR6HBfFkljHavrZVtuKYwI9WeqVa4L97rOe42vIB3nxxhbF5eVnkk/OFwJogCNj/8muxZtkSCILAbF+yJ61WK/7jV08xFEqN3huGwU61Ij1ttVqZl88wDNgaOmt6gJu//pkJ5e+Nda3fdlhN/S885dSa6C88s7Z9Ab9a/tzUZASRXuOTCcj0IVBHpgSZdFQejsKMpMMJfNAkUwSO0DmtGnK2xNMFTG+wCb3xvDGZ13TRMGqZ/MPntaF/Z+1m3GcOPZi5Y4vFInOCKYrCzgKm+AKd3G0YBpYvfwAXnnk4Yhsfh8ViYd8j4EbjVzlmFAN58+XtAObXzgCkD0h3kCOBL+YsiiJsNhsymQwrBUtmH9UIJOlAf7x4JEDC+6Pp/b5Mfm88b0oDM1XKWLGW5dm9vzGAh1asFehaZQ7eM08+Ljz60yeNlS+/iGeefNyE6iZyfeEppxoAcO+99+Hyyy9lk04Tz/viCVg+8MBDuOGGxez3bDYbO/adgk2Vfntd11mZHUVRmKNqMmlqTduzmOUon/N4Z+vX4PDNKDPAzIuvHJfwxLuWjvkZ3SwhTQq5kneqUCgwNyQdRE0qQNM0yABoUg3DMARBGDXZY11PFw1jb/l+h89rQ+XkT3XTNA3XXHOVSQ2SmUUHcwuCwCTm1VdfiUwmY/oNm80Gedq/ILXp5+ykVqq35Jt3Pgqbf8EylmihAsCLWnkirfVPoK6jHgDQ8syBaPFMxwprCA7fDPzzmmWY5XBgdzUJ8M6SO03Hwx13+53YdN9SZjYQ0iURN/vSq7H6jttYPHn2//yGrXiabBL7fIqSruvMqUInkVdKAEEQqk72WNf3lqz5t0q4JGkniuIolUdxePLN8+NDTdfLp5Bi+HH45p2PYs9vmVlns9mg9v0O3rnnIr3jV8hkMlNaZFskMSXLMuNgi8XCTAZ6TxNOzhpyoZIeJ5cpSQISX+FwmB2mTLY5cTaJsWqTXSnuq0mAWjdsTFWWr81mY5KNADH5JCjfUJIk5n4lkc5LC7vdjrq6OuS7noKl8ywW3qVFEtv4OPsNvtR+zQxA+opPjigUCmylUtYM34rFInOa8A4R4nQ+4aC5uZmZYwQe+XSsahig2mSPhQFqmfypkhAkKcmSKhQKLEGDgkuEk2h8+TGljCby56e2/5KpTEEQkEwm4Xa72e+TFJmSfQHV9Pu8624el+iEO5eYXLcUFbNarSwKRQ9M4pGADuEAwzAQi8XgbJyFfQGAlRiAAF81tF+56WKqt3lpmoZSqcQYm4JLlDxCAJt8E5lMxhT/IFOZrClFUdgqJ/VKQSqXywXDMKbkvCVmBWy6bykT67R6LRYLRFHErEuuwrtL72ITSmhUkiRks1nMe+4Fpu8LhQJ7cErLpgEi7qZjaqPRKLxe75RZAZM1/6ay0arksRSZfCQVSXLSvgXewkqn03C73WzMBEFgwTM+FkHmII+fbjx0DYA1AGxAYuQ3T1kLYC3mAuXPOvaDCmA6AJI7N6JMZ6oVzMfB+Vr+ZOIRuKHOSaeRqiDxX+mCpKPmfT4fGyg6p7gSA+yLBNibqTeqmOKKtVO6FYvUGa1UWZZRKpWg6/qe9OsREE0LojICSgkqNPY02fQbhmHA6XSya1ORiMIkgMPhQKFQMK1aHqiQU4c8hHwiBd0wiX0aDErQIMZoamqCJEmmHSqkx2qRALWYelMFAkn8E9PTexoLAtjEDJUgMJvNst1KdFYzbyXQuA4PD7MIJy3QyTxDMvRFk3nIGGDGRVeMS3jUTbeM+RlZCZS0QRNMdi8fWeMtDl6S1CIBagaBU+AjoImljByKwJFKJc8fmcU0TnxyC2GoXC5nClARLqDfIkccMdB7MxqY/X/c4xuZo+dFuTzZABBK9qLFMx1JjA5Vy2/efiszWQRBwNE334rNy5cxcUZii0y5/S67Bq/fejMDK/v/8kmm6wjwRSIRtLS0MKRLKkZRFASDQbS2tjIdOVUYYLKrfCpxAE0OgWHyc5A6JT3Oq1o+70HXdeYpJJew1Wplm17I9qeVXywWp+TkdlYfgNc3JPLJaUN75kikkcqgByBXMHn/FEVBW1sb04F0ohit9tbWVsYo1N++SoC/pak3XrNYLHjooYfhcDjYquX3E/D5A8ViEcuW3WMy43jzma6TGqAAGpmUhmHA5XKVHUdTgQEItBFKJdDHR+zo5ikoRNkmBA75/WlkRVDQguLopVKJOUt482YqJMDeTD36rBpDnPmv5xsrX36Rvec/m+h1Xddx1VVXmFA8HapJkpRMPYfDgSuuuMykArLZLNu9Q/kK5EkkzCUIAhwOB1tYTqdzahjg2FtvH3Vx7jU3jkt0xA03mcQXqQdFURjz8CiXn3BiKHJzAgCh+cm+1mr+vb8xANhqP7fo3nvvq4n+g9V9+Lia8O0Tpn+sJ1qfdEJtdQKveFNHdNULgv+k0419eT3/1AMNsmZIXZE5TKuZrJdisQjaSENi+5zFD9Z0/8edcEr5aLdHzjYCofhe6/9Xfu+Mfy5LIV5S8/4X+p/UMFkghmEgHOovWwGH7dfExDrv78/n83A6nUz/k+1JiPfdLQMgetL3pOfoBmizB4EfwhsulwtvbeytmYFqmXz/SacbktTHpFSpVGJpXyTZyA7nbftKDDN//nw22OQZtdls3E4jnQFDiu+XSqWqO3hWPnL2pBakruvYuukDFomlaGFlEI4PL9PcpJKJMgOQV4+3Tw3DYOYJrQwaHD4wxA8ehUDpN2jg+BVFA5fNZjFmPB8Tr6lTy+RHV70gyF851KAEGLpXmjDeZKOc+mKxCLvdzgpSVEYEyfYn7EPfoTw8CqBV21kM7L0UXWWlUVKrdfV+xlyyLCMWDTFQWal+aUHqul5mABJtREAuSAItyWSSZalQggMBQj7hg5wdFCgi/wB5sjKZDHs/VcEMfjKfCwSML7e1TYoJisUeJhJp5dDEkduWJBrPIBT+5ieBGIT/DoFfukYAb6yM4odWjH+m0RmnzDMqTdAGXzPO+Pr5+ODtV6FpGgb6uuBtaMJwIgpd1xEY6EFr23S2mEmaWyyWshlI7tl0Oo1MJsPE9bmXOPD188HQJ6mJytXLo3tKzCQkTMfQk8PDYrEwU2kqGj+ZX25rE54LBCYlAWhASHTSiqHdRiQNKIBF9022Px8NLRQKbMXTLiNSCVRehtTgVAVzqP8P31mFzx5zMgb6usqBtmi5vkIsGmJSydvQBLenAZ46H8M1MgC8vz1U8ZMJAMA3UeaaNVsDEw6JEjiSJAlutxvDw8OscANV4qCdOMDwlGMAYgJeEownGSQpyFY4eSypGASJcl4tkBokjybpWT4JhhYAvyeP6ElPjwfyJjv50UgQuq6jt3snDMNAKhmHLMsY6O9GS+s0iKIIT50Pre2dOObE0/De6lewcV2krKIB4PA5Lcx3b7FY2Jm/1A6eVsfiAaQCisUiPtgxaFoBhA0oNlAoFODxeFjdHirAUG2v31RIAJ4Jxvuffy2dPteojK8TAOYrb5AtTtXHKk1aYg66xid08jmSJF0rVWitGGA4EYXL7UU6NQRN0zAY6kdbeyd0XUddfbkuQqC/G2vefBkDfV3sHmXeJie9RqnbfCeEgGkl89Eo0vPJZJLtl6MtVnyIlBAxiZ+pxgB7e60mCSRpgIlvAkZ8OTWKwNGzuFwupNNp2O12Nkbk1qZFQxiK363LF2niN2nWigF4MJkcjiE8WH6e1rbpTCInh2PQdR0Nvmb09+5GPDa4R7rxe/DI7KNyKT95MIu6ujqW2EDuSMrq4YEIbbUi0EMrhq+1Q6KP159/DQkw1ms1SZBftL9B4p7umwe2JLIp4serB1rtGzZs+Nj8KHQPoWAfdF1Hx7SZrK5CvbexnG+YiDJVIYoiQsE+CIIAj6d+T1q4KIrM5ie70ePxsFIj9ODkuuT1GD8okiQhnU6z8GZdXR3bnEirhJjjby0Bqr3Kcg+TZuS+pUJSxMCkw/mSMnx1kPnz55uyoHkzmdQC9cH7AqbCDyCKIqKRIFvx1I+nzoczvn4+3lv9CiRJwlA8jEg4AFVVMW36rBG1ES8zAB/JotVJaJfsdspiIWbhdSbFsImGGIm8ZpqmMdXB58r/rSVAtVf98wcYZJeTP8RisbAkDUpkJX8+n+bOZ/pUy4LmN4dQH2QJjJXQMVkMYBgGWlqnmTbu1HsbmWUwGOyDpmls1XdMm8msG0EQ9qgAm83GSrtQbR5y6tDAuN1utop5EMNfI1FK2IJQMwEtflA/CRJA13cxtUWRTlVVGWglEEfWAD0nSQo+L5KkGgXCiMkJX1QWaJoKDEBSRpIkeBua2P3quo7gQA/isUEEBnrQMW0mmysCrCwcTOYJrXS6UfLo0f79dDrNECypAxoAWhkAkMlkGDMQ6uWzZfhsoo9bAvA7mQjti6JosoLI+8knwJJa5BcQ0fCTQBiInEjEFFPlCCMP5kHzDscZXz8fzSPSYCgeRiwaQnhwAB3TZsJT54OnzocGX7PJ2yvTxNrtduavzmQypr3kVGCZzBiXy8W8YGQF8PiBkC+tfqfTyZIaaQCmrMRajRJAFLtZthIlbpAfn5iCdLsoirDb7aZdyLwopkVAjMEHaMiJROpjLAbYFwwAAMGBHrz/1koMBvuYGzgw0IO29k5mfZ159nfx7hsvAQDiscE9ZiCJOqqJR3Y+n+RBph7lr1fqcGIi3uvldDpZUSbKCKLc9qmqr1OrBNAW7c/8AMTYNEHk3OG9euTuJr3Oi3zaM1npPOJ98hRfmCo/ADHaUDzMXL+CICAY6GVOIMMwkByO4Zlf/pi9Z3EDAFjXFatpEtZ3x00exD1t6K9uBtUqAQRhN1udlItHDEtBH6oqygd3yDEGABs3Tt1ZQpPFAP29uzEUj5qAedlf40RyeIgxMUX/CIOUJVYOQu6lpQYPyAgEEieRjuPNNnKYhLdux0vv/dGUSkZZQpRSRmYQ4QhyklDwaNEDQVM+If02v9mUR9x8IOmpFa/C/dVj2OQREidkTquO+ieLhnf5lr7QzBwzvNjn++QxC+EdGtQzn1rN7pn6qlzxfEiYVIdhGHj5j7/C6d+MmhJr+O11fEodH+al3/79Ey9i/9Q6k4ohKUXPSePF09I8P/bkLyBrmob3/7zK9MP8DxFzkJqgB5UkCSs/7EXbdAH/eenJ7OForwC9kmeQT4okMfnLR183AU4+fZr3GtJg9AViCISijBnp3lZ9uNm0E5n6oOxj8j3wGzcVRcHnDtkfuq7j7GMdkGUZv3i9gP883m3aysXX1DMMA798K4tzTyiHyZ94M21KoxcEAdHBPviaOtjAD0UDqGtoYfcbC/ejsWW6aXF89N5qtE7zlV24A0PomNGE3t0hTJtZZs5Qfxxt0/045KBbEI4/jUBgM2KDKROO4Hdo8/4GYo6Vq9Zgd3jrKLe9TBwfHEwBAJobnaPyAYkLCcCQQ4Q6VBQF8v7fAFQVWvfvEVq/nm2LJg+jzWZD/Zw5sMw+C4ooQt/5NGM0eqUJpXvi/eu6rqO9xQtJkjAQjDAaKopMPohCoYAff+lE6ABUXYckitBGuP/SP7/OGIwvrEx5C7xYp89p5fMSgcaH9/HzK5R/Dh4EVhZ7oDFs72zE3Dk3YjD2FERxO4J9MfzlD0M4/Z8FdMxoQlNbPfq7w2hqegqDg9vw1ou9OP4LM7F1bZz1Oe+LTdj8QtTEFHQfWzf246QTDofwhoBdg1uYn0eSpDIGiA0V0NxYzgfonN2Onl0DbNXpuo7gYNk/0Nq8J5RJg0ATJwPY/dsbYLfbsei2DN68x2pKhPzc4hheW7oFwta70P7VO9iA0+9pmoYZvrIJ2hXNmRwrHXUyeod09Afj6OxoBAD0DQyaJoP080OfPwZ5VYWVso80DVZJggrgwVOPxTWvvMvCv6IoQh3pn4CpothMph/vt6BFQeqFTMIXfvffJg8hMQcPBiuZmpdivbtDaGn5PSKRHXjn5X587rROfPFMHYsW3Y9o4hkEg1swbWYzPnpvNXq25dhvkT9h26ay//+QLzVB14ENfwoxRt+8vheheAgHK504+cQjgNeArsg2xtgyALQ0udA2vexE6N7Zb+Lm4GAKzY1OGIaB6bPa0LNrgK0SCh5pmoa+Z26Ew+GApmlYtcSD466P47WldWzyVy3xMD0YePZ2tC1YgHw+z/Q+6cG+RMkUTetssKIvUUJgsHzkS38wjrbmemiahu07u1k1LMMwcN/CI2EAUEaAmkJbsWgDhyzj+6d9Dle8+JZJdO/x8+dQd91xCN/1Chtk3qvnu/EkKO+8yELBhP7PvvhWUzZOZcmcytIw9Pr0T+4BALR3NuKj91Zjx4ZhthjaOxsxlPoDgsEteOflfmzemMW3rzoQghBDx4wm9HeHTdJy8/peCIKAA0/1McbdsqEPPcEedp87t4aw8KQj8eprAroi2/YUigSA3t0BEw5gYre1Du2d5WKE3Tv72WckBch3wEcF6eFPvGnYBBxpgyitKMqUodU2kNTYbwJAR51sYjZiimB4GB2tDSxIY7FYWHxCBGCMTLo08r5EmIYbMD45klTZZf9bPhij6ZZFSNz7hmknj+/GkwAAF684FYl73zAlfcTDfdi56T14G1vha+pAJNQ7cj2A2XMPhyAIGI6H8Parf8GRJ5yCuoYW9O5Yx3CJYRj48zNRnPZPXrRN9yPQG0Vzuxd9fRvw7itlafyVbzSXQfOi+xFP/h6apqFrS4apSMMwsGVDOSA074vNeOZ7H6A/3M+kDEmirRv7sejko/DSKzq6Itsg8iKLF0t88mNfVxA9uwbYRJMOIVFG+tFut+PEm4arhnpVVWUMQQ6iajUFaLV11MmmWDqfpKnrZXXA5+CzPYoAjmttxAmtjRBHXJ0Lp7XixLYm5unj9TE9k/sa88FP9YuPZ967ap+Rx5DfQfXhW6uY6CUQRupG0zTMmTvPlCBCXtLBgSGce9l+aG73Yv7cW/GZIz6HSLCcSPO50zoxfY4NTW31iIaSGEr9AaHQVrz9Uh9bVPx+xE3rerDhTyG8ve01dDR1sLHb8FEXDjqk7CXcvL4Xi04+qizJ2MkRIz8WjZd3n7Q0uZhOoxXDPzTdPAU3SC++eU8Djrt+dOmzhbem8cbdXsaxFHHkHUJ0raNuT6bNQFJDd1/YBMgMw0AgFDX51Q3DgF1RwBvJRcOAyJmviixDHjFXSVrpIwwZWbISz3xYtggo/4GYMrZsFZvo/34jhW8e5xphWs10psBhx55kqppG2IRUqq7rWPP6y/jCmeeakmnbpvvR1zWI9s5GRIZ+i0BgM3ZsKC+Wtul+tE33Y96BNyPc/DQ+ePcN9G7PmzKt6fcBYP5hs7B5fS9UVcXb217DUfsfj1A8hGAsiHmYwbDK5vW9ZcnH55GHwmk0+R1o8jswbWarKaNlIDiMaDxv8mbx6JbQtKZpePOehlEM8Mode/LpybykAeJdo+0eyWR9VJasUVUVvf0hU70hYqiCpkEF8FYwgtXBSPkeAawORvBWMAJxZH88fZ/0LWGTfD7PVQjVUXfdcai77jjmI+DvnfcL8ImwL/zuv0dVQeNdw5/93MnsmUmNDvRE0N7ZiHAggVBoK959pSxtWzoa8P/u2wRN0xCOP41gcAu6t2YxfY4Nnzutk0UXVVXFQYdMw9z507Hhoy4mZXpiW7B6y6to9jaP8gWE4qE9ZiB90NzoROfsdqiqioGeQca10XgeLU0uyLKMjhkt2L2914RqafXruo6Tb0lV9WAtuq1cFevl28HiDmRvk6qZ6bebHFD9wyr6AjGTrg6EoqZilryZqEgSNMNA0TBgEUWc0Fq2GFb2BWGXZajcJle+LDzFL4jRRFFE/eLj2b27rj4G+n2rmaVATE8FMfjCGqf+0zkYjodMDh1iBpJwzz/zCxxw8CGM8dum+xHsi6GlowGh/jiOO728Ugd6Ijjv8v0xODAESdqO914t5/69uCKBL52lsD7mzp+OLRv6TBt5ickCyZ1Ys1PG0XNOYPfaH+5n9yUTgqZVsXt7rylUKYoifF4rOme3AwB6dg2Y4tmEoBVFwfE3DOGl2+wM+ZuCHHe6YLFYRqwDhYVcaeBm+u2jMoUqPWj9gbCpbh7du6IouG/hkdB5sFjBgHkOLD248Ehc+OfXyzp+xCNZdhYl2caW1PK3TOfr8Y4W8m3w9RGIkWRZxjurXsTRJ53KJBkPOHVdxxfOPBddWz9kkzR3zo1obf0D1r7/Fpra6jHQE0HrNB/apvsxODCEtul+hPrjOPqUDui6jllz42hqq8fOjUmIooiVq9bgxOM/ix1bgia8ROCvK7JpBEifiEA0YJJkIunP4GAKgVDSlLvH27B9XUH0dQVNjg16YOp01RIPO3QJVfbQFwoFvHG312TmlUoldDZYTeFNANgdyWIgNMSYrW9gcFR5NQJpDMfwruoRVfBGMAILF9e3KAoKI65fckI13HAi6hcfb9qzQEEwyvDhVZL7mmPRePNC1i+BPgLGRxy/yOTaJUnJA78dWzYxPU62/u7NaUSCw2id5kOoP45DDroF8w87GsG+GNqm+xEOJHDwATdhweHHItgXY97E3eGteOXVd3HAwe1sbL511jmY4Z/Lnvu8f/kPHHTINFz2va8wZmUSYDCSQUdbuchA5+x27NzazQYhEisHRhp95RMofnTIibho4+sm3cvXD7ZYLDj5lhRWLdlz3GqpVGLSgTczbTYbRFHEGxsGcML8DpMlwu+06Q+EWX//fNJc/PaVDaaytbqu45pX3sUDnz8GFkFAaUT3GyOmYGmkT5skQQdw2fNvmKJ00aWvwn/Tybh4xd7r/l5+Xfk1fvdr7NpzT/1sRJVtZoxNaqp753Y24LquY9e2LSaVpus6wuHtePulPhiGgcbWOvR3h9E6zYdw/GkMDm5Dz7YcdH0QbdP9iCaeQSi0FTs3JplaMQwDvfGdeOkV4POLjsG2TQPYurGf/f6t374TO7YEGbaZ1jwNgWigvIBFUWS2viRJ6N0dYHZ8KJxGa7MbgiCgvbMZ1zv2g2gYeO0b38G6dZtw6LrfsvAv5Qfouo7V9/pM++tEUcRrS+tMaWa0184wDITCcby1WcbRBzaZAhaSJKFvYNAklZ5+eb1pCxslnpDI02QZV730Nu4/5eg9BallGf/1/Bt47MsnoTAStqWQNeU8hO96BU23LMLQPa/De/0JVSc/ce8bqF98PCJLVjIvpiAIOOeS20w++crUOn7HFe/yfvon90DXdYT64zhqUTuioSQkScKLKxI47Z8ECMIWrP5Lz8j4l0GiJO3Ce68GTZtA2VgN7cKLLxs49ZRjmSWw5KJ7sHFttwn9H3xoJ4SNAnrjO8sgUBAE5gHkbcuWJhcDhT27BoBD9sNBB+2PTZu2se8oioLBDRtMiRSkO5sPOaQM5j78kEkKUg8DH31kOvOuPxDGW7qO4+a1oXeoiMFoigE+PvGBD3LQIJAdfO3KNcwHcemfXzedlCXLMr7759dNQafK9PYffu1FfOMIBanlbzEPo91uZ2pAVVU8/JXncf5J9abIZSTYja6tH8LX3I6GxnbEwv0wDAPvvfEKvnjWeSwoFBscgLexFR5vM7q2fsjUWHO7FwM9EbR0NGCgJ4JvXjILsiwj1B/H8V+YiWBfGQjT945a1I5QfxxdW/bs4iJ1Ekh245VXJXx+0TGYO/+bWP/hblMhq1KphM3re3HgvA68u0OE0PX9c4wnfr+GiS0+f49POOBPniBO3hXL4PADw6bSr/wOY77YBJlLFBiiz2In/sY0qfzqoUkmm5x33Kiqir6eLsy/6pv40b0/Yc4lMkepqgmZRFR2hS+MeeVtl0L9YosJx/A+fgJ8/P+8V03XdfjOudQUpubdvfz4VRaQEkURa9dvx+yD3zUxMn2H0tH5vQS0AGiMt28tIvzOzabILa9u+AKefLVx+m5vfCv+P0bDKq6xif6YAAAAAElFTkSuQmCC";

const SPKMOD_MINING_BLOCKS = [
	{ id: 0, key: "resBlockStone", name: "Stone", cat: "terrain" },
	{ id: 1, key: "resBlockDirt", name: "Dirt", cat: "terrain" },
	{ id: 2, key: "resBlockGrassTop", name: "Grass (Top)", cat: "terrain" },
	{ id: 3, key: "resBlockGrassSide", name: "Grass (Side)", cat: "terrain" },
	{ id: 4, key: "resBlockBedrock", name: "Bedrock", cat: "terrain" },
	{ id: 5, key: "resBlockTorch", name: "Torch", cat: "props" },
	{ id: 6, key: "resBlockDiamondBlock", name: "Diamond Block", cat: "building" },
	{ id: 7, key: "resBlockRail", name: "Rail", cat: "rail_tech" },
	{ id: 8, key: "resBlockRailBed", name: "Rail Bed", cat: "rail_tech" },
	{ id: 9, key: "resBlockStation", name: "Station", cat: "rail_tech" },
	{ id: 10, key: "resBlockCoal", name: "Coal Ore", cat: "ores" },
	{ id: 11, key: "resBlockCopper", name: "Copper Ore", cat: "ores" },
	{ id: 12, key: "resBlockIron", name: "Iron Ore", cat: "ores" },
	{ id: 13, key: "resBlockBronze", name: "Bronze Ore", cat: "ores" },
	{ id: 14, key: "resBlockSilver", name: "Silver Ore", cat: "ores" },
	{ id: 15, key: "resBlockGold", name: "Gold Ore", cat: "ores" },
	{ id: 16, key: "resBlockPlatinum", name: "Platinum Ore", cat: "ores" },
	{ id: 17, key: "resBlockMithril", name: "Mithril Ore", cat: "ores" },
	{ id: 18, key: "resBlockRailNS", name: "Rail Straight (NS)", cat: "rail_tech" },
	{ id: 19, key: "resBlockRailEW", name: "Rail Straight (EW)", cat: "rail_tech" },
	{ id: 20, key: "resBlockRailNE", name: "Rail Curve (NE)", cat: "rail_tech" },
	{ id: 21, key: "resBlockRailNW", name: "Rail Curve (NW)", cat: "rail_tech" },
	{ id: 22, key: "resBlockRailSE", name: "Rail Curve (SE)", cat: "rail_tech" },
	{ id: 23, key: "resBlockRailSW", name: "Rail Curve (SW)", cat: "rail_tech" },
	{ id: 24, key: "resBlockLeverStraight", name: "Lever (Straight)", cat: "rail_tech" },
	{ id: 25, key: "resBlockLeverBranch", name: "Lever (Branch)", cat: "rail_tech" },
	{ id: 26, key: "resBlockPlanks", name: "Wood Planks", cat: "building" },
	{ id: 27, key: "resBlockGlass", name: "Glass", cat: "building" },
	{ id: 28, key: "resBlockDoorLower", name: "Door (Lower)", cat: "building" },
	{ id: 29, key: "resBlockDoorUpper", name: "Door (Upper)", cat: "building" },
	{ id: 30, key: "resBlockDoorOpenLower", name: "Door Open (Lower)", cat: "building" },
	{ id: 32, key: "resBlockFossil", name: "Fossil Ore", cat: "ores" },
	{ id: 33, key: "resBlockSulfur", name: "Sulfur Ore", cat: "ores" },
	{ id: 34, key: "resBlockAmethyst", name: "Amethyst Ore", cat: "ores" },
	{ id: 35, key: "resBlockDiamond", name: "Diamond Ore", cat: "ores" },
	{ id: 36, key: "resBlockLogSide", name: "Oak Log (Side)", cat: "terrain" },
	{ id: 37, key: "resBlockLogTop", name: "Oak Log (Top)", cat: "terrain" },
	{ id: 38, key: "resBlockLeaves", name: "Leaves", cat: "terrain" },
	{ id: 39, key: "resBlockStoneBrick", name: "Stone Brick", cat: "building" },
	{ id: 40, key: "resBlockBrick", name: "Brick", cat: "building" },
	{ id: 41, key: "resBlockPlaster", name: "Plaster", cat: "building" },
	{ id: 42, key: "resBlockGlassTint", name: "Tinted Glass", cat: "building" },
	{ id: 43, key: "resBlockLattice", name: "Lattice", cat: "building" },
	{ id: 44, key: "resBlockIronBars", name: "Iron Bars", cat: "building" },
	{ id: 45, key: "resBlockIronBlock", name: "Iron Block", cat: "building" },
	{ id: 46, key: "resBlockGoldBlock", name: "Gold Block", cat: "building" },
	{ id: 47, key: "resBlockBookshelf", name: "Bookshelf", cat: "building" },
	{ id: 48, key: "resBlockChestSide", name: "Chest (Side)", cat: "building" },
	{ id: 49, key: "resBlockChestTop", name: "Chest (Top)", cat: "building" },
	{ id: 50, key: "resBlockDoorOpenUpper", name: "Door Open (Upper)", cat: "building" },
	{ id: 51, key: "resBlockWater", name: "Water", cat: "terrain" },
	{ id: 52, key: "resBlockFlagPole", name: "Flag Pole", cat: "props" },
	{ id: 53, key: "resBlockFlagCloth", name: "Flag Cloth", cat: "props" },
	{ id: 54, key: "resBlockLadder", name: "Ladder", cat: "building" },
	{ id: 55, key: "resBlockCoalBlock", name: "Coal Block", cat: "building" },
	{ id: 56, key: "resBlockCopperBlock", name: "Copper Block", cat: "building" },
	{ id: 57, key: "resBlockAmberBlock", name: "Amber Block", cat: "building" },
	{ id: 58, key: "resBlockSilverBlock", name: "Silver Block", cat: "building" },
	{ id: 59, key: "resBlockGhostCrystalBlock", name: "Ghost Crystal Block", cat: "building" },
	{ id: 60, key: "resBlockJackoCoreBlock", name: "Jacko Core Block", cat: "building" },
	{ id: 61, key: "resBlockBoneBlock", name: "Bone Block", cat: "building" },
	{ id: 62, key: "resBlockSulfurBlock", name: "Sulfur Block", cat: "building" },
	{ id: 63, key: "resBlockAmethystBlock", name: "Amethyst Block", cat: "building" }
];

let lunResourcePackEnabled = true;
let lunMiningCustomTextures = {};
let lunMiningLoadedPresets = [];
let lunMiningSelectedPreset = "custom";
let lunMiningHasUnsavedChanges = false;
let lunMiningBaseAtlasImg = null;

function spkmodGetBaseMiningAtlasImage() {
	if (lunMiningBaseAtlasImg && lunMiningBaseAtlasImg.complete && lunMiningBaseAtlasImg.naturalWidth > 0) {
		return lunMiningBaseAtlasImg;
	}
	lunMiningBaseAtlasImg = new Image();
	lunMiningBaseAtlasImg.src = SPKMOD_DEFAULT_MINING_ATLAS_B64;
	return lunMiningBaseAtlasImg;
}

function loadResourcePackData() {
	if (window.localStorage) {
		try {
			const en = localStorage.getItem("spkmod-resource-pack-enabled");
			if (en !== null) lunResourcePackEnabled = en === "true";
			const raw = localStorage.getItem("spkmod-mining-resource-pack");
			if (raw) {
				const parsed = JSON.parse(raw);
				if (parsed && typeof parsed === "object") {
					lunMiningCustomTextures = parsed;
				}
			}
		} catch (e) {
			console.warn("[SpeakiMod+] Failed to load resource pack data:", e);
		}
	}
}

function saveResourcePackData() {
	if (window.localStorage) {
		try {
			localStorage.setItem("spkmod-resource-pack-enabled", lunResourcePackEnabled ? "true" : "false");
			localStorage.setItem("spkmod-mining-resource-pack", JSON.stringify(lunMiningCustomTextures));
			lunMiningHasUnsavedChanges = false;
			updateResourcePackStatus(true);
		} catch (e) {
			console.warn("[SpeakiMod+] Failed to save resource pack data:", e);
		}
	}
}

function updateResourcePackStatus(saved) {
	lunMiningHasUnsavedChanges = !saved;
	if (resourcePackModalElements.statusBadge) {
		if (saved) {
			resourcePackModalElements.statusBadge.innerText = "● " + (tCustom("customCssSaved", "Saved"));
			resourcePackModalElements.statusBadge.style.color = "#4ade80";
			resourcePackModalElements.statusBadge.style.borderColor = "#22c55e";
		} else {
			resourcePackModalElements.statusBadge.innerText = "● " + (tCustom("customCssUnsaved", "Unsaved"));
			resourcePackModalElements.statusBadge.style.color = "#fbbf24";
			resourcePackModalElements.statusBadge.style.borderColor = "#f59e0b";
		}
	}
}

async function spkmodValidateAndRead16x16Png(file) {
	if (!file) throw new Error("No file selected.");
	const buf = await file.arrayBuffer();
	const bytes = new Uint8Array(buf);

	// 1. Check PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
	if (bytes.length < 29 || bytes[0] !== 0x89 || bytes[1] !== 0x50 || bytes[2] !== 0x4E || bytes[3] !== 0x47 || bytes[4] !== 0x0D || bytes[5] !== 0x0A || bytes[6] !== 0x1A || bytes[7] !== 0x0A) {
		throw new Error(tCustom("resPackErrNotPng", "Error: File is not a valid PNG image!"));
	}

	// 2. Read IHDR (offset 16: width, offset 20: height, offset 24: bitDepth, offset 25: colorType)
	const view = new DataView(buf);
	const width = view.getUint32(16);
	const height = view.getUint32(20);
	const bitDepth = bytes[24];
	const colorType = bytes[25];

	if (width !== 16 || height !== 16) {
		throw new Error(tCustom("resPackErrDim", `Error: Image must be exactly 16x16 pixels (got ${width}x${height})!`, width, height));
	}

	// 3. Strict 32bpp check: bitDepth 8, colorType 6 (RGBA)
	if (bitDepth !== 8 || colorType !== 6) {
		throw new Error(tCustom("resPackErrBpp", "Error: Image must be 32bpp (RGBA PNG)!"));
	}

	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result);
		reader.onerror = () => reject(new Error("Failed to read file as data URL."));
		reader.readAsDataURL(file);
	});
}

function spkmodExportBlockPng(tileId, blockName) {
	const canvas = document.createElement("canvas");
	canvas.width = 16;
	canvas.height = 16;
	const ctx = canvas.getContext("2d");
	if (!ctx) return;

	const custom = lunMiningCustomTextures[tileId];
	if (custom) {
		const img = new Image();
		img.onload = () => {
			ctx.clearRect(0, 0, 16, 16);
			ctx.drawImage(img, 0, 0);
			const a = document.createElement("a");
			a.href = canvas.toDataURL("image/png");
			a.download = `mining_tile_${tileId}_${blockName || "block"}.png`;
			a.click();
		};
		img.src = custom;
	} else {
		const baseImg = spkmodGetBaseMiningAtlasImage();
		const renderBase = () => {
			const col = tileId % 8;
			const row = Math.floor(tileId / 8);
			ctx.clearRect(0, 0, 16, 16);
			ctx.drawImage(baseImg, col * 16, row * 16, 16, 16, 0, 0, 16, 16);
			const a = document.createElement("a");
			a.href = canvas.toDataURL("image/png");
			a.download = `mining_tile_${tileId}_${blockName || "block"}.png`;
			a.click();
		};
		if (baseImg.complete && baseImg.naturalWidth > 0) {
			renderBase();
		} else {
			baseImg.onload = renderBase;
		}
	}
}

async function spkmodExportFullPackXml() {
	const player = window.gameState;
	const defaultAuthor = String(player?.myPlayerName || player?.myStat?.name ||
		document.querySelector(".sr-player-card__name, .sr-hud-player-name")?.textContent ||
		localStorage.getItem("spkmod-last-player-name") || localStorage.getItem("spkmod-last-nickname") ||
		localStorage.getItem("spkmod-last-username") || "Player").trim();

	const selOption = resourcePackModalElements.presetSelect?.selectedOptions?.[0];
	let curPackName = "";
	if (selOption && selOption.value && selOption.value !== "custom") {
		curPackName = selOption.dataset?.packName || selOption.textContent.replace(/^📂\s*/, '').replace(/\s*\([^)]*\)$/, '').trim();
	}
	if (!curPackName) {
		curPackName = defaultAuthor && defaultAuthor !== "Player" ? `${defaultAuthor} Pack` : "Custom Pack";
	}

	let preferredAuthor = defaultAuthor;
	if (selOption && selOption.dataset?.author && selOption.value !== "custom" && (!preferredAuthor || preferredAuthor === "Player")) {
		preferredAuthor = selOption.dataset.author;
	}

	const packName = resourcePackModalElements.packNameInput.value.trim() || curPackName;
	const authorName = resourcePackModalElements.authorInput.value.trim() || preferredAuthor || "Player";

	const packId = packName.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || "custom-pack";
	const fileSafeName = packName.replace(/[^a-zA-Z0-9_\-\.]/g, '_');
	const fileName = `speaki_mining_resourcepack_${fileSafeName}.xml`;

	const escapeXml = value => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
	let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<resourcepacks version="1.0">\n';
	xml += `    <pack id="${packId}" name="${escapeXml(packName)}">\n`;
	xml += `        <description>Custom mining textures by ${escapeXml(authorName)}</description>\n`;
	xml += `        <author>${escapeXml(authorName)}</author>\n`;
	xml += '        <textures>\n';
	Object.keys(lunMiningCustomTextures).forEach(idStr => {
		const id = parseInt(idStr, 10);
		const block = SPKMOD_MINING_BLOCKS.find(b => b.id === id);
		const name = block ? block.name.replace(/\s+/g, '_').toUpperCase() : `TILE_${id}`;
		xml += `            <tile id="${id}" name="${name}">${lunMiningCustomTextures[id]}</tile>\n`;
	});
	xml += '        </textures>\n    </pack>\n</resourcepacks>\n';

	if (typeof window.electronAPI?.saveMiningPack === "function") {
		await window.electronAPI.saveMiningPack(fileName, xml);
		return;
	}
	if (!window.SpeakiNative && typeof window.showSaveFilePicker === "function") {
		let handle;
		try {
			handle = await window.showSaveFilePicker({
				suggestedName: fileName,
				types: [{ description: "Resource pack XML", accept: { "application/xml": [".xml"] } }]
			});
		} catch (err) {
			if (err.name === "AbortError") return;
			if (!["SecurityError", "NotAllowedError", "NotSupportedError"].includes(err.name)) throw err;
		}
		if (handle) {
			const writer = await handle.createWritable();
			await writer.write(xml);
			await writer.close();
			return;
		}
	}
	downloadTextFile(fileName, xml, "application/xml;charset=utf-8");
}

function spkmodParseResourcePacksXml(xmlText) {
	const parser = new DOMParser();
	const doc = parser.parseFromString(xmlText, "text/xml");
	const packs = [];
	const packNodes = doc.querySelectorAll("pack");
	packNodes.forEach(pn => {
		const id = pn.getAttribute("id") || "";
		const name = pn.getAttribute("name") || id;
		const desc = pn.querySelector("description")?.textContent?.trim() || "";
		const author = pn.querySelector("author")?.textContent?.trim() || "";
		const textures = {};
		pn.querySelectorAll("tile").forEach(tn => {
			const tid = parseInt(tn.getAttribute("id"), 10);
			const data = tn.textContent?.trim() || "";
			if (!isNaN(tid) && data.startsWith("data:image/png;base64,")) {
				textures[tid] = data;
			}
		});
		packs.push({ id, name, desc, author, textures });
	});
	return packs;
}

function spkmodGetFallbackResourcePacks() {
	return [
		{ id: "default", name: tCustom("resPackPresetVanilla", "Default Vanilla"), desc: "Default textures", textures: {} },
		{
			id: "classic-8bit",
			name: tCustom("resPackPresetRetro", "Classic Retro 8-Bit"),
			desc: "Vibrant high-contrast 8-bit arcade style",
			textures: {}
		},
		{
			id: "neon-cyberpunk",
			name: tCustom("resPackPresetCyberpunk", "Neon Cyberpunk"),
			desc: "Futuristic neon aesthetic",
			textures: {}
		},
		{
			id: "pastel-fantasy",
			name: tCustom("resPackPresetPastel", "Pastel Fantasy"),
			desc: "Soft pastel fantasy colors",
			textures: {}
		},
		{
			id: "obagi",
			name: "OBAGI",
			author: "OBAGI",
			desc: "Custom mining textures by OBAGI",
			textures: {}
		}
	];
}

async function spkmodFetchResourcePacksXml() {
	const url = "https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/main/assets/resourcespacks.xml?t=" + Date.now();
	try {
		const res = await fetch(url, { cache: "no-store" });
		if (res.ok) {
			const xmlText = await res.text();
			const packs = spkmodParseResourcePacksXml(xmlText);
			if (packs && packs.length > 0) return packs;
		}
	} catch (e) {
		console.warn("[SpeakiMod+] Failed to load remote resourcespacks.xml:", e);
	}
	return spkmodGetFallbackResourcePacks();
}

// Remember only the tiles we replaced, separately for each live game atlas.
const spkmodMiningAtlasEdits = new WeakMap();

async function spkmodApplyMiningResourcePack() {
	const world = typeof gameState !== "undefined" && gameState?.miningHost?.world;
	const texture = world?.atlas?.texture;
	const canvas = texture?.image;
	const ctx = canvas?.getContext?.("2d");
	if (!ctx) return;

	const previous = spkmodMiningAtlasEdits.get(canvas);
	const originals = previous?.originals || new Map();
	const apply = { originals };
	spkmodMiningAtlasEdits.set(canvas, apply);
	const columns = Math.floor(canvas.width / 16);
	const tileCount = columns * Math.floor(canvas.height / 16);
	try {
		const tiles = await Promise.all(Object.entries(lunResourcePackEnabled ? lunMiningCustomTextures : {}).map(async ([key, src]) => {
			const id = Number(key);
			if (!Number.isInteger(id) || id < 0 || id >= tileCount || !src) return;
			const image = new Image();
			image.src = src;
			try {
				await image.decode();
				return { id, image };
			} catch (_) {
				// A damaged tile in an imported pack falls back to vanilla.
			}
		}));
		if (spkmodMiningAtlasEdits.get(canvas) !== apply) return;
		if (!originals.size && !tiles.some(Boolean)) return;

		for (const [level, backups] of originals) {
			const levelCtx = level.getContext("2d");
			for (const { pixels, x, y } of backups) levelCtx.putImageData(pixels, x, y);
		}
		originals.clear();
		// The game supplies its own mipmaps. Every level samples the same tile grid.
		for (const level of new Set([canvas, ...(texture.mipmaps || [])])) {
			const levelCtx = level.getContext?.("2d");
			const size = level.width / columns;
			if (!levelCtx || !Number.isInteger(size) || size < 1) continue;
			const backups = [];
			for (const tile of tiles) {
				if (!tile) continue;
				const x = (tile.id % columns) * size;
				const y = Math.floor(tile.id / columns) * size;
				backups.push({ x, y, pixels: levelCtx.getImageData(x, y, size, size) });
				levelCtx.clearRect(x, y, size, size);
				levelCtx.drawImage(tile.image, x, y, size, size);
			}
			if (backups.length) originals.set(level, backups);
		}
		texture.needsUpdate = true;
		if (world.dirtyMeshes && world.renders) {
			for (const key of world.renders.keys()) world.dirtyMeshes.add(key);
		}
		if (typeof qH !== "undefined" && qH instanceof Map) qH.clear();
		gameState.miningHost.hud?.rebuildHotbar?.();
	} catch (err) {
		console.warn("[SpeakiMod+] Error applying mining resource pack:", err);
	}
}

// Hook mining host initialization so packs auto-apply on entry
(function installMiningHostHooks() {
	if (typeof window !== "undefined") {
		// Periodic check or getter hook on gameState.miningHost
		let lastMiningActive = false;
		setInterval(() => {
			try {
				if (typeof gameState !== "undefined" && gameState?.miningHost) {
					const active = Boolean(gameState.miningHost.active || gameState.miningHost.isActive?.());
					if (active && !lastMiningActive) {
						lastMiningActive = true;
						if (lunResourcePackEnabled && Object.keys(lunMiningCustomTextures).length > 0) {
							setTimeout(spkmodApplyMiningResourcePack, 250);
						}
					} else if (!active) {
						lastMiningActive = false;
					}
				}
			} catch (_) {}
		}, 1000);
	}
})();

function buildResourcePackModal() {
	if (lunHudElements.resourcePackModal) return lunHudElements.resourcePackModal;

	const hiddenXmlInput = buildElement("input", {
		type: "file",
		accept: ".xml",
		style: "display: none;",
		onchange: e => {
			const file = e.target.files && e.target.files[0];
			if (file) {
				const reader = new FileReader();
				reader.onload = () => {
					try {
						const packs = spkmodParseResourcePacksXml(reader.result);
						if (packs.length > 0) {
							const p = packs[0];
							lunMiningCustomTextures = p.textures || {};
							updateResourcePackStatus(false);
							spkmodRenderResourcePackBlockList();
							if (resourcePackModalElements.presetSelect) {
								let opt = resourcePackModalElements.presetSelect.querySelector(`option[value="${p.id}"]`);
								if (!opt) {
									opt = document.createElement("option");
									opt.value = p.id;
									opt.dataset.packName = p.name;
									opt.dataset.author = p.author || "";
									opt.innerText = p.author && !p.name.includes(p.author) ? `${p.name} (${p.author})` : p.name;
									resourcePackModalElements.presetSelect.appendChild(opt);
								} else {
									opt.dataset.packName = p.name;
									opt.dataset.author = p.author || "";
								}
								resourcePackModalElements.presetSelect.value = p.id;
							}
							alert(tCustom("resPackImportSuccess", `Resource pack '${p.name}' imported successfully (${Object.keys(lunMiningCustomTextures).length} textures)!`, p.name, Object.keys(lunMiningCustomTextures).length));
						} else {
							alert(tCustom("resPackErrNotPng", "No valid pack found in XML!"));
						}
					} catch (err) {
						alert("Import error: " + err.message);
					}
				};
				reader.readAsText(file);
			}
			hiddenXmlInput.value = "";
		}
	});
	document.body.appendChild(hiddenXmlInput);

	const modal = buildElement("div", {
		id: "spkmod-resource-pack-modal",
		className: "hidden",
		style: "z-index: 2147483645 !important;"
	}, [
		resourcePackModalElements.headerRow = buildElement("div", {
			style: "display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #333; padding-bottom: 6px; user-select: none; cursor: move;"
		}, [
			buildElement("div", { style: "display: flex; align-items: center; gap: 8px;" }, [
				resourcePackModalElements.headerTitle = buildElement("span", {
					style: "font-weight: bold; font-size: 14px;",
					innerText: "⛏️ " + tCustom("resourcePackTitle", "Mining Resource Packs")
				}),
				resourcePackModalElements.statusBadge = buildElement("span", {
					style: "font-size: 10px; padding: 1px 6px; border-radius: 10px; border: 1px solid #22c55e; color: #4ade80;",
					innerText: "● " + tCustom("customCssSaved", "Saved")
				})
			]),
			buildElement("div", { style: "display: flex; align-items: center; gap: 10px;" }, [
				resourcePackModalElements.enableLabel = buildElement("label", {
					style: "display: flex; align-items: center; gap: 4px; font-size: 12px; cursor: pointer;"
				}, [
					resourcePackModalElements.enableToggle = buildElement("input", {
						type: "checkbox",
						checked: lunResourcePackEnabled,
						onchange: e => {
							lunResourcePackEnabled = e.target.checked;
							updateResourcePackStatus(false);
						}
					}),
					document.createTextNode("Active")
				]),
				buildElement("button", {
					className: "spkmod-panel-btn",
					style: "padding: 1px 6px; font-weight: bold;",
					innerText: "✕",
					title: "Close",
					onclick: () => toggleResourcePackModal(false)
				})
			])
		]),

		// Control Bar (Presets & Actions)
		buildElement("div", {
			style: "display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; background: rgba(25, 25, 25, 0.7); padding: 6px; border-radius: 6px; border: 1px solid #333;"
		}, [
			buildElement("div", { style: "display: flex; align-items: center; gap: 6px; flex-wrap: wrap;" }, [
				resourcePackModalElements.presetLabel = buildElement("span", {
					style: "font-size: 11px; color: #bbb;",
					innerText: tCustom("resPackPreset", "Preset:")
				}),
				resourcePackModalElements.presetSelect = buildElement("select", {
					className: "spkmod-panel-combo",
					style: "font-size: 11px; padding: 2px 4px; max-width: 160px;",
					onchange: e => {
						const pid = e.target.value;
						lunMiningSelectedPreset = pid;
						if (pid === "default") {
							lunMiningCustomTextures = {};
							updateResourcePackStatus(false);
							spkmodRenderResourcePackBlockList();
						} else {
							const pack = lunMiningLoadedPresets.find(p => p.id === pid);
							if (pack && pack.textures) {
								lunMiningCustomTextures = Object.assign({}, pack.textures);
								updateResourcePackStatus(false);
								spkmodRenderResourcePackBlockList();
							}
						}
					}
				}, [
					buildElement("option", { value: "custom", innerText: tCustom("resPackPresetCustom", "Custom / Current") }),
					buildElement("option", { value: "default", innerText: tCustom("resPackPresetVanilla", "Default Vanilla") }),
					buildElement("option", { value: "classic-8bit", innerText: tCustom("resPackPresetRetro", "Classic Retro 8-Bit") }),
					buildElement("option", { value: "neon-cyberpunk", innerText: tCustom("resPackPresetCyberpunk", "Neon Cyberpunk") }),
					buildElement("option", { value: "pastel-fantasy", innerText: tCustom("resPackPresetPastel", "Pastel Fantasy") })
				]),
				resourcePackModalElements.saveBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					style: "padding: 3px 8px; font-size: 11px; font-weight: bold; background: #1e3a1e; border-color: #22c55e; color: #4ade80;",
					innerText: "💾 " + tCustom("resPackApplySave", "Apply & Save"),
					onclick: () => {
						saveResourcePackData();
						spkmodApplyMiningResourcePack();
					}
				}),
				resourcePackModalElements.restoreBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					style: "padding: 3px 8px; font-size: 11px;",
					innerText: "↺ " + tCustom("resPackRestoreDefault", "Restore Defaults"),
					onclick: () => {
						if (confirm(tCustom("resPackConfirmRestore", "Restore all mining textures back to default vanilla?"))) {
							lunMiningCustomTextures = {};
							saveResourcePackData();
							spkmodApplyMiningResourcePack();
							spkmodRenderResourcePackBlockList();
						}
					}
				})
			]),
			buildElement("div", { style: "display: flex; align-items: center; gap: 4px;" }, [
				resourcePackModalElements.exportPackBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					style: "padding: 3px 6px; font-size: 11px;",
					innerText: "📤 " + tCustom("resPackExportPack", "Export Pack (.xml)"),
					onclick: () => spkmodExportFullPackXml().catch(err => alert(err.message))
				}),
				resourcePackModalElements.importPackBtn = buildElement("button", {
					className: "spkmod-panel-btn",
					style: "padding: 3px 6px; font-size: 11px;",
					innerText: "📥 " + tCustom("resPackImportPack", "Import Pack (.xml)"),
					onclick: () => hiddenXmlInput.click()
				})
			])
		]),

		buildElement("div", { style: "display: flex; gap: 6px;" }, [
			resourcePackModalElements.packNameInput = buildElement("input", {
				type: "text", className: "spkmod-panel-combo", style: "flex: 1; min-width: 0;",
				placeholder: tCustom("resPackPromptName", "Enter resource pack name:")
			}),
			resourcePackModalElements.authorInput = buildElement("input", {
				type: "text", className: "spkmod-panel-combo", style: "flex: 1; min-width: 0;",
				placeholder: tCustom("resPackPromptAuthor", "Enter author name:")
			})
		]),

		// Search & Category Filters
		buildElement("div", {
			style: "display: flex; align-items: center; gap: 6px;"
		}, [
			resourcePackModalElements.searchInput = buildElement("input", {
				type: "text",
				className: "spkmod-panel-combo",
				placeholder: tCustom("resPackSearchPlaceholder", "Filter blocks..."),
				style: "flex: 1; padding: 3px 6px; font-size: 11px;",
				oninput: () => spkmodRenderResourcePackBlockList()
			}),
			resourcePackModalElements.catSelect = buildElement("select", {
				className: "spkmod-panel-combo",
				style: "font-size: 11px; padding: 3px 6px;",
				onchange: () => spkmodRenderResourcePackBlockList()
			}, [
				buildElement("option", { value: "all", innerText: tCustom("resPackAllCategories", "All Categories") }),
				buildElement("option", { value: "terrain", innerText: tCustom("resPackCatTerrain", "Terrain") }),
				buildElement("option", { value: "ores", innerText: tCustom("resPackCatOres", "Ores") }),
				buildElement("option", { value: "building", innerText: tCustom("resPackCatBuilding", "Building") }),
				buildElement("option", { value: "rail_tech", innerText: tCustom("resPackCatTech", "Rail & Tech") }),
				buildElement("option", { value: "props", innerText: tCustom("resPackCatProps", "Props") })
			])
		]),

		// Main Block Cards List
		resourcePackModalElements.blocksContainer = buildElement("div", {
			id: "spkmod-respack-container",
			style: "flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; padding-right: 4px; border: 1px solid #333; border-radius: 6px; background: rgba(16, 16, 16, 0.9);"
		}),

		// Footer Row
		buildElement("div", {
			style: "display: flex; align-items: center; justify-content: space-between; font-size: 10px; color: #888; border-top: 1px solid #333; padding-top: 4px;"
		}, [
			resourcePackModalElements.tipLabel = buildElement("span", {
				innerText: tCustom("resPackTip", "Tip: Imported textures must be exactly 16x16 pixels with 32bpp RGBA.")
			}),
			resourcePackModalElements.resizeHandle = buildElement("div", {
				style: "width: 14px; height: 14px; cursor: nwse-resize; display: flex; align-items: flex-end; justify-content: flex-end; user-select: none;",
				title: "Resize"
			}, [
				buildElement("span", {
					innerHTML: '<svg viewBox="0 0 10 10" width="10" height="10" style="opacity: 0.65; display: block; pointer-events: none;"><path d="M9 1 L1 9 M9 5 L5 9 M9 9 L9 9" stroke="#e8b84b" stroke-width="1.2" stroke-linecap="round"/></svg>'
				})
			])
		])
	]);

	lunHudElements.resourcePackModal = modal;
	document.body.appendChild(modal);

	modal.addEventListener("wheel", e => { e.stopPropagation(); }, { passive: true });
	modal.addEventListener("touchmove", e => { e.stopPropagation(); }, { passive: true });
	modal.addEventListener("mouseenter", () => {
		if (document.pointerLockElement) {
			try { document.exitPointerLock(); } catch (_) {}
		}
	});
	modal.addEventListener("mousedown", e => {
		e.stopPropagation();
		if (document.pointerLockElement) {
			try { document.exitPointerLock(); } catch (_) {}
		}
	}, true);

	setTimeout(() => {
		if (typeof makeDraggable === "function" && lunHudElements.resourcePackModal && resourcePackModalElements.headerRow) {
			makeDraggable(lunHudElements.resourcePackModal, [resourcePackModalElements.headerRow]);
		}
		if (typeof makeResizable === "function" && lunHudElements.resourcePackModal && resourcePackModalElements.resizeHandle) {
			makeResizable(lunHudElements.resourcePackModal, resourcePackModalElements.resizeHandle, {
				minWidth: 460,
				minHeight: 360,
				storageKey: "spkmod-size-spkmod-respack-modal"
			});
		}
		if (lunHudElements.resourcePackModal && !(window.localStorage && localStorage.getItem("spkmod-size-spkmod-respack-modal"))) {
			lunHudElements.resourcePackModal.style.width = "660px";
			lunHudElements.resourcePackModal.style.height = "540px";
		}
		if (lunHudElements.resourcePackModal && !(window.localStorage && (localStorage.getItem("spkmod-pos-x-spkmod-respack-modal") || localStorage.getItem("spkmod-pos-spkmod-respack-modal")))) {
			if (typeof positionModalNicely === "function") {
				positionModalNicely(lunHudElements.resourcePackModal);
			}
		}
	}, 500);

	// Load remote XML presets in background
	spkmodFetchResourcePacksXml().then(packs => {
		lunMiningLoadedPresets = packs;
		if (resourcePackModalElements.presetSelect && packs.length > 0) {
			resourcePackModalElements.presetSelect.innerHTML = "";
			const optCustom = document.createElement("option");
			optCustom.value = "custom";
			optCustom.innerText = tCustom("resPackPresetCustom", "Custom / Current");
			resourcePackModalElements.presetSelect.appendChild(optCustom);

			packs.forEach(p => {
				const opt = document.createElement("option");
				opt.value = p.id;
				opt.dataset.packName = p.name;
				opt.dataset.author = p.author || "";
				opt.innerText = p.author && p.author !== "SpeakiMod" && p.author !== "SpeakiRPG" && !p.name.includes(p.author)
					? `${p.name} (${p.author})`
					: p.name;
				opt.title = p.desc || p.name;
				resourcePackModalElements.presetSelect.appendChild(opt);
			});
		}
	});

	return modal;
}

function spkmodRenderResourcePackBlockList() {
	if (!resourcePackModalElements.blocksContainer) return;
	const container = resourcePackModalElements.blocksContainer;
	container.innerHTML = "";

	const query = (resourcePackModalElements.searchInput?.value || "").trim().toLowerCase();
	const catFilter = resourcePackModalElements.catSelect?.value || "all";

	const baseImg = spkmodGetBaseMiningAtlasImage();

	SPKMOD_MINING_BLOCKS.forEach(block => {
		if (catFilter !== "all" && block.cat !== catFilter) return;
		const localizedName = tCustom(block.key, block.name);
		if (query && !String(block.id).includes(query) && !localizedName.toLowerCase().includes(query) && !block.name.toLowerCase().includes(query)) {
			return;
		}

		const row = buildElement("div", {
			style: "display: flex; align-items: center; justify-content: space-between; padding: 4px 8px; border-bottom: 1px solid #222; gap: 8px; background: rgba(22, 22, 22, 0.7); border-radius: 4px;"
		}, [
			// Col 1: Info (ID, Name, Category)
			buildElement("div", { style: "display: flex; align-items: center; gap: 8px; min-width: 160px; flex: 1;" }, [
				buildElement("span", {
					style: "font-size: 10px; font-weight: bold; background: #333; color: #e8b84b; padding: 2px 5px; border-radius: 3px; min-width: 24px; text-align: center;",
					innerText: "#" + block.id
				}),
				buildElement("div", { style: "display: flex; flex-direction: column;" }, [
					buildElement("span", {
						style: "font-size: 12px; font-weight: bold; color: #EEE;",
						innerText: localizedName
					}),
					buildElement("span", {
						style: "font-size: 9px; color: #777;",
						innerText: block.cat.toUpperCase()
					})
				])
			]),

			// Col 2: Default Preview Canvas
			buildElement("div", { style: "display: flex; align-items: center; gap: 4px;" }, [
				buildElement("span", { style: "font-size: 9px; color: #666;", innerText: "Def:" }),
				(() => {
					const cv = document.createElement("canvas");
					cv.width = 16;
					cv.height = 16;
					cv.style.cssText = "width: 32px; height: 32px; image-rendering: pixelated; border: 1px solid #444; border-radius: 4px; background: #111;";
					cv.title = "Default game texture";
					const drawBase = () => {
						const ctx = cv.getContext("2d");
						if (ctx) {
							const col = block.id % 8;
							const row = Math.floor(block.id / 8);
							ctx.clearRect(0, 0, 16, 16);
							ctx.drawImage(baseImg, col * 16, row * 16, 16, 16, 0, 0, 16, 16);
						}
					};
					if (baseImg.complete && baseImg.naturalWidth > 0) drawBase();
					else baseImg.addEventListener("load", drawBase);
					return cv;
				})()
			]),

			// Col 3: Custom Replacement Preview Canvas
			buildElement("div", { style: "display: flex; align-items: center; gap: 4px;" }, [
				buildElement("span", { style: "font-size: 9px; color: #e8b84b;", innerText: "Custom:" }),
				(() => {
					const cv = document.createElement("canvas");
					cv.width = 16;
					cv.height = 16;
					cv.style.cssText = "width: 32px; height: 32px; image-rendering: pixelated; border: 1px solid #555; border-radius: 4px; background: #181818;";
					const customData = lunMiningCustomTextures[block.id];
					if (customData) {
						cv.style.borderColor = "#22c55e";
						cv.title = "Custom active texture";
						const img = new Image();
						img.onload = () => {
							const ctx = cv.getContext("2d");
							if (ctx) {
								ctx.clearRect(0, 0, 16, 16);
								ctx.drawImage(img, 0, 0, 16, 16);
							}
						};
						img.src = customData;
					} else {
						cv.title = "No custom texture (using default)";
						const ctx = cv.getContext("2d");
						if (ctx) {
							ctx.fillStyle = "#222";
							ctx.fillRect(0, 0, 16, 16);
							ctx.strokeStyle = "#444";
							ctx.beginPath();
							ctx.moveTo(0, 0); ctx.lineTo(16, 16);
							ctx.stroke();
						}
					}
					return cv;
				})()
			]),

			// Col 4: Per-Block Actions (Export, Import, Clear)
			buildElement("div", { style: "display: flex; align-items: center; gap: 4px;" }, [
				buildElement("button", {
					className: "spkmod-panel-btn",
					style: "padding: 2px 6px; font-size: 10px;",
					innerText: "📤 " + tCustom("resPackExportPng", "Export"),
					title: "Export 16x16 PNG for " + localizedName,
					onclick: () => spkmodExportBlockPng(block.id, block.name)
				}),
				(() => {
					const fileInput = document.createElement("input");
					fileInput.type = "file";
					fileInput.accept = "image/png";
					fileInput.style.display = "none";
					fileInput.onchange = async e => {
						const file = e.target.files && e.target.files[0];
						if (!file) return;
						try {
							const dataUrl = await spkmodValidateAndRead16x16Png(file);
							lunMiningCustomTextures[block.id] = dataUrl;
							updateResourcePackStatus(false);
							spkmodRenderResourcePackBlockList();
						} catch (err) {
							alert(err.message);
						}
						fileInput.value = "";
					};
					const importBtn = buildElement("button", {
						className: "spkmod-panel-btn",
						style: "padding: 2px 6px; font-size: 10px; background: #1a3020; border-color: #22c55e;",
						innerText: "📥 " + tCustom("resPackImportPng", "Import"),
						title: "Import 16x16 32bpp PNG for " + localizedName,
						onclick: () => fileInput.click()
					});
					const wrap = document.createElement("span");
					wrap.appendChild(fileInput);
					wrap.appendChild(importBtn);
					return wrap;
				})(),
				buildElement("button", {
					className: "spkmod-panel-btn",
					style: "padding: 2px 5px; font-size: 10px; color: #e57373;",
					innerText: "✕",
					title: "Clear custom texture for this block",
					onclick: () => {
						if (lunMiningCustomTextures[block.id]) {
							delete lunMiningCustomTextures[block.id];
							updateResourcePackStatus(false);
							spkmodRenderResourcePackBlockList();
						}
					}
				})
			])
		]);

		container.appendChild(row);
	});
}

function toggleResourcePackModal(explicitState) {
	if (!lunHudElements.resourcePackModal) {
		buildResourcePackModal();
	}
	const isHidden = lunHudElements.resourcePackModal.classList.contains("hidden");
	const shouldShow = explicitState !== undefined ? explicitState : isHidden;
	if (shouldShow) {
		if (document.pointerLockElement) {
			try { document.exitPointerLock(); } catch (_) {}
		}
		if (resourcePackModalElements.enableToggle) {
			resourcePackModalElements.enableToggle.checked = lunResourcePackEnabled;
		}
		spkmodRenderResourcePackBlockList();
		if (typeof positionModalNicely === "function") {
			positionModalNicely(lunHudElements.resourcePackModal);
		}
		lunHudElements.resourcePackModal.classList.remove("hidden");
	} else {
		lunHudElements.resourcePackModal.classList.add("hidden");
	}
}

function updateResourcePackI18n() {
	if (lunPanelElements.resourcePackSettingsBtn) {
		lunPanelElements.resourcePackSettingsBtn.innerText = "⛏️ " + tCustom("resourcePackBtn", "Resource Packs");
		lunPanelElements.resourcePackSettingsBtn.title = tCustom("resourcePackBtnTooltip", "Customize mining game voxel block textures");
	}
	if (lunPanelElements.resourcePackSectionBtn) {
		lunPanelElements.resourcePackSectionBtn.innerText = "⛏️ " + tCustom("resourcePackTitle", "Mining Resource Packs");
		lunPanelElements.resourcePackSectionBtn.title = tCustom("resourcePackBtnTooltip", "Customize mining game voxel block textures");
	}
	if (resourcePackModalElements.headerTitle) {
		resourcePackModalElements.headerTitle.innerText = "⛏️ " + tCustom("resourcePackTitle", "Mining Resource Packs");
	}
	if (resourcePackModalElements.presetLabel) {
		resourcePackModalElements.presetLabel.innerText = tCustom("resPackPreset", "Preset:");
	}
	if (resourcePackModalElements.saveBtn) {
		resourcePackModalElements.saveBtn.innerText = "💾 " + tCustom("resPackApplySave", "Apply & Save");
	}
	if (resourcePackModalElements.restoreBtn) {
		resourcePackModalElements.restoreBtn.innerText = "↺ " + tCustom("resPackRestoreDefault", "Restore Defaults");
	}
	if (resourcePackModalElements.exportPackBtn) {
		resourcePackModalElements.exportPackBtn.innerText = "📤 " + tCustom("resPackExportPack", "Export Pack (.xml)");
	}
	if (resourcePackModalElements.importPackBtn) {
		resourcePackModalElements.importPackBtn.innerText = "📥 " + tCustom("resPackImportPack", "Import Pack (.xml)");
	}
	if (resourcePackModalElements.tipLabel) {
		resourcePackModalElements.tipLabel.innerText = tCustom("resPackTip", "Tip: Imported textures must be exactly 16x16 pixels with 32bpp RGBA.");
	}
	if (resourcePackModalElements.statusBadge) {
		updateResourcePackStatus(!lunMiningHasUnsavedChanges);
	}
	if (lunHudElements.resourcePackModal && !lunHudElements.resourcePackModal.classList.contains("hidden")) {
		spkmodRenderResourcePackBlockList();
	}
}

if (typeof spkmodI18nRenderers !== "undefined") {
	spkmodI18nRenderers.push(updateResourcePackI18n);
}

loadResourcePackData();
buildResourcePackModal();
if (lunResourcePackEnabled && Object.keys(lunMiningCustomTextures).length > 0) {
	setTimeout(spkmodApplyMiningResourcePack, 500);
}
