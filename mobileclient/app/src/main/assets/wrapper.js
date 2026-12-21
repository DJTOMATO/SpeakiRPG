/* Native wrapper bootstrap. The game's hooks remain in the shared injects.js. */
(() => {
    'use strict';
    if (window !== window.top || location.origin !== 'https://speakirpg.overture.io.kr') return;
    if (window.speakiMobile?.client === 'speaki-mobile') return;

    // The boolean true marker belongs to the retired client. An object retains
    // shared mobile detection while identifying this separately installed app.
    window.speakiMobile = Object.freeze({ client: 'speaki-mobile', protocol: 1 });
    const native = window.SpeakiFiles;
    if (!native) return;
    const maximum = 16 * 1024 * 1024;

    function exportLink(anchor) {
        if (!anchor.hasAttribute('download') || !/^(blob:|data:)/i.test(anchor.href)) return false;
        // Start reading synchronously: callers may revoke the URL after click().
        const response = fetch(anchor.href);
        const filename = anchor.download;
        response.then(result => result.blob()).then(blob => {
            if (blob.size > maximum) throw new Error('Export exceeds the file size limit');
            const reader = new FileReader();
            reader.onload = () => native.postMessage(JSON.stringify({
                action: 'save', name: filename, data: reader.result
            }));
            reader.onerror = () => native.postMessage(JSON.stringify({ action: 'failed' }));
            reader.readAsDataURL(blob);
        }).catch(() => native.postMessage(JSON.stringify({ action: 'failed' })));
        return true;
    }

    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
        if (!exportLink(this)) return click.call(this);
    };
    document.addEventListener('click', event => {
        const anchor = event.target?.closest?.('a[download]');
        if (anchor && exportLink(anchor)) event.preventDefault();
    }, true);
})();
