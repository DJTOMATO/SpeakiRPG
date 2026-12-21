const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = readFileSync(path.join(__dirname, '../app/src/main/assets/wrapper.js'), 'utf8');

function page({ origin = 'https://speakirpg.overture.io.kr', frame = false, bytes = 100 } = {}) {
    const messages = [];
    const events = new Map();
    const requested = [];
    class Anchor {
        constructor(href, download) { this.href = href; this.download = download; this.clicks = 0; }
        hasAttribute(name) { return name === 'download' && this.download !== undefined; }
        click() { this.clicks++; }
    }
    class Reader {
        readAsDataURL() {
            this.result = 'data:application/json;base64,e30=';
            this.onload();
        }
    }
    const window = { SpeakiFiles: { postMessage: text => messages.push(JSON.parse(text)) } };
    window.top = frame ? {} : window;
    const context = vm.createContext({ window, location: { origin }, HTMLAnchorElement: Anchor,
        document: { addEventListener: (name, fn) => events.set(name, fn) }, FileReader: Reader,
        fetch: href => { requested.push(href); return Promise.resolve({ blob: async () => ({ size: bytes }) }); }
    });
    vm.runInContext(source, context);
    return { window, Anchor, messages, events, requested, context };
}

test('only the game main frame receives a mobile marker and download adapter', () => {
    for (const options of [{ origin: 'https://example.com' }, { frame: true }]) {
        const p = page(options);
        assert.equal(p.window.speakiMobile, undefined);
        assert.equal(p.events.size, 0);
    }
    const p = page();
    assert.equal(p.window.speakiMobile.client, 'speaki-mobile');
    assert.notEqual(p.window.speakiMobile, true);
    assert.ok(Object.isFrozen(p.window.speakiMobile));
    const click = p.Anchor.prototype.click;
    vm.runInContext(source, p.context);
    assert.equal(p.Anchor.prototype.click, click, 'loading twice must not wrap click twice');
});

test('detached blob exports start reading before their caller can revoke the URL', async () => {
    const p = page();
    const link = new p.Anchor('blob:https://speakirpg.overture.io.kr/export', 'settings.json');
    link.click();
    assert.deepEqual(p.requested, [link.href]);
    assert.equal(link.clicks, 0);
    await new Promise(setImmediate);
    assert.deepEqual(p.messages, [{ action: 'save', name: 'settings.json', data: 'data:application/json;base64,e30=' }]);
});

test('normal links and links without download keep browser behavior', () => {
    const p = page();
    for (const link of [new p.Anchor('https://example.com/file', 'file'), new p.Anchor('blob:test')]) {
        link.click();
        assert.equal(link.clicks, 1);
    }
    assert.deepEqual(p.requested, []);
});

test('a real click on a data export is handed to the Android document picker', async () => {
    const p = page();
    const link = new p.Anchor('data:application/json;base64,e30=', 'settings.json');
    let prevented = false;
    p.events.get('click')({ target: { closest: () => link }, preventDefault() { prevented = true; } });
    assert.ok(prevented);
    await new Promise(setImmediate);
    assert.equal(p.messages[0].action, 'save');
});

test('oversized exports report an error instead of crossing the native bridge', async () => {
    const p = page({ bytes: 16 * 1024 * 1024 + 1 });
    new p.Anchor('blob:test', 'too-large.bin').click();
    await new Promise(setImmediate);
    assert.deepEqual(p.messages, [{ action: 'failed' }]);
});

test('all supported game languages provide every native wrapper message', () => {
    const translations = JSON.parse(readFileSync(path.join(__dirname, '../../translations.json'), 'utf8'));
    const keys = Object.keys(translations.en).filter(key => key.startsWith('mobileWrapper'));
    assert.ok(keys.length > 0);
    for (const [language, messages] of Object.entries(translations)) {
        for (const key of keys) assert.ok(messages[key]?.trim(), `${language}: ${key}`);
    }
});
