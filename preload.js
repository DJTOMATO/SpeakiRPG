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
const { contextBridge, ipcRenderer, webFrame } = require('electron');
const fs = require('fs');
const path = require('path');
const GAME_ORIGIN = 'https://speakirpg.overture.io.kr';

// Maintain your existing IPC bridge
contextBridge.exposeInMainWorld('electronAPI', {
    ...(location.origin === GAME_ORIGIN && {
        saveMiningPack: (filename, xml) => ipcRenderer.invoke('save-mining-pack', filename, xml)
    }),
    loadSite: (url) => ipcRenderer.send('load-site', url),
    setDiscordRpc: (enabled) => ipcRenderer.send('set-discord-rpc', enabled),
    onWindowMinimized: (callback) => {
        ipcRenderer.on('window-minimized', (event, isMin) => {
            if (typeof callback === 'function') callback(isMin);
        });
    }
});

// Expose client build version from package.json
try {
    const pkgPath = path.join(__dirname, 'package.json');
    if (fs.existsSync(pkgPath)) {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
        if (pkg && pkg.version) {
            webFrame.executeJavaScript(`window.__speakiBuildVersion = ${JSON.stringify(pkg.version)};`).catch(console.error);
        }
    }
} catch (error) {
    console.error('Failed to load build version:', error);
}

// Expose local erpin.html signature
try {
    const erpinPath = path.join(__dirname, 'erpin.html');
    if (fs.existsSync(erpinPath)) {
        const erpinCode = fs.readFileSync(erpinPath, 'utf8');
        webFrame.executeJavaScript(`window.__speakiErpin = ${JSON.stringify(erpinCode)};`).catch(console.error);
    }
} catch (error) {
    console.error('Failed to load erpin.html:', error);
}

// Run the page hooks at document start without giving them preload's Node context.
if (process.isMainFrame && location.origin === GAME_ORIGIN) try {
    const hooks = ipcRenderer.sendSync('speaki-page-hooks') ||
        fs.readFileSync(path.join(__dirname, 'assets', 'injects.js'), 'utf8');
    webFrame.executeJavaScript(hooks).catch(console.error);
} catch (error) {
    console.error('Failed to run the Speaki game page hooks:', error);
}
