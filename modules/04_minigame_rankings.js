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
function spkmodNativeMinigameName(key) {
    const titleKey = `ui.minigame.${key}.title`;
    try {
        const name = window.i18n?.(titleKey);
        return typeof name === "string" && name !== titleKey ? name : "";
    } catch {
        return "";
    }
}

async function spkmodMinigameArchiveRequest(endpoint, params, body, lease) {
    const query = params ? `?${params}` : "";
    const options = { cache: "no-store", credentials: "omit" };
    if (body !== undefined) {
        options.method = "POST";
        if (body !== null) {
            options.headers = { "Content-Type": "application/json", Authorization: `MinigameLease ${lease}` };
            options.body = JSON.stringify(body);
        }
    }
    const response = await window.spkmodSafeFetch(`${SPKMOD_SERVER_URL}/api/minigames/${endpoint}${query}`, options);
    if (response.status === 429 && body !== undefined) {
        const retry = Number(response.headers.get("Retry-After"));
        return { retryAfterMs: retry > 0 ? retry * 1000 : 60_000 };
    }
    if (!response.ok) throw new Error(`Minigame archive ${endpoint} returned HTTP ${response.status}`);
    return response.json();
}

let spkmodMinigameNextCollection = Date.now() + Math.random() * 15_000;
let spkmodMinigameCollecting = false;

async function spkmodCollectMinigameRankings() {
    if (spkmodMinigameCollecting || Date.now() < spkmodMinigameNextCollection) return;
    const token = getAuthToken();
    const nativeKeys = spkmodMinigameDialogs().map(dialog => dialog.def?.gameKey)
        .filter(key => typeof key === "string" && /^[a-z0-9_-]{1,48}$/.test(key));
    if (!token || !nativeKeys.length) return;
    const isCurrentSession = spkmodMinigameSessionGuard(token);

    spkmodMinigameCollecting = true;
    let wait = 60_000;
    try {
        const claim = await spkmodMinigameArchiveRequest("collection", null, null);
        if (!claim.lease) {
            wait = claim.retryAfterMs;
            return;
        }
        const archivedKeys = new Set(claim.activeGames);
        const keys = [...new Set([...nativeKeys, ...archivedKeys])].slice(0, 32);
        async function collectGame(key) {
            let status;
            try { status = await spkmodFetchMinigameApi(key, "status", getAuthToken()); }
            catch (err) {
                if (err.status === 404 && archivedKeys.has(key)) return { key, isActive: false };
                throw err;
            }
            if (typeof status?.isActive !== "boolean") return null;
            const snapshot = { key, isActive: status.isActive };
            if (!status.isActive) return snapshot;
            if (!isCurrentSession()) return null;
            const ranking = await spkmodFetchMinigameApi(key, "ranking", getAuthToken());
            if (!Array.isArray(ranking?.top)) return null;
            return {
                ...snapshot,
                name: status.gameName || ranking.gameName || spkmodNativeMinigameName(key),
                startDate: status.activeStartDate,
                endDate: status.activeEndDate,
                top: ranking.top.slice(0, 100).map(row => ({ nickname: row?.nickname, bestScore: row?.bestScore, rank: row?.rank }))
            };
        }
        // Give the native API one request to renew an expired session before starting the rest of the batch.
        if (!isCurrentSession()) return;
        const [first] = await Promise.allSettled([collectGame(keys[0])]);
        if (first.reason?.status === 401) {
            console.warn("[SpeakiMod] Ranking collection paused because the game session was rejected (HTTP 401).");
            return;
        }
        if (!isCurrentSession()) return;
        const remaining = await Promise.allSettled(keys.slice(1).map(collectGame));
        if (!isCurrentSession()) return;
        const games = [first, ...remaining].filter(item => item.status === "fulfilled" && item.value).map(item => item.value);
        const locale = window.getGameSettings?.()?.locale || spkmodLang;
        const saved = await spkmodMinigameArchiveRequest("snapshot", null, { locale, games }, claim.lease);
        wait = saved.retryAfterMs;
    } catch (err) {
        console.warn("[SpeakiMod] Ranking collection failed:", err.message);
    } finally {
        const delay = Number.isFinite(wait) ? Math.max(1000, wait) : 60_000;
        spkmodMinigameNextCollection = Date.now() + delay + Math.random() * Math.min(delay / 5, 15_000);
        spkmodMinigameCollecting = false;
    }
}

function buildSpkmodMinigameRankings() {
    const strings = {
        records: "Ranking history", game: "Minigame", period: "Period", all: "All time", weeks: "Weeks (KST)",
        events: "Events", active: "{0} (active)", loading: "Loading rankings…", empty: "No scores recorded for this period.",
        failed: "Could not load ranking history.", retry: "Retry", rank: "Rank", player: "Player", score: "Score",
        time: "Time", date: "Date (KST)"
    };
    const label = (key, ...args) => {
        const fallback = args.reduce((value, arg, index) => value.replaceAll(`{${index}}`, arg), strings[key]);
        return tCustom(`minigameRanking_${key}`, fallback, ...args);
    };
    const button = buildElement("button", { type: "button", className: "spkmod-panel-btn", onclick: toggle });
    const game = buildElement("select", { onchange: () => { period.value = "all"; period.disabled = true; load(); } });
    const period = buildElement("select", { onchange: load });
    const filters = buildElement("div", { className: "spkmod-minigame-ranking-filters hidden" }, [game, period]);
    const status = buildElement("div");
    status.setAttribute("role", "status");
    const retry = buildElement("button", { type: "button", className: "spkmod-panel-btn hidden", onclick: load });
    const results = buildElement("div", { className: "spkmod-minigame-ranking-results" });
    const panel = buildElement("div", { id: "spkmod-minigame-rankings" }, [filters, status, retry, results]);
    let browser;
    button.setAttribute("aria-controls", "spkmod-minigame-ranking-window");
    button.setAttribute("aria-expanded", "false");
    let response;
    let state = "";
    let requestId = 0;

    function toggle() {
        if (!browser) {
            browser = createSpkmodBrowseWindow("spkmod-minigame-ranking-window", toggle);
            browser.body.append(panel);
        }
        const opening = browser.panel.hidden;
        browser.panel.hidden = !opening;
        button.setAttribute("aria-expanded", String(opening));
        if (opening) { bringToFront(browser.panel); load(); }
        else requestId++;
    }

    function render() {
        button.textContent = label("records");
        if (browser) {
            browser.title.textContent = label("records");
            browser.close.setAttribute("aria-label", tCustom("snowman_close", "Close"));
        }
        game.setAttribute("aria-label", label("game"));
        period.setAttribute("aria-label", label("period"));
        retry.textContent = label("retry");
        retry.classList.toggle("hidden", state !== "failed");
        status.textContent = state ? label(state) : "";
        if (!response || state === "loading" || state === "failed") return;

        game.replaceChildren(...response.games.map(({ key, names }) => buildElement("option", {
            value: key, textContent: names[spkmodLang] || spkmodNativeMinigameName(key) || names.en || Object.values(names)[0] || key
        })));
        game.value = response.game || "";
        filters.classList.toggle("hidden", !response.games.length);
        const selected = period.value || "all";
        period.replaceChildren(buildElement("option", { value: "all", textContent: label("all") }));
        for (const [key, options] of Object.entries({
            weeks: response.weeks.map(week => ["week", week, week]),
            events: response.events.map(event => {
                const dates = event.start === event.end ? event.start : `${event.start} – ${event.end}`;
                return ["event", event.id, event.active ? label("active", dates) : dates];
            })
        })) {
            if (!options.length) continue;
            period.appendChild(buildElement("optgroup", { label: label(key) }, options.map(([type, value, title]) =>
                buildElement("option", { value: `${type}:${value}`, textContent: title }))));
        }
        period.value = selected;
        if (!period.value) period.value = "all";
        period.disabled = false;
        results.replaceChildren();
        if (!response.rankings.length) return;

        const headers = ["rank", "player", response.timed ? "time" : "score", "date"];
        const head = buildElement("thead", {}, [buildElement("tr", {}, headers.map(key =>
            buildElement("th", { scope: "col", textContent: label(key) })))]);
        const rows = response.rankings.map(row => {
            let score = row.score.toLocaleString(spkmodLang);
            if (response.timed) {
                // The official leaderboard encodes a race time as 3,600,000 minus elapsed milliseconds.
                const hundredths = Math.max(0, Math.round((3_600_000 - row.score) / 10));
                score = row.score > 0 ? `${Math.floor(hundredths / 6000)}:${String(Math.floor(hundredths / 100) % 60).padStart(2, "0")}.${String(hundredths % 100).padStart(2, "0")}` : "--:--.--";
            }
            return buildElement("tr", {}, [row.rank, row.nickname, score, row.day].map(value =>
                buildElement("td", { textContent: value })));
        });
        results.appendChild(buildElement("table", {}, [head, buildElement("tbody", {}, rows)]));
    }

    async function load() {
        const id = ++requestId;
        const params = new URLSearchParams();
        if (game.value) params.set("game", game.value);
        if (period.value && period.value !== "all") {
            const [type, value] = period.value.split(":");
            params.set(type, value);
        }
        results.replaceChildren();
        state = "loading";
        render();
        try {
            const data = await spkmodMinigameArchiveRequest("rankings", params);
            if (id !== requestId) return;
            response = data;
            state = data.rankings.length ? "" : "empty";
        } catch {
            if (id !== requestId) return;
            state = "failed";
        }
        render();
    }

    spkmodI18nRenderers.push(render);
    eventModalElements.refreshRankings = () => {
        if (browser && !browser.panel.hidden) load();
    };
    render();
    return buildElement("div", { className: "spkmod-minigame-ranking-section" }, [button]);
}
