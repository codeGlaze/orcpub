// Needs: production bundle.
// Is the site footer laid out for every width? Up to 600px the Help, Support and Legal rows stack,
// labels lined up beside their links. Wider, the groups are columns side by side, spread edge to
// edge like the legal band under them, each label above its links, which run across and wrap only
// when a column runs out of room. No width scrolls the page sideways.
//
// Production's links are wider than the test server's: run with APP_HELP_URL set for the Help link,
// and the suite adds DMV's Cookie Policy link the way DMV's branding renders it (splash.cljc).
// SHOT_DIR=<dir> saves footer-<width>.png. Each width prints its link-line count per group.
const { chromium } = require('playwright');
const { findChrome } = require('./lib/find-chrome');
const { suppressOverlays } = require('./lib/orcbrew-import');

const BASE = process.env.E2E_BASE || process.env.ORCPUB_E2E_URL || 'http://localhost:8890';
const results = [];
// Records and prints one named check; detail is shown after the name.
const check = (name, ok, detail = '') => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -- ' + detail : ''}`);
};

// Adds DMV's third Legal link, as its branding renders it, when the page has no Cookie Policy link.
const addCookiePolicy = page => page.evaluate(() => {
  const legal = [...document.querySelectorAll('.site-footer-group')]
    .find(g => (g.querySelector('.site-footer-label') || {}).textContent === 'Legal');
  if (legal && ![...legal.querySelectorAll('a')].some(a => a.textContent === 'Cookie Policy')) {
    const a = document.createElement('a');
    a.className = 'orange'; a.href = '/cookie-policy'; a.target = '_blank'; a.textContent = 'Cookie Policy';
    legal.appendChild(a);
  }
});

// Measures the footer's groups, labels, links and band, and the page's sideways overflow.
const measure = page => page.evaluate(() => {
  const box = el => { const r = el.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width }; };
  const groups = [...document.querySelectorAll('.site-footer-group')];
  // lines of links: tops within 4px count as one line
  const lines = g => [...g.querySelectorAll('a')].map(a => a.getBoundingClientRect().top).sort((x, y) => x - y)
    .reduce((acc, t) => (acc.length && t - acc[acc.length - 1] <= 4 ? acc : [...acc, t]), []).length;
  // links whose own text runs to a second line (their top stays in line, so lines() cannot see them)
  // (text nodes only: an icon's box sits at its own height and is not a second line)
  const wrapped = g => [...g.querySelectorAll('a')].filter(a => {
    const tops = new Set(), w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.textContent.trim()) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      [...rg.getClientRects()].filter(x => x.width > 0).forEach(x => tops.add(Math.round(x.top)));
    }
    return tops.size > 1;
  }).map(a => a.textContent.trim());
  return {
    labels: groups.map(g => (g.querySelector('.site-footer-label') || {}).textContent),
    links: groups.map(g => [...g.querySelectorAll('a')].map(a => a.textContent.trim())),
    groups: groups.map(box),
    labelW: groups.map(g => box(g.querySelector('.site-footer-label')).w),
    linkLines: groups.map(lines),
    wrappedLinks: groups.map(wrapped).flat(),
    // each label beside its first link: same line, link to the right of the label
    beside: groups.map(g => {
      const l = box(g.querySelector('.site-footer-label')), a = box(g.querySelector('a'));
      return Math.abs((l.t + l.b) / 2 - (a.t + a.b) / 2) <= 6 && a.l >= l.r;
    }),
    // each label above its links, sharing their left edge
    above: groups.map(g => {
      const l = box(g.querySelector('.site-footer-label')), a = box(g.querySelector('a'));
      return a.t >= l.b - 1 && Math.abs(a.l - l.l) <= 2;
    }),
    band: box(document.querySelector('.site-footer .legal-footer')),
    overflow: document.documentElement.scrollWidth - window.innerWidth,
  };
});

(async () => {
  const browser = await chromium.launch({ executablePath: findChrome() });
  for (const w of [320, 412, 760, 920, 1060, 1280, 1920]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    await suppressOverlays(ctx);
    const page = await ctx.newPage();
    await page.goto(BASE + '/dnd/5e/my-content', { waitUntil: 'load', timeout: 300000 });
    await page.waitForSelector('.site-footer-group', { timeout: 120000 });
    await addCookiePolicy(page);
    await page.waitForTimeout(500);
    const m = await measure(page);
    console.log(`  ${w}px: link lines per group ${m.linkLines.join(',')}; group widths ${m.groups.map(g => Math.round(g.w)).join(',')}`);
    if (process.env.SHOT_DIR) await page.locator('.site-footer').first().screenshot({ path: `${process.env.SHOT_DIR}/footer-${w}.png` });
    check(`${w}px: no sideways scroll`, m.overflow <= 0, `${m.overflow}px over`);
    if (w === 412) {
      // The Support row shows only when a Patreon or developer tip link is set (support-pills).
      const support = await page.evaluate(() => {
        const s = (window.__BRANDING__ || {})['social-links'] || {};
        return Boolean(s.patreon || s['dev-tip']);
      });
      const want = support ? 'Help,Support,Legal' : 'Help,Legal';
      check(`the rows are labelled ${want.replace(/,/g, ', ')}`, m.labels.join() === want, m.labels.join());
      // Help shows only when APP_HELP_URL is set (branding help-url), as Support does above.
      const help = await page.evaluate(() => Boolean(((window.__BRANDING__ || {})['help-url'] || '').trim()));
      check(`production's links are all there (${help ? 'Help and ' : ''}Cookie Policy)`,
            m.links.flat().includes('Cookie Policy') && m.links.flat().includes('Help') === help, JSON.stringify(m.links));
    }
    if (w <= 600) {
      const stacked = m.groups.every((g, i) => i === 0 || g.t >= m.groups[i - 1].b - 1);
      check(`${w}px: the rows stack`, stacked, JSON.stringify(m.groups.map(g => Math.round(g.t))));
      check(`${w}px: each label sits beside its links`, m.beside.every(Boolean), m.beside.join());
      check(`${w}px: the labels share one width`, new Set(m.labelW.map(Math.round)).size === 1, m.labelW.join());
    } else {
      check(`${w}px: the groups are columns side by side`,
            m.groups.every(g => Math.abs(g.t - m.groups[0].t) <= 3), JSON.stringify(m.groups.map(g => Math.round(g.t))));
      check(`${w}px: each label sits above its links`, m.above.every(Boolean), m.above.join());
      const first = m.groups[0], last = m.groups[m.groups.length - 1];
      check(`${w}px: the columns span the band, edge to edge`,
            first.r < last.l && Math.abs(first.l - m.band.l) <= 2 && Math.abs(last.r - m.band.r) <= 2,
            `groups ${Math.round(first.l)}..${Math.round(last.r)}, band ${Math.round(m.band.l)}..${Math.round(m.band.r)}`);
      if (w >= 1060) check(`${w}px: every column's links fit on one line`, m.linkLines.every(n => n === 1), m.linkLines.join());
      if (w >= 1060) check(`${w}px: no link wraps inside its own box`, m.wrappedLinks.length === 0, m.wrappedLinks.join(', '));
    }
    await ctx.close();
  }
  await browser.close();
  const failed = results.filter(r => !r.ok).length;
  console.log(`E2E RESULT: ${results.length - failed}/${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
