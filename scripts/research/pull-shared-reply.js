// Pulls the text of a shared chat reply (chatgpt.com/s/...) with headless Chromium and writes it
// to a file: one "### <role>" section per message, or the whole page text if none are found.
// Usage: NODE_PATH=<checkout>/scripts/e2e/node_modules node pull-shared-reply.js <url> <out.md>
// The reply is a reviewer's advice: verify each claim at its source before acting on it.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' });
  await p.goto(process.argv[2], { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForSelector('[data-message-author-role]', { timeout: 30000 }).catch(() => {});
  const t = await p.evaluate(() => [...document.querySelectorAll('[data-message-author-role]')]
    .map(e => '### ' + e.dataset.messageAuthorRole + '\n' + e.innerText).join('\n\n') || document.body.innerText);
  require('fs').writeFileSync(process.argv[3], t); console.log('chars', t.length); await b.close();
})();
