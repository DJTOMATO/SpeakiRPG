#
# SpeakiRPG Desktop / SpeakiMod+
# Copyright (C) 2026 DJTOMATO (and contributors, where applicable)
# Repository: https://github.com/DJTOMATO/SpeakiRPG
#
# Licensed under the GNU General Public License v3.0 (GPL-3.0).
# See the LICENSE file in the repository root for full terms.
#
# Attribution & Distribution Notice:
# - Retain this copyright and origin header and credit SpeakiRPG Desktop /
#   SpeakiMod+ (DJTOMATO) in copies or derivative works.
# - Under GPL-3.0, distributed modifications must remain licensed under
#   GPL-3.0 with corresponding source availability.
# - Provided "AS IS", without warranty of any kind, express or implied.
#
"""
SpeakiMod Unbundler & Synchronization Tool
===========================================
Splits `SpeakiMod.js` back into individual module files in `modules/`.
Useful when changes are made directly to `SpeakiMod.js` (e.g. from upstream
PRs, quick online edits, or external contributions) so they are kept in sync
with `modules/` and won't be overwritten on the next `python modules/bundle.py`.

Usage:
    python modules/unbundle.py [--dry-run] [--check] [path/to/SpeakiMod.js]
"""

import os
import sys
import difflib
import subprocess

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, ".."))
MODULES_DIR = os.path.join(REPO_ROOT, "modules") if os.path.isdir(os.path.join(REPO_ROOT, "modules")) else SCRIPT_DIR
DEFAULT_BUNDLE = os.path.join(REPO_ROOT, "SpeakiMod.js")

# Ordered module list and anchor signatures used to find starting boundaries
MODULE_SPECS = [
    {
        "name": "01_core.js",
        "anchors": [
            "// Suppress report-only CSP warnings in console for custom emoji assets",
            "if (window.speakiMod)",
            "const isElectronEnv = typeof window.electronAPI"
        ]
    },
    {
        "name": "02_map_data.js",
        "anchors": [
            "// Default fallback portals and raids (offline / boot fallback)",
            "const DEFAULT_PORTALS = {",
            "const DEFAULT_WORLD_ZONES = ["
        ]
    },
    {
        "name": "03_i18n_core.js",
        "anchors": [
            "function buildElement(tag, characteristics, inner, callback) {",
            "function hookSpritePrototypeOnce(sprite) {",
            "function findNametagSprite(container) {"
        ]
    },
    {
        "name": "04_audio_modals.js",
        "anchors": [
            "function findGameAudioListener() {",
            "function toggleGameMute() {",
            "function positionModalNicely(modal) {"
        ]
    },
    {
        "name": "04_minigame_rankings.js",
        "anchors": [
            "function spkmodNativeMinigameName(key) {",
            "async function spkmodCollectMinigameRankings() {"
        ]
    },
    {
        "name": "05_fonts_expressions.js",
        "anchors": [
            "const SPKMOD_VALID_FONT_PRESETS = new Set([",
            "var lunFontPreset =",
            "function sanitizeSpkmodCustomFont(raw) {"
        ]
    },
    {
        "name": "06_ui_styles.js",
        "anchors": [
            "function updateDynamicStyles() {",
            "function updateHudBgDropdown() {",
            'const spkmodBorderWidth = "1.5px";'
        ]
    },
    {
        "name": "06b_ui_hud.js",
        "anchors": [
            'document.body.appendChild(\n\tlunHudElements.hud = buildElement("div", {'
        ]
    },
    {
        "name": "06c_ui_settings.js",
        "anchors": [
            'document.body.appendChild(\n\tlunHudElements.settingsModal = buildElement("div", {'
        ]
    },
    {
        "name": "06d_ui_css_respack.js",
        "anchors": [
            "const SPKMOD_CSS_SNIPPETS = ["
        ]
    },
    {
        "name": "07_ui_emoji_avatar.js",
        "anchors": [
            "// --- EMOJI PICKER ---",
            "let lunEmojiPickerPanel = null;",
            "const LUN_EMOJIS = ["
        ]
    },
    {
        "name": "08_ui_floating_buttons.js",
        "anchors": [
            "// FLOATING ACTION BUTTONS (Right-Click to Summon / Clean / LocalStorage Saved)",
            "window.spkmodActiveFloatingButtons = new Map();",
            "function spkmodGetButtonId(btn) {"
        ]
    },
    {
        "name": "09_emotes_effects.js",
        "anchors": [
            "const lunJumpAnimMs = 500;",
            "const lunFaintAnimMs = 1200;",
            "function triggerHearts() {"
        ]
    },
    {
        "name": "10_cooking_prop_anims.js",
        "anchors": [
            "// ============================================================================\n// COOKING ANIMATIONS & PROPS (Chop, Stir, Plate, Serve, Carry)",
            "window.spkmodCookingState = {"
        ]
    },
    {
        "name": "11_modals_world_map.js",
        "anchors": [
            "const mapModalElements = {};",
            "// ---- World map viewport (pan / pinch-zoom) ----",
            "function openMapModal() {"
        ]
    },
    {
        "name": "12_modals_bbs.js",
        "anchors": [
            "// --- SPEAKI BBS (COMMUNITY BULLETIN BOARD) ---",
            "var bbsModalElements = {",
            "function escapeBbsHtml(text) {"
        ]
    },
    {
        "name": "13_modals_gamepad.js",
        "anchors": [
            "function openGamepadModal() {",
            "function refreshGamepadModalI18n() {",
            "function pollGamepadLoop() {"
        ]
    },
    {
        "name": "14_chat_i18n.js",
        "anchors": [
            "function updateBeyBladeButtonText() {",
            "function updateReverseBeyBladeButtonText() {",
            "var questsModalElements = window.questsModalElements = window.questsModalElements || {"
        ]
    },
    {
        "name": "15_quests.js",
        "anchors": [
            "function getQuestDisplayText(quest) {",
            "function getQuestTitle(quest) {",
            "// --- SpeakiMod Quest Checklist System ---"
        ]
    },
    {
        "name": "16_exp_tracker_gameloop.js",
        "anchors": [
            "// --- MOD PLAYERS TELEMETRY & HOURLY PING ---",
            "var lunModPlayersCounts = {",
            "window.spkmodSendTelemetryPing = function() {"
        ]
    },
    {
        "name": "17_chat_game_hooks.js",
        "anchors": [
            "function hookGameStateOnce() {",
            "function appendColoredChatLine(id, name, text, customColor) {",
            "// EMOJI COOLDOWN SYSTEM"
        ]
    },
    {
        "name": "18_account_recovery.js",
        "anchors": [
            'const SPKMOD_ACCOUNTS_KEY = "spkmod-saved-accounts";',
            'const SPKMOD_DISMISS_KEY = "spkmod-dismiss-ql-prompt";',
            "function getSavedAccounts() {"
        ]
    },
    {
        "name": "19_cinema_core.js",
        "anchors": [
            "// ============================================================================\n// IN-GAME 3D MOVIE THEATER & CINEMA PLAYER (CSS3DRENDERER + YOUTUBE)",
            "var SPKMOD_CINEMA_DEFAULT_CONFIG = window.SPKMOD_CINEMA_DEFAULT_CONFIG",
            "var spkmodCinemaConfig = window.spkmodCinemaConfig"
        ]
    },
    {
        "name": "19b_cinema_ui_fx.js",
        "anchors": [
            "// ============================================================================\n// CINEMA MODE FLOATING PILL & VOLUME DOCK (NEAR THEATER TRIGGER)"
        ]
    },
    {
        "name": "20_shaders.js",
        "anchors": [
            "// ============================================================================\n// 3D WebGL Shaders Engine (Post-Processing, Shadows & Atmosphere)",
            "const SPKMOD_SHADER_PRESETS = {"
        ]
    },
    {
        "name": "20_speakov_cosmetics.js",
        "anchors": ["const SPKMOD_SPEAKOV_CHARACTERS = ["]
    },
    {
        "name": "21_pets_catalog.js",
        "anchors": [
            "// ============================================================================\n// IN-GAME 3D PET COMPANION SYSTEM & PET MANAGER (100 LEVELS PROGRESSION)",
            "const SPKMOD_PET_STORAGE_KEYS = {"
        ]
    },
    {
        "name": "21b_pets_builders.js",
        "anchors": [
            "// ============================================================================\n// 5. 3D MODEL BUILDERS (GLB, ISOLATED NATIVE MONSTER, PROCEDURAL & FBX CHAR)"
        ]
    },
    {
        "name": "21c_pets_runtime.js",
        "anchors": [
            "// ============================================================================\n// 6. PET INSTANCE LIFECYCLE, SOUND, SPEECH BUBBLES & DANCE DETECTION"
        ]
    },
    {
        "name": "21d_pets_sync_ui.js",
        "anchors": [
            "// ============================================================================\n// 8. UNIFIED COMPACT HIDDEN CHAT SYNC (:m_p<N>_s<N>_f<N>_c<N>_v<MC>_t<N>_a<TIER>_h<N>:)",
            "// ============================================================================\n// 8. UNIFIED COMPACT HIDDEN CHAT SYNC (:m_p<N>_s<N>_f<N>_c<N>_v<MC>_t<N>_a<TIER>:)"
        ]
    },
    {
        "name": "22_skins_catalog.js",
        "anchors": [
            "// ============================================================================\n// IN-GAME 3D SKIN, COSTUME & BODY WIDTH SYSTEM (LEVELS 1-100 PROGRESSION)",
            "// ============================================================================\n// IN-GAME 3D SKIN, COSTUME & BODY WIDTH SYSTEM (LEVELS 10-100 PROGRESSION)",
            "const SPKMOD_SKIN_STORAGE_KEYS = {"
        ]
    },
    {
        "name": "22b_skins_builders.js",
        "anchors": [
            "// ============================================================================\n// 5. 3D COSTUME & ACCESSORY BUILDERS (REAL GLBs + TOON-SHADED COSTUME PARTS)"
        ]
    },
    {
        "name": "22c_skins_runtime.js",
        "anchors": [
            "// ============================================================================\n// 6. PER-PLAYER SKIN APPLICATION & CLEAN RESTORE (LOCAL + REMOTE)"
        ]
    },
    {
        "name": "23_mining_freecam.js",
        "anchors": [
            "// ============================================================================\n// MINING MINIGAME FREE-CAMERA MODE (F4) — ANTI-CLIPPING & FULL UI HIDE",
            "const SPKMOD_MINING_FREECAM_CONFIG = {"
        ]
    },
    {
        "name": "24_cart_skins.js",
        "anchors": [
            "// ============================================================================\n// IN-GAME 3D CART SKIN WARDROBE (NORMAL & HALLOWEEN PUMPKIN CARTS + SYNC)",
            "const SPKMOD_CART_SKIN_STORAGE_KEYS = {"
        ]
    },
    {
        "name": "25_auras.js",
        "anchors": [
            "// Aura wardrobe, using the same card, tab, drag and resize conventions as other cosmetics.",
            "function spkmodAuraUiNode(tag, options = {}, children = []) {"
        ]
    },
    {
        "name": "25_spark_fx.js",
        "anchors": [
            "// ============================================================================\n// IN-GAME 3D SPARK FX WALKING TRAILS SYSTEM (100 LEVELS PROGRESSION + SYNC)",
            "const SPKMOD_SPARK_STORAGE_KEYS = {"
        ]
    },
    {
        "name": "26_vehicles_catalog.js",
        "anchors": [
            "// ============================================================================\n// IN-GAME 3D VEHICLES WARDROBE & STEALTH BOX SYSTEM (LEVELS 10-100 + SYNC)",
            "const SPKMOD_VEHICLE_STORAGE_KEYS = {"
        ]
    },
    {
        "name": "26b_vehicles_builders.js",
        "anchors": [
            "// ============================================================================\n// 4. 3D ASSET LOADER & PROCEDURAL VEHICLE BUILDERS (INCLUDING MGS BOX)"
        ]
    },
    {
        "name": "26c_vehicles_runtime.js",
        "anchors": [
            "// ============================================================================\n// 5. LIVE VEHICLE RUNTIME (LOCAL + REMOTE SPAWN, STEALTH HIDE, ANIMATIONS)"
        ]
    },
    {
        "name": "27_cosmetic_unlocks.js",
        "anchors": ["const _spkmodCosmeticUnlockLevels = new Map();"]
    },
    {
        "name": "27_winter.js",
        "anchors": ["\nconst spkmodWinter = (function () {"]
    },
    {
        "name": "28_speakicraft_addons.js",
        "anchors": ["// ======================================================================================================================\n// chunkkeep.js "]
    },
    {
        "name": "29_snowman_gallery.js",
        "anchors": ["// Shared by the in-game gallery and the poll server's public homepage."]
    },
    {
        "name": "30_snowman_viewer.js",
        "anchors": ["function mountSpkSnowmanGallery(root,"]
    },
    {
        "name": "31_snowman_archive.js",
        "anchors": ["const spkSnowmanArchive = (() => {"]
    },
    {
        "name": "32_speakov_first_person.js",
        "anchors": ["const spkmodSpeakovFirstPerson = (() => {"]
    },
    {
        "name": "33_library.js",
        "anchors": ["const spkmodLibrary = (() => {"]
    },
    {
        "name": "34_raid_stats.js",
        "anchors": ["(function spkStatsWait() {"]
    },
    {
        "name": "35_train_timer.js",
        "anchors": ["\nconst spkDepartureLight = (() => {", "\nconst spkExpressTimer = (() => {"]
    },
    {
        "name": "36_music_jam.js",
        "anchors": ["const spkmodMusicJam = (() => {"]
    },
    {
        "name": "37_social_hub.js",
        "anchors": ["const spkmodSocialHub = (() => {"]
    },
    {
        "name": "38_photo_weather.js",
        "anchors": ["const spkmodPhotoWeather = (() => {"]
    },
    {
        "name": "39_profile_props_achievements.js",
        "anchors": ["const spkmodProfileHub = (() => {"]
    },
    {
        "name": "40_synced_social_fx.js",
        "anchors": ["const spkmodSyncedSocialFx = (function () {"]
    },
    {
        "name": "41_concert_stage.js",
        "anchors": ["const spkmodConcertStage = (() => {"]
    },
    {
        "name": "42_werebeast_village.js",
        "anchors": ["const spkmodWerebeastVillage = (() => {"]
    },
    {
        "name": "43_ghost_village.js",
        "anchors": ["const spkmodGhostVillage = (() => {"]
    },
    {
        "name": "44_easter_eggs.js",
        "anchors": ["const spkmodEasterEggs = (() => {"]
    }
]

MODULE_SOURCE_HEADER = """/*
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
"""


def find_anchor(text, anchor):
    """Finds anchor with line-ending awareness (CRLF vs LF)."""
    pos = text.find(anchor)
    if pos != -1:
        return pos
    if "\n" in anchor:
        anchor_crlf = anchor.replace("\r\n", "\n").replace("\n", "\r\n")
        pos = text.find(anchor_crlf)
        if pos != -1:
            return pos
        anchor_lf = anchor.replace("\r\n", "\n")
        return text.find(anchor_lf)
    return -1


def unbundle(bundle_path=DEFAULT_BUNDLE, dry_run=False, check_only=False):
    if not os.path.exists(bundle_path):
        print(f"[-] Error: Bundle file not found at {bundle_path}")
        return False

    print(f"Reading bundle from: {os.path.relpath(bundle_path, REPO_ROOT)}")
    with open(bundle_path, "r", encoding="utf-8") as f:
        bundle_text = f.read()

    # Determine line ending style of bundle
    nl = "\r\n" if "\r\n" in bundle_text else "\n"

    # Find starting index for each module
    starts = []
    for spec in MODULE_SPECS:
        name = spec["name"]
        if name == "01_core.js":
            starts.append((0, name))
            continue

        pos = -1
        matched_anchor = None
        for anchor in spec["anchors"]:
            pos = find_anchor(bundle_text, anchor)
            if pos != -1:
                matched_anchor = anchor
                break

        if pos == -1:
            print(f"[-] Error: Could not locate starting boundary for '{name}'.")
            print(f"    Searched anchors: {spec['anchors']}")
            return False

        starts.append((pos, name))

    # Verify monotonic increasing positions
    for i in range(len(starts) - 1):
        if starts[i][0] >= starts[i + 1][0]:
            print(f"[-] Error: Ordering conflict between {starts[i][1]} (pos {starts[i][0]}) and {starts[i+1][1]} (pos {starts[i+1][0]})")
            return False

    # Extract module chunks
    extracted = {}
    for i in range(len(starts)):
        name = starts[i][1]
        start_pos = starts[i][0]
        if i < len(starts) - 1:
            next_pos = starts[i + 1][0]
            chunk = bundle_text[start_pos:next_pos]
            # Strip trailing double newline separator added by bundle.py
            if chunk.endswith("\r\n\r\n"):
                chunk = chunk[:-4]
            elif chunk.endswith("\n\n"):
                chunk = chunk[:-2]
        else:
            chunk = bundle_text[start_pos:]
            # Strip trailing double/single newline at EOF if any
            if chunk.endswith("\r\n\r\n"):
                chunk = chunk[:-4]
            elif chunk.endswith("\n\n"):
                chunk = chunk[:-2]
            elif chunk.endswith("\r\n"):
                chunk = chunk[:-2]
            elif chunk.endswith("\n"):
                chunk = chunk[:-1]

        if name not in ("01_core.js", "28_speakicraft_addons.js"):
            chunk = MODULE_SOURCE_HEADER.replace("\n", nl) + chunk

        # Ensure consistent module ending newline
        if not chunk.endswith(nl):
            chunk += nl

        extracted[name] = chunk

    # Compare extracted modules with existing modules on disk
    print(f"\nComparing extracted modules with {os.path.relpath(MODULES_DIR, REPO_ROOT)}/:")
    modified_count = 0
    total_modules = len(extracted)

    for name, new_content in extracted.items():
        target_path = os.path.join(MODULES_DIR, name)
        old_content = ""
        exists = os.path.exists(target_path)
        if exists:
            with open(target_path, "r", encoding="utf-8") as f:
                old_content = f.read()

        old_stripped = old_content.rstrip("\r\n")
        new_stripped = new_content.rstrip("\r\n")

        if old_stripped == new_stripped:
            print(f"  [=] {name.ljust(26)} (unchanged)")
        else:
            diff_lines = list(difflib.unified_diff(
                old_stripped.splitlines(),
                new_stripped.splitlines(),
                fromfile=f"a/{name}",
                tofile=f"b/{name}",
                n=1
            ))
            added = sum(1 for line in diff_lines if line.startswith("+") and not line.startswith("+++"))
            removed = sum(1 for line in diff_lines if line.startswith("-") and not line.startswith("---"))
            print(f"  [*] {name.ljust(26)} (MODIFIED: +{added} -{removed} lines)")
            modified_count += 1

    if check_only:
        if modified_count == 0:
            print("\n[PASS] All modules are currently in sync with SpeakiMod.js.")
            return True
        else:
            print(f"\n[FAIL] {modified_count} module(s) differ from SpeakiMod.js.")
            return False

    if modified_count == 0:
        print("\nAll modules already match SpeakiMod.js. No writes needed.")
        return True

    if dry_run:
        print(f"\n[DRY RUN] {modified_count} module(s) would be updated. No files written.")
        return True

    # Write updated modules to disk
    print(f"\nWriting {modified_count} updated module(s) to {os.path.relpath(MODULES_DIR, REPO_ROOT)}/...")
    for name, new_content in extracted.items():
        target_path = os.path.join(MODULES_DIR, name)
        with open(target_path, "w", encoding="utf-8", newline="") as f:
            f.write(new_content)

    print("[+] Successfully synchronized all modules.")

    # Re-verify by bundling in memory to guarantee lossless consistency
    bundle_script = os.path.join(SCRIPT_DIR, "bundle.py")
    if not os.path.exists(bundle_script):
        bundle_script = os.path.join(MODULES_DIR, "bundle.py")

    if os.path.exists(bundle_script):
        print("\nRe-verifying consistency with modules/bundle.py...")
        res = subprocess.run([sys.executable, bundle_script], capture_output=True, text=True)
        if res.returncode == 0:
            print("[+] bundle.py completed successfully with PASS.")
        else:
            print("[-] Warning: bundle.py reported an issue:\n" + res.stderr)

    return True


if __name__ == "__main__":
    args = sys.argv[1:]
    dry_run = "--dry-run" in args
    check_only = "--check" in args
    file_args = [a for a in args if not a.startswith("--")]
    target_bundle = file_args[0] if file_args else DEFAULT_BUNDLE

    success = unbundle(target_bundle, dry_run=dry_run, check_only=check_only)
    sys.exit(0 if success else 1)
