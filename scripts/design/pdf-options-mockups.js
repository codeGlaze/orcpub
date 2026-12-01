// Needs: dev bundle
// Mockups of the redesigned PDF Options ("A"): the real panel, regrouped and restyled by injected CSS
// Mockups of the PDF Options redesign (design A): the real panel regrouped with injected CSS and DOM moves. Not a test. Run from a code worktree:
//   NODE_PATH=$PWD/scripts/e2e/node_modules SHOTS=<dir> E2E_PORT=8897 ./scripts/e2e/run.sh <this file>
const { chromium } = require('playwright');
const path = require('path');
const { findChrome } = require(path.join(process.cwd(), 'test/browser/lib/find-chrome'));
const { quietOverlays } = require(path.join(process.cwd(), 'test/browser/lib/toolbox'));
const BASE = process.env.E2E_BASE || 'http://localhost:8890';
const OUT = process.env.SHOTS;
const log = (...a) => console.log(...a);

const CSS = `
.pdf-sheet .pdf-options-grid{direction:ltr !important}
.pdf-options-grid{display:grid;grid-template-columns:minmax(0,1.35fr) repeat(2,minmax(0,1fr));max-width:1200px;margin:0 auto;gap:24px;align-items:start;direction:ltr;column-width:auto}
.pdf-options-grid>.mk-col{min-width:0}
.pdf-options-grid .builder-option-dropdown{max-width:100%;min-width:0;box-sizing:border-box}
.pdf-options-grid .mk-fl{font-size:14px;font-weight:600;line-height:20px}
.pdf-sheet-foot{justify-content:space-between;flex-wrap:wrap}
.mk-other{font-size:13px;display:flex;gap:6px;align-items:center}
.mk-actions{display:flex;gap:12px;align-items:center;margin-left:auto}
.mk-status{font-size:13px;opacity:.8}
@media (max-width:1159px){
 .pdf-options-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 .pdf-options-grid>.mk-final{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
 .mk-final>.mk-fn{grid-column:2}
}
@media (max-width:767px){
 .pdf-options-grid{grid-template-columns:minmax(0,1fr)}
 .pdf-options-grid>.mk-final{display:block}
 .mk-final>.mk-fn{grid-column:auto}
 .mk-other{width:100%;margin-bottom:6px}
 .mk-actions{width:100%;flex-wrap:wrap}
 .mk-actions .mk-status{flex:1 1 100%}
 .mk-actions button{flex:1 1 0;min-height:44px}
}
.mk-slot{border:2px solid #f0a100;border-radius:4px;padding:12px;margin-bottom:10px}
.mk-slot h4{margin:0 0 8px;font-size:15px;font-weight:700}
.mk-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.mk-chip{border:1px solid rgba(128,128,128,.5);border-radius:12px;padding:2px 10px;font-size:13px}
`;
const BG = {
  v1: `.pdf-sheet-body{background:radial-gradient(ellipse 1000px 600px at 10% 0%, rgba(240,161,0,0.045), rgba(240,161,0,0))}
       .app.light-theme .pdf-sheet-body{background:radial-gradient(ellipse 1000px 600px at 10% 0%, rgba(51,101,138,0.055), rgba(51,101,138,0))}`,
  v2: `.pdf-sheet-body{background:radial-gradient(ellipse 1000px 600px at 10% 0%, rgba(240,161,0,0.09), rgba(240,161,0,0)),radial-gradient(ellipse 900px 500px at 95% 100%, rgba(240,161,0,0.04), transparent)}
       .app.light-theme .pdf-sheet-body{background:radial-gradient(ellipse 1000px 600px at 10% 0%, rgba(51,101,138,0.10), rgba(51,101,138,0)),radial-gradient(ellipse 900px 500px at 95% 100%, rgba(51,101,138,0.05), transparent)}`,
};

// In-page helpers: apply the layout and undo it again (React owns the original nodes, so any
// dispatch that re-renders the panel happens only after restore).
const INSTALL = ({ CSS, BG }) => {
  window.mkRestore = () => {
    const s = window.mkSt; if (!s) return; window.mkSt = null;
    const grid = document.querySelector('.pdf-options-grid');
    s.order.forEach(n => grid.appendChild(n));
    grid.querySelectorAll('.mk-col').forEach(c => c.remove());
    const foot = document.querySelector('.pdf-sheet-foot');
    s.btns.forEach(b => foot.appendChild(b));
    foot.querySelectorAll('.mk-actions,.mk-other').forEach(n => n.remove());
    if (s.link && s.linkParent) s.linkParent.appendChild(s.link);
    if (s.opt0) s.opt0.textContent = s.opt0text;
    document.querySelectorAll('.mk-slot,#mk-css,#mk-bg').forEach(n => n.remove());
    document.querySelectorAll('.mk-fl').forEach(n => n.classList.remove('mk-fl'));
  };
  window.mkApply = (o) => {
    window.mkRestore();
    const grid = document.querySelector('.pdf-options-grid');
    const foot = document.querySelector('.pdf-sheet-foot');
    const st = window.mkSt = { order: [...grid.children], btns: [...foot.querySelectorAll('button')] };
    const css = document.createElement('style'); css.id = 'mk-css'; css.textContent = CSS; document.head.appendChild(css);
    const bg = document.createElement('style'); bg.id = 'mk-bg'; bg.textContent = BG[o.bg || 'v1']; document.head.appendChild(bg);
    const by = {};
    for (const g of grid.children) { const t = g.querySelector('.option-group-title'); if (t) by[t.textContent.trim().toLowerCase()] = g; }
    st.titles = Object.keys(by);
    const col = (cls, kids) => { const d = document.createElement('div'); d.className = 'mk-col ' + (cls || ''); kids.filter(Boolean).forEach(k => d.appendChild(k)); return d; };
    const c1 = col('', [by['character sheet']]);
    const c2 = col('', [by['spells'], by['cards'], by['appearance']]);
    const sb = col('mk-sb', [by['spellbook']]), fn = col('mk-fn', [by['file name']]);
    const c3 = document.createElement('div'); c3.className = 'mk-col mk-final';
    if (by['spellbook']) c3.appendChild(sb); c3.appendChild(fn);
    [c1, c2, c3].forEach(c => grid.appendChild(c));
    // field labels: the bold label above each dropdown / group of checkboxes
    grid.querySelectorAll('.f-w-b').forEach(n => { if (!n.closest('label') && !n.querySelector('input') && n.textContent.trim().length < 40) n.classList.add('mk-fl'); });
    grid.querySelectorAll('label, .builder-option-label').forEach(n => { if (n.querySelector('select') || n.nextElementSibling && n.nextElementSibling.querySelector && n.nextElementSibling.querySelector('select')) n.classList.add('mk-fl'); });
    const sel = by['character sheet'].querySelector('select');
    if (sel) { st.opt0 = sel.options[0]; st.opt0text = st.opt0.textContent; if (st.opt0text.trim() === 'Select') st.opt0.textContent = 'Choose a sheet style'; }
    // footer
    const a = [...document.querySelectorAll('.pdf-sheet-body a')].find(x => /Actions Reference/.test(x.textContent));
    const other = document.createElement('div'); other.className = 'mk-other';
    other.innerHTML = '<span>Other PDFs:</span>';
    if (a) { st.link = a; st.linkParent = a.parentNode; other.appendChild(a); }
    foot.insertBefore(other, foot.firstChild);
    const act = document.createElement('div'); act.className = 'mk-actions';
    const create = st.btns[st.btns.length - 1];
    if (create && create.disabled) { const s = document.createElement('span'); s.className = 'mk-status main-text-color'; s.textContent = 'Choose a sheet style to create your PDF.'; act.appendChild(s); }
    st.btns.forEach(b => act.appendChild(b)); foot.appendChild(act);
    if (st.linkParent) { const blk = st.linkParent; blk.style.display = 'none'; st.hid = blk; }
    if (o.slot && sel) {
      const box = document.createElement('div'); box.className = 'mk-slot';
      box.innerHTML = '<h4>3 more sheet styles come with a membership</h4><div class="mk-chips"><span class="mk-chip">Original variant</span><span class="mk-chip">Icewind Dale</span><span class="mk-chip">Cthulhu Mythos</span></div><button type="button" class="form-button">Come take a look</button>';
      const anchor = sel.closest('.m-b-10') || sel.parentNode; anchor.after(box);
    }
  };
  const origRestore = window.mkRestore;
  window.mkRestore = () => { const h = window.mkSt && window.mkSt.hid; origRestore(); if (h) h.style.display = ''; };
};

const ev = (page, s) => page.evaluate(s => re_frame.core.dispatch_sync(cljs.reader.read_string(s)), s);
const C = ':orcpub.dnd.e5.character/';
async function openPanel(page) {
  await page.evaluate(() => {
    const f = orcpub.dnd.e5.views.pdf_options.live_print_options;
    re_frame.core.dispatch_sync(cljs.core.PersistentVector.fromArray([cljs.reader.read_string(':orcpub.dnd.e5.character/show-options'),
      cljs.core.PersistentVector.fromArray([f, null, true], true)], true));
  });
  await page.waitForSelector('.pdf-options-grid', { timeout: 20000 });
  await page.waitForTimeout(600);
}
async function theme(page, want) {
  const cur = await page.evaluate(() => document.querySelector('.app').classList.contains('light-theme') ? 'light-theme' : 'dark-theme');
  if (cur !== want) { await ev(page, ':toggle-theme'); await page.waitForTimeout(400); }
}
const apply = (page, o = {}) => page.evaluate(o => window.mkApply(o), o);
const restore = page => page.evaluate(() => window.mkRestore && window.mkRestore());
const noOverflow = (page, tag) => page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]).then(([sw, iw]) => log(`  ${sw <= iw ? 'PASS' : 'FAIL'}  no horizontal overflow ${tag}: scrollWidth ${sw} <= ${iw}`));
const shot = async (page, name, tag) => { await noOverflow(page, name); await page.screenshot({ path: path.join(OUT, name) }); log('  shot', name); };
const rects = page => page.evaluate(() => { const r = {}; document.querySelectorAll('.pdf-options-grid .option-group-title').forEach(t => { const g = t.parentElement; const b = g.getBoundingClientRect(); r[t.textContent.trim()] = [Math.round(b.left), Math.round(b.width)]; }); return r; });

async function clickIf(loc) { if (await loc.isVisible().catch(() => false)) await loc.click({ timeout: 2500 }).catch(() => {}); }
const pick = (page, label) => page.getByText(label, { exact: true }).first().click();

async function buildCaster(page) {
  await page.goto(`${BASE}/pages/dnd/5e/character-builder`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  await clickIf(page.getByText('Got it!'));
  const X = require(path.join(process.cwd(), 'scripts/e2e/export-character-pdf.js'));
  const check = (ok, m) => log('    ' + (ok ? 'ok  ' : 'FAIL') + '  ' + m);
  await page.setViewportSize({ width: 1280, height: 900 });
  await X.settle(page);
  await X.raiseAbilities(page, check);
  await X.setClasses(page, [['Wizard', '5'], ['Cleric', '3']], check);
  await X.selectSpells(page, 3, check);
  const s = await page.evaluate(() => cljs.core.pr_str(cljs.core.get(cljs.core.deref(re_frame.db.app_db), cljs.reader.read_string(':character'))));
  await page.setViewportSize({ width: 1857, height: 958 });
  log('  caster character captured, chars:', s.length);
  return s;
}
const setChar = (page, edn) => page.evaluate(edn => re_frame.core.dispatch_sync(cljs.core.PersistentVector.fromArray([cljs.reader.read_string(':set-character'), cljs.reader.read_string(edn)], true)), edn);
async function loadBuilder(page) {
  await page.goto(`${BASE}/pages/dnd/5e/character-builder`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => { try { return !!re_frame.core.dispatch_sync; } catch (e) { return false; } }, null, { timeout: 60000 });
  await clickIf(page.getByText('Got it!'));
  await page.evaluate(INSTALL, { CSS, BG });
}
const fighter = page => page.evaluate(() => {
  const rd = cljs.reader.read_string, s = 'orcpub.entity.strict', c = 'orcpub.dnd.e5.character';
  const strict = `{:${s}/selections [
    {:${s}/key :ability-scores :${s}/option {:${s}/key :standard-scores :${s}/map-value {:${c}/str 16 :${c}/dex 14 :${c}/con 13 :${c}/int 10 :${c}/wis 12 :${c}/cha 8}}}
    {:${s}/key :class :${s}/options [{:${s}/key :fighter :${s}/selections [{:${s}/key :levels :${s}/options [{:${s}/key :level-1} {:${s}/key :level-2} {:${s}/key :level-3} {:${s}/key :level-4} {:${s}/key :level-5}]}]}]}]}`;
  re_frame.core.dispatch_sync(cljs.core.PersistentVector.fromArray([rd(':set-character'), orcpub.dnd.e5.character.from_strict(rd(strict))], true));
});
async function toggles(page, on) { // spell cards, spellbook, card-back logo on/off from their defaults (all off)
  const st = k => page.evaluate(k => cljs.core.truth_(cljs.core.deref(re_frame.core.subscribe(cljs.reader.read_string(k)))), `[${C}${k}]`);
  for (const [e, k] of [['toggle-spell-cards-print', 'print-spell-cards?'], ['toggle-spellbook-print', 'print-spellbook?'], ['toggle-print-card-back-logo', 'print-card-back-logo?']]) {
    if (k === 'print-spellbook?') { const sb = await page.evaluate(() => cljs.core.truth_(cljs.core.get(cljs.core.deref(re_frame.core.subscribe(cljs.reader.read_string('[:orcpub.dnd.e5.character/spellbook-options]'))), cljs.reader.read_string(':print-spellbook?')))); if (sb !== on) await ev(page, `[${C}${e}]`); continue; }
    if ((await st(k)) !== on) await ev(page, `[${C}${e}]`);
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: findChrome() });
  const mk = async (vp, dpr, mobile) => { const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dpr, isMobile: !!mobile, hasTouch: !!mobile }); await quietOverlays(ctx); return ctx; };
  try {
    // ---- desktop
    const dctx = await mk({ width: 1857, height: 958 }, 1);
    const page = await dctx.newPage();
    page.on('pageerror', e => log('  pageerror', String(e).slice(0, 200)));
    const casterEdn = await buildCaster(page);
    await loadBuilder(page); await setChar(page, casterEdn);
    await toggles(page, true);
    await openPanel(page);
    log('  titles:', await page.evaluate(() => [...document.querySelectorAll('.option-group-title')].map(t => t.textContent)));
    await theme(page, 'dark-theme');
    await shot(page, 'today-desktop-dark.png');
    await apply(page); log('  grouped titles', await page.evaluate(() => window.mkSt.titles));
    await shot(page, 'a-desktop-dark-caster.png');
    // measurements at 1857 and 1024
    for (const w of [1857, 1024]) {
      await page.setViewportSize({ width: w, height: w === 1857 ? 958 : 768 });
      const res = [];
      for (const magicOn of [false, true, false]) {
        await restore(page);
        if (magicOn) await ev(page, `[${C}toggle-magic-item-cards-print]`);
        else if (res.length) await ev(page, `[${C}toggle-magic-item-cards-print]`);
        await page.waitForTimeout(300);
        await apply(page); res.push(await rects(page));
      }
      log(`  rects @${w}:`, JSON.stringify(res[0]));
      const keep = r => JSON.stringify(Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'Appearance'))); const same = res.every(r => keep(r) === keep(res[0]));
      log(`  ${same ? 'PASS' : 'FAIL'}  group left/width unchanged by magic item cards on/off @${w}`); if (!same) log(JSON.stringify(res));
      await noOverflow(page, `${w} measure`);
      if (w === 1024) await shot(page, 'a-tablet-dark-caster.png');
    }
    await page.setViewportSize({ width: 1857, height: 958 });
    await theme(page, 'light-theme'); await apply(page); await shot(page, 'a-desktop-light-caster.png');
    for (const v of ['v1', 'v2']) { await apply(page, { bg: v }); await shot(page, `bg-${v}-desktop-light.png`); }
    await theme(page, 'dark-theme'); 
    for (const v of ['v1', 'v2']) { await apply(page, { bg: v }); await shot(page, `bg-${v}-desktop-dark.png`); }
    await apply(page, { slot: true }); await shot(page, 'a-desktop-dark-slot.png');
    await page.evaluate(() => { const b = document.querySelector('.mk-slot .form-button'); const r = b.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(b).lineHeight) || parseFloat(getComputedStyle(b).fontSize) * 1.2; window.__slot = [Math.round(r.height), r.height, lh]; });
    const sl = await page.evaluate(() => window.__slot);
    log(`  slot button height ${sl[0]}px, approx lines ${Math.round((sl[1] - 20) / sl[2]) || 1} (line-height ${sl[2]})`);
    // style picked
    await restore(page);
    const sty = await page.evaluate(() => { const s = document.querySelector('.pdf-options-grid select'); const o = [...s.options].map(o => [o.value, o.textContent]); return o; });
    log('  sheet style options:', JSON.stringify(sty));
    const first = sty.find(o => o[0].trim() && o[1].trim() !== 'Select');
    await ev(page, `[${C}set-print-character-sheet-style? ${first[0]}]`); await page.waitForTimeout(400);
    await apply(page); await shot(page, 'a-desktop-dark-style-picked.png');
    await restore(page); await ev(page, `[${C}set-print-character-sheet-style? NaN]`).catch(() => {});
    // fighter
    await ev(page, `[${C}hide-options]`);
    await fighter(page); await page.waitForTimeout(600);
    await openPanel(page);
    await apply(page); await shot(page, 'a-desktop-dark-fighter.png');
    await restore(page);
    await ev(page, `[${C}hide-options]`);

    // ---- phone + fold
    for (const [name, vp] of [['phone', { width: 390, height: 844 }], ['fold', { width: 344, height: 882 }]]) {
      const ctx = await mk(vp, 2, true); const p = await ctx.newPage();
      p.on('pageerror', e => log('  pageerror', String(e).slice(0, 200)));
      await loadBuilder(p); await setChar(p, casterEdn); await toggles(p); await openPanel(p);
      await theme(p, 'dark-theme'); await apply(p);
      if (name === 'phone') {
        await shot(p, 'a-phone-dark-caster.png');
        await p.evaluate(() => { const b = document.querySelector('.pdf-sheet-body'); b.scrollTop = b.scrollHeight; }); await p.waitForTimeout(300);
        await shot(p, 'a-phone-dark-caster-2.png');
        await restore(p); await ev(p, `[${C}hide-options]`);
        await fighter(p); await openPanel(p); await theme(p, 'light-theme'); await apply(p);
        await shot(p, 'a-phone-light-fighter.png');
      } else await shot(p, 'a-fold-dark-caster.png');
      await ctx.close();
    }
  } catch (e) { log('FATAL', e && e.stack || e); process.exitCode = 1; }
  await browser.close();
})();
