// Needs: dev bundle
// PDF Options layout: the option groups sit in fixed columns, left to right (the sheet; spells,
// cards and appearance; spellbook and file name), four columns from 1500px when there is a
// spellbook, two under 1160px, one on a phone; the footer says why Create PDF is off; Other PDFs
// sits in the footer, or at the end of the options on a phone; the sheet has its gradient; and a
// fork's watermark (integrations/pdf-sheet-mark) draws behind the options without blocking them, darker
// on light; and a fork's fold-away card (pdf-options-slot as a map) opens once, then stays as left,
// its previews showing a focus ring when reached by keyboard.
//
// Run:  ./scripts/e2e/run.sh test/browser/pdf_options_layout_e2e.js   (~90 s; builds a caster)
// Exit code 0 = all checks passed.
const path = require('path');
const { chromium } = require('playwright');
const { findChrome } = require('./lib/find-chrome');
const { BASE, quietOverlays } = require('./lib/toolbox');
const X = require(path.join(__dirname, '../../scripts/e2e/export-character-pdf.js'));

const results = [];
const check = (name, ok, detail = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  [' + detail + ']' : ''}`); };
const C = ':orcpub.dnd.e5.character/';
const ev = (page, s) => page.evaluate(s => re_frame.core.dispatch_sync(cljs.reader.read_string(s)), s);

/** Opens PDF Options for the builder's character and waits for its groups. */
async function openPanel(page) {
  await page.evaluate(() => re_frame.core.dispatch_sync(cljs.core.PersistentVector.fromArray([
    cljs.reader.read_string(':orcpub.dnd.e5.character/show-options'),
    cljs.core.PersistentVector.fromArray([orcpub.dnd.e5.views.pdf_options.live_print_options, null, true], true)], true)));
  await page.waitForSelector('.pdf-options-grid .option-group-title', { timeout: 20000 });
  await page.waitForTimeout(300);
}
/** Loads the builder page and waits for re-frame. */
async function loadBuilder(page) {
  await page.goto(`${BASE}/pages/dnd/5e/character-builder`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => { try { return !!re_frame.core.dispatch_sync; } catch (e) { return false; } }, null, { timeout: 60000 });
}
/** Each group's title mapped to its box: left, top, right and width, rounded. */
const groups = page => page.evaluate(() => {
  const r = {};
  document.querySelectorAll('.pdf-options-grid .option-group-title').forEach(t => {
    const b = t.parentElement.getBoundingClientRect();
    r[t.textContent.trim()] = { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), w: Math.round(b.width) };
  });
  return r;
});
/** The number of distinct left edges among the groups: how many columns they fill. */
const columns = g => new Set(Object.values(g).map(b => b.l)).size;
/** True when the page has no sideways scroll. */
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
/** Whether the element matching `sel` is displayed (has a box). */
const shown = (page, sel) => page.evaluate(sel => { const e = document.querySelector(sel); return !!e && e.getClientRects().length > 0; }, sel);

/** The caster (Wizard 5 / Cleric 3 with spells) built through the real builder, as EDN. */
async function buildCaster(page) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await loadBuilder(page);
  const quiet = (ok, m) => { if (!ok) console.log('    setup: ' + m); };
  await X.settle(page);
  await X.raiseAbilities(page, quiet);
  await X.setClasses(page, [['Wizard', '5'], ['Cleric', '3']], quiet);
  await X.selectSpells(page, 3, quiet);
  return page.evaluate(() => cljs.core.pr_str(cljs.core.get(cljs.core.deref(re_frame.db.app_db), cljs.reader.read_string(':character'))));
}
/** Makes the fork's pdf-options-slot return a three-item fold-away card (images are small SVGs). */
const forkCard = page => page.evaluate(() => {
  const img = 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 10 14%27%3E%3Crect width=%2710%27 height=%2714%27 fill=%27%23888%27/%3E%3C/svg%3E';
  const items = ['One', 'Two', 'Three'].map(l => `{:label "${l}" :image "${img}"}`).join(' ');
  orcpub.fork.integrations.pdf_options_slot = () => cljs.reader.read_string(`{:id "e2e" :icon "fas fa-dragon" :title "3 more sheet styles" :sub "A line" :items [${items}] :action {:label "Join" :icon "fab fa-patreon" :href "https://example.invalid/"}}`);
});
/** The fold-away card's state: open, aria-expanded, items shown, action shown, and where its toggle and action sit. */
const card = page => page.evaluate(() => {
  const c = document.querySelector('.disclosure-card'); if (!c) return null;
  const t = c.querySelector('.disclosure-toggle').getBoundingClientRect(), a = c.querySelector('.disclosure-action');
  const ar = a && a.getBoundingClientRect();
  return { open: !c.classList.contains('closed'), aria: c.querySelector('.disclosure-toggle').getAttribute('aria-expanded'),
    items: c.querySelectorAll('.disclosure-item').length, action: !!ar && ar.width > 0, height: Math.round(c.getBoundingClientRect().height),
    sameRow: !!ar && ar.top < t.bottom && ar.bottom > t.top, below: !!ar && ar.top >= t.bottom - 1, pop: !!c.querySelector('.disclosure-pop') };
});
/** Closes PDF Options and opens it again: a later showing of the card. */
const reopen = async page => { await ev(page, `[${C}hide-options]`); await openPanel(page); };
const setChar = (page, edn) => page.evaluate(edn => re_frame.core.dispatch_sync(cljs.core.PersistentVector.fromArray([cljs.reader.read_string(':set-character'), cljs.reader.read_string(edn)], true)), edn);
const fighter = page => page.evaluate(() => {
  const rd = cljs.reader.read_string, s = 'orcpub.entity.strict', c = 'orcpub.dnd.e5.character';
  const strict = `{:${s}/selections [
    {:${s}/key :ability-scores :${s}/option {:${s}/key :standard-scores :${s}/map-value {:${c}/str 16 :${c}/dex 14 :${c}/con 13 :${c}/int 10 :${c}/wis 12 :${c}/cha 8}}}
    {:${s}/key :class :${s}/options [{:${s}/key :fighter :${s}/selections [{:${s}/key :levels :${s}/options [{:${s}/key :level-1} {:${s}/key :level-2}]}]}]}]}`;
  re_frame.core.dispatch_sync(cljs.core.PersistentVector.fromArray([rd(':set-character'), orcpub.dnd.e5.character.from_strict(rd(strict))], true));
});

(async () => {
  const browser = await chromium.launch({ executablePath: findChrome() });
  const errors = [];
  let k;
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await quietOverlays(ctx);
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    const caster = await buildCaster(page);
    await loadBuilder(page); await setChar(page, caster);
    // spell cards and spellbook on, so every group shows
    await ev(page, `[${C}toggle-spell-cards-print]`); await ev(page, `[${C}toggle-spellbook-print]`);
    await openPanel(page);

    // 1280: three columns, left to right
    let g = await groups(page);
    check('1280: groups fill three columns', columns(g) === 3, JSON.stringify(Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.l]))));
    check('1280: Character Sheet, then Spells, then Spellbook, left to right', g['Character Sheet'] && g.Spells && g.Spellbook && g['Character Sheet'].l < g.Spells.l && g.Spells.l < g.Spellbook.l);
    check('1280: Cards sit under Spells, File name under Spellbook', g.Cards && g.Cards.l === g.Spells.l && g.Cards.t > g.Spells.t && g['File name'].l === g.Spellbook.l && g['File name'].t > g.Spellbook.t);
    check('1280: the sheet column is the widest', g['Character Sheet'].w > g.Spells.w);

    // the sheet style and the footer's reason line
    const first = await page.evaluate(() => document.querySelector('.pdf-options-grid select').options[0].textContent);
    check('the sheet style dropdown starts at "Choose a sheet style"', first === 'Choose a sheet style', first);
    const foot = () => page.evaluate(() => ({ status: (document.querySelector('.pdf-sheet-foot .pdf-status') || {}).textContent || '',
      disabled: [...document.querySelectorAll('.pdf-sheet-foot button')].pop().disabled }));
    let f = await foot();
    check('no style chosen: the footer says why Create PDF is off', f.disabled && f.status === 'Choose a sheet style to create your PDF.', JSON.stringify(f));
    await ev(page, `[${C}set-print-character-sheet-style? 1]`); await page.waitForTimeout(200);
    f = await foot();
    check('a style chosen: the reason is gone and Create PDF is on', !f.disabled && f.status === '', JSON.stringify(f));
    check('desktop: Other PDFs is in the footer, not the options', await shown(page, '.pdf-sheet-foot .pdf-other') && !(await shown(page, '.pdf-sheet-body .pdf-other')));

    // the gradient, both themes
    const bg = () => page.evaluate(() => getComputedStyle(document.querySelector('.pdf-sheet')).backgroundImage);
    check('dark: the sheet has its gradient', /linear-gradient/.test(await bg()), await bg());
    await ev(page, '[:toggle-theme]'); await page.waitForTimeout(300);
    const light = await page.evaluate(() => document.querySelector('.app').classList.contains('light-theme'));
    check('light: the sheet has its gradient', light && /linear-gradient\(rgb\(255, 255, 255\)/.test(await bg()), await bg());
    await ev(page, '[:toggle-theme]'); await page.waitForTimeout(300);

    // 1857: four columns with a spellbook
    await page.setViewportSize({ width: 1857, height: 958 }); await page.waitForTimeout(300);
    g = await groups(page);
    check('1857: four columns, File name beside Spellbook', columns(g) === 4 && g['File name'].l > g.Spellbook.l && g['File name'].t === g.Spellbook.t, JSON.stringify(g['File name']));
    // 1024: two columns, Spellbook and File name side by side under them
    await page.setViewportSize({ width: 1024, height: 800 }); await page.waitForTimeout(300);
    g = await groups(page);
    check('1024: two columns, Spellbook and File name side by side below', columns(g) === 2 && g.Spellbook.t === g['File name'].t && g.Spellbook.l < g['File name'].l && g.Spellbook.t > g['Character Sheet'].t, JSON.stringify([g.Spellbook, g['File name']]));
    check('1024: no sideways scroll', await noOverflow(page));

    // a fork's watermark: behind the options, lower right, not in the way
    await ev(page, `[${C}hide-options]`);
    await page.evaluate(() => { orcpub.fork.integrations.pdf_sheet_mark = () => cljs.reader.read_string('[:img {:src "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 10 10%27%3E%3Ccircle cx=%275%27 cy=%275%27 r=%275%27/%3E%3C/svg%3E" :alt ""}]'); });
    await page.setViewportSize({ width: 1280, height: 900 });
    await openPanel(page);
    const mark = await page.evaluate(() => {
      const m = document.querySelector('.pdf-sheet > .pdf-sheet-mark'); if (!m) return null;
      const r = m.getBoundingClientRect(), s = document.querySelector('.pdf-sheet').getBoundingClientRect();
      const sel = document.querySelector('.pdf-sheet-foot button:last-child').getBoundingClientRect();
      const hit = document.elementFromPoint(sel.left + sel.width / 2, sel.top + sel.height / 2);
      return { hidden: m.getAttribute('aria-hidden'), lowerRight: r.right > s.right - 40 && r.bottom > s.bottom - 10 && r.left > s.right - 460 && r.top > s.bottom - 420 && r.width >= 400 && r.width <= 440,
        img: m.querySelector('img').getBoundingClientRect().width >= 400, clickThrough: hit && hit.tagName === 'BUTTON' };
    });
    check('a fork\'s watermark draws in the lower right, hidden from screen readers', mark && mark.hidden === 'true' && mark.lowerRight && mark.img, JSON.stringify(mark));
    check('and Create PDF is still the thing under it', mark && mark.clickThrough);
    await ev(page, '[:toggle-theme]'); await page.waitForTimeout(300);
    const lightMark = await page.evaluate(() => getComputedStyle(document.querySelector('.pdf-sheet-mark')).filter);
    check('light: the watermark is darkened so it stays as faint as on dark', lightMark === 'brightness(0.35)', lightMark);
    await ev(page, '[:toggle-theme]'); await page.waitForTimeout(300);
    await page.evaluate(() => { orcpub.fork.integrations.pdf_sheet_mark = () => null; });

    // a fork's fold-away card: open the first time, closed after, the reader's toggle remembered
    const publicSlot = await page.evaluate(() => { window.__slot = orcpub.fork.integrations.pdf_options_slot; return true; });
    await ev(page, `[${C}hide-options]`); await forkCard(page); await openPanel(page);
    k = await card(page);
    check('card, first showing: open, with its items and its action', k && k.open && k.aria === 'true' && k.items === 3 && k.action, JSON.stringify(k));
    await page.click('.disclosure-item:nth-child(2)'); await page.waitForTimeout(150);
    k = await card(page);
    const why = await page.evaluate(() => { const b = document.querySelector('.disclosure-item:nth-child(2)'), r = b.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { aria: b.getAttribute('aria-expanded'), cls: b.className, hit: h && (h.tagName + '.' + h.className), r: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] }; });
    check('card: tapping an item opens its preview', k.pop && why.aria === 'true', JSON.stringify(why));
    await page.click('.disclosure-item:nth-child(2)'); await page.waitForTimeout(150);
    check('card: tapping it again closes the preview', !(await card(page)).pop);
    await page.focus('.disclosure-toggle'); await page.keyboard.press('Tab');
    const ring = await page.evaluate(() => { const a = document.activeElement, s = getComputedStyle(a);
      return { el: a.tagName + '.' + a.className, style: s.outlineStyle, width: s.outlineWidth }; });
    check('card: a preview reached by Tab shows a focus ring', /^BUTTON\.disclosure-item/.test(ring.el) && ring.style === 'solid' && ring.width === '2px', JSON.stringify(ring));
    await page.click('.disclosure-toggle'); await page.waitForTimeout(150);
    k = await card(page);
    check('card closed: heading and action on one short row, items gone', !k.open && k.aria === 'false' && k.items === 0 && k.action && k.sameRow && k.height <= 70, JSON.stringify(k));
    await reopen(page); k = await card(page);
    check('card: closed again on the next showing', k && !k.open, JSON.stringify(k));
    await page.click('.disclosure-toggle'); await reopen(page); k = await card(page);
    check('card: opened by the reader, it stays open on the next showing', k && k.open, JSON.stringify(k));
    await page.evaluate(() => localStorage.removeItem('orcpub:card-open:e2e'));
    await reopen(page); k = await card(page);
    const firstOpen = k && k.open;
    await reopen(page); k = await card(page);
    check('card: never seen, open the first time and closed the next', firstOpen && k && !k.open, JSON.stringify(k));
    await page.evaluate(() => { orcpub.fork.integrations.pdf_options_slot = window.__slot; });
    await ev(page, `[${C}hide-options]`);
    await ev(page, `[${C}hide-options]`);

    // no spellbook (a fighter) at 1857: three columns, none left empty
    await page.setViewportSize({ width: 1857, height: 958 });
    await fighter(page); await openPanel(page);
    g = await groups(page);
    check('fighter 1857: three columns, File name last', columns(g) === 3 && !g.Spellbook && g['File name'].l > g.Cards.l, JSON.stringify(Object.keys(g)));
    check('no watermark unless a fork gives one', !(await shown(page, '.pdf-sheet-mark')));
    check('no card unless a fork gives one', publicSlot && !(await shown(page, '.disclosure-card')));
    await ev(page, `[${C}hide-options]`);
    await ctx.close();

    // phone: one column, Other PDFs ends the options
    const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await quietOverlays(pctx);
    const p = await pctx.newPage();
    p.on('pageerror', e => errors.push(e.message));
    await loadBuilder(p); await setChar(p, caster);
    await ev(p, `[${C}toggle-spellbook-print]`);
    await openPanel(p);
    g = await groups(p);
    check('390: one column', columns(g) === 1, JSON.stringify(Object.values(g).map(b => b.l)));
    check('390: no sideways scroll', await noOverflow(p));
    const other = await p.evaluate(() => { const o = document.querySelector('.pdf-sheet-body .pdf-other'); const fn = [...document.querySelectorAll('.option-group-title')].find(t => t.textContent.trim() === 'File name');
      return !!o && o.getClientRects().length > 0 && o.getBoundingClientRect().top > fn.parentElement.getBoundingClientRect().bottom - 1; });
    check('390: Other PDFs ends the options, not in the footer', other && !(await shown(p, '.pdf-sheet-foot .pdf-other')));
    await ev(p, `[${C}hide-options]`); await forkCard(p);
    await p.evaluate(() => localStorage.setItem('orcpub:card-open:e2e', '0'));
    await openPanel(p);
    k = await card(p);
    check('390: the closed card\'s action drops under its heading', k && !k.open && k.below && k.action, JSON.stringify(k));
    check('390: still no sideways scroll with the card', await noOverflow(p));
    await pctx.close();
  } catch (e) { check('the run finished', false, String(e && e.stack || e).slice(0, 300)); }
  check('no page errors', errors.length === 0, errors.slice(0, 2).join(' | '));
  await browser.close();
  const failed = results.filter(r => !r).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
})();
