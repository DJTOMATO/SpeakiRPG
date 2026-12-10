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
