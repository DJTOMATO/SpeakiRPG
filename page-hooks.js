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
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { Script } = require('node:vm');
const axios = require('axios');

const HOOKS_URL = 'https://raw.githubusercontent.com/DJTOMATO/SpeakiRPG/main/assets/injects.js';
const GAME_ORIGIN = 'https://speakirpg.overture.io.kr';

async function loadPageHooks() {
    try {
        const { data } = await axios.get(`${HOOKS_URL}?t=${Date.now()}`, {
            headers: { 'Cache-Control': 'no-cache' },
            responseType: 'text',
            maxRedirects: 0,
            maxContentLength: 256 * 1024,
            signal: AbortSignal.timeout(3500)
        });
        if (typeof data !== 'string' || !data.trim()) throw new Error('Empty page hooks');
        new Script(data, { filename: 'injects.js' });
        return data;
    } catch (error) {
        console.warn('Using bundled Speaki page hooks:', error.message);
        return readFile(path.join(__dirname, 'assets', 'injects.js'), 'utf8');
    }
}

module.exports = { GAME_ORIGIN, loadPageHooks };
