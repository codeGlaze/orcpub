// Default-on overlay suppression, injected by the probe runner via NODE_OPTIONS.
//
// Suppression used to be opt-in: each probe called suppressOverlays itself, so any probe
// that did not know to was silently vulnerable to the next overlay someone shipped. That is
// how the What's New panel broke spell_help_laziness -- its backdrop swallowed clicks, and
// the ten probes that survived did so by luck, not because they had opted in.
//
// This patches playwright's chromium.launch so every context a probe creates carries the
// suppression init scripts, whether the probe asks or not.
//
// OPT OUT with PROBE_SUPPRESS=0 -- for a probe whose whole point is that an overlay fires.
// The runner sets it from `suppress: false` in its probe list.

if (process.env.PROBE_SUPPRESS !== '0') {
  // Suites load playwright two ways (scripts/e2e's copy by path, or a bare require), which can
  // be two different copies; patch every copy either way finds, or some suites miss the patch.
  const path = require('path');
  const copies = new Set();
  for (const id of [path.join(process.cwd(), 'scripts/e2e/node_modules/playwright'), 'playwright']) {
    try { copies.add(require(id)); } catch (e) { /* not installed this way */ }
  }
  for (const pw of copies) {
  if (pw && pw.chromium && typeof pw.chromium.launch === 'function') {
    const init = context => Promise.all([
      context.addInitScript(() => {
        try { localStorage.setItem('orcpub:no-cookie-banner', '1'); } catch (e) {}
      }),
      context.addInitScript(id => {
        try { localStorage.setItem('whats-new-seen', JSON.stringify(id)); } catch (e) {}
      }, process.env.PROBE_WHATS_NEW_RELEASE || 'long-rest-update-2026-r2'),
    ]);

    const wrap = browser => {
      const orig = browser.newContext.bind(browser);
      browser.newContext = async (...args) => {
        const ctx = await orig(...args);
        await init(ctx);
        return ctx;
      };
      // newPage() makes its own context internally, so patch it too.
      const origPage = browser.newPage.bind(browser);
      browser.newPage = async (...args) => {
        const page = await origPage(...args);
        await init(page.context());
        return page;
      };
      return browser;
    };

    const origLaunch = pw.chromium.launch.bind(pw.chromium);
    pw.chromium.launch = async (...args) => wrap(await origLaunch(...args));

    if (typeof pw.chromium.launchPersistentContext === 'function') {
      const origPersist = pw.chromium.launchPersistentContext.bind(pw.chromium);
      pw.chromium.launchPersistentContext = async (...args) => {
        const ctx = await origPersist(...args);
        await init(ctx);
        return ctx;
      };
    }
  }
  }
}
