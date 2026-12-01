// Needs: dev bundle
// Mockups of the redesigned PDF Options ("A"): the real panel, regrouped and restyled by injected CSS
// and DOM moves. Not a test. Run from the worktree:
//   NODE_PATH=$PWD/scripts/e2e/node_modules SHOTS=<dir> E2E_PORT=8897 ./scripts/e2e/run.sh <this file>
//   Card 3 needs SHEET_THUMBS=<dir> holding style2-4.png: render them with pdf-options/render-sheet-thumbs.clj.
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
@media (max-width:767px){
 .pdf-options-grid.mk-tight{gap:0}
 .mk-other.mk-other-body{margin:4px 0 8px;padding-top:8px;border-top:1px solid rgba(128,128,128,.35)}
}
/* membership card approaches (DMV's pdf-options-slot) */
.mk-pc{container-type:inline-size;position:relative;overflow:hidden;border:1px solid #f0a100;border-radius:8px;padding:14px;margin:4px 0 14px;background:rgba(240,161,0,.06)}
.mk-pc .mk-cta{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;min-height:44px;margin:12px 0 0;font-size:14px;font-weight:700;white-space:nowrap;text-decoration:none}
.mk-pc-title{font-size:16px;font-weight:700;line-height:22px}
.mk-pc-sub{font-size:13px;line-height:18px;opacity:.85;margin-top:2px}
.mk-items{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
.mk-items>*{min-width:0;text-align:center}
.mk-w{white-space:nowrap}
@container (max-width:380px){ .mk-w{display:block} }
.mk-pc1 .mk-head{display:flex;align-items:center;gap:10px}
.mk-pc1 .mk-drg{font-size:26px;color:#f0a100;flex:none}
.mk-pc1 .mk-items>.chip{display:block;text-align:center;font-size:12px;padding:6px 8px;border-radius:10px}
.mk-pc2{padding-right:14px}
.mk-pc2 .mk-wm{position:absolute;right:-18px;top:-14px;font-size:120px;color:#f0a100;opacity:.13;transform:rotate(-12deg);pointer-events:none}
.mk-pc2 .mk-items{gap:0;border:1px solid rgba(240,161,0,.45);border-radius:6px}
.mk-pc2 .mk-items>div{padding:8px 4px;font-size:13px;font-weight:600;line-height:17px}
.mk-pc2 .mk-items>div+div{border-left:1px solid rgba(240,161,0,.45)}
.mk-pc2 .mk-title-row{display:flex;align-items:center;gap:8px;position:relative}
.mk-pc2 .mk-title-row i{color:#f0a100}
.mk-pc3 .mk-head{display:flex;align-items:center;gap:8px}
.mk-pc3 .mk-drg{font-size:20px;color:#f0a100;flex:none}
.mk-pc3 figure{margin:0}
.mk-pc3 img{display:block;width:100%;aspect-ratio:340/300;object-fit:cover;object-position:top;border-radius:4px;border:1px solid rgba(128,128,128,.45);box-shadow:0 2px 6px rgba(0,0,0,.35);background:#fff}
.mk-pc3 figcaption{font-size:12px;font-weight:600;line-height:16px;margin-top:6px}
.app.light-theme .mk-pc{background:rgba(240,161,0,.07)}
.app.light-theme .mk-pc3 img{box-shadow:0 1px 4px rgba(0,0,0,.18)}
`;
// Neutral depth for the sheet: a vertical gradient, a fine grain (an inline SVG noise tile, no asset
// file), or both. Painted on .pdf-sheet, so it stays put while the options scroll.
const noise = (rgb, a) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${rgb} 0 0 0 0 ${rgb} 0 0 0 0 ${rgb} 0 0 0 ${a} 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`)}")`;
const GRAD_D = 'linear-gradient(180deg,#374153,#2c3445)', GRAD_L = 'linear-gradient(180deg,#ffffff,#eef1f5)';
const GRAIN_D = noise(1, 0.10), GRAIN_L = noise(0, 0.08);
const bgRule = (d, l) => `.pdf-sheet{background-image:${d}} .app.light-theme .pdf-sheet{background-image:${l}}`;
const BG = {
  flat: '',
  grad: bgRule(GRAD_D, GRAD_L),
  grain: bgRule(GRAIN_D, GRAIN_L),
  both: bgRule(`${GRAIN_D},${GRAD_D}`, `${GRAIN_L},${GRAD_L}`),
};
const fs = require('fs');
const THUMBS = [2, 3, 4].map(n => 'data:image/png;base64,' + fs.readFileSync(path.join(process.env.SHEET_THUMBS || path.join(__dirname, 'sheets'), `style${n}.png`)).toString('base64'));

// In-page helpers: apply the layout and undo it again (React owns the original nodes, so any
// dispatch that re-renders the panel happens only after restore).
const INSTALL = ({ CSS, BG, THUMBS }) => {
  const W = s => s.split(' ').map(w => `<span class="mk-w">${w}</span>`).join(' ');
  const NAMES = ['Original variant', 'Icewind Dale', 'Cthulhu Mythos'];
  const CTA = '<a class="form-button mk-cta" href="#" onclick="return false"><i class="fab fa-patreon"></i><span>Come see what’s inside</span></a>';
  window.mkCards = {
    // today: DMV's pdf-options-slot as on premerge/integration-to-dmv (notifications/callout)
    c0: `<div class="mk-card p-10 m-b-10 flex align-items-c bg-note callout-accent-brand flex-wrap" style="gap:8px"><i class="fa fa-dragon orange"></i><div class="f-s-14 flex-grow-1 callout-text"><div class="f-w-b mk-pc-title-0">3 more sheet styles come with a membership</div><div class="chip-row m-t-5 mk-items-0">${NAMES.map(n => `<span class="chip">${n}</span>`).join('')}</div></div><a class="form-button mk-cta-0" href="#" onclick="return false"><span><i class="m-r-5 fab fa-patreon"></i>Come take a look</span></a></div>`,
    c1: `<div class="mk-card mk-pc mk-pc1 main-text-color"><div class="mk-head"><i class="fas fa-dragon mk-drg"></i><div class="mk-pc-title">Your character. Your style.</div></div><div class="mk-pc-sub">Three more sheet styles come with a Patreon membership.</div><div class="mk-items">${NAMES.map(n => `<span class="chip">${W(n)}</span>`).join('')}</div>${CTA}</div>`,
    c2: `<div class="mk-card mk-pc mk-pc2 main-text-color"><i class="fas fa-dragon mk-wm"></i><div class="mk-title-row"><div class="mk-pc-title">3 more sheet styles</div></div><div class="mk-pc-sub" style="position:relative">Unlocked with a Patreon membership.</div><div class="mk-items">${NAMES.map(n => `<div>${W(n)}</div>`).join('')}</div>${CTA}</div>`,
    c3: `<div class="mk-card mk-pc mk-pc3 main-text-color"><div class="mk-head"><i class="fas fa-dragon mk-drg"></i><div class="mk-pc-title">Your character. Your style.</div></div><div class="mk-pc-sub">Three more sheets come with a Patreon membership.</div><div class="mk-items">${NAMES.map((n, i) => `<figure><img alt="" src="${THUMBS[i]}"><figcaption>${W(n)}</figcaption></figure>`).join('')}</div>${CTA}</div>`,
  };
  // card measurements: width, height, overflow, title lines, item rows and size spread, CTA fit
  window.mkCardStats = () => {
    const c = document.querySelector('.mk-card'); if (!c) return null;
    const r = c.getBoundingClientRect();
    const lines = el => { if (!el) return 0; const rg = document.createRange(); rg.selectNodeContents(el); return new Set([...rg.getClientRects()].map(x => Math.round(x.top))).size; };
    const items = [...c.querySelectorAll('.mk-items>*, .mk-items-0>*')].map(e => e.getBoundingClientRect());
    const cta = c.querySelector('.mk-cta, .mk-cta-0');
    const wm = c.querySelector('.mk-wm'); if (wm) wm.style.display = 'none'; // the watermark is clipped on purpose
    const over = c.scrollWidth > c.clientWidth + 1; if (wm) wm.style.display = '';
    const ctaText = [...cta.querySelectorAll('span')].pop() || cta;
    const cr = cta.getBoundingClientRect();
    const spread = a => Math.round(Math.max(...a) - Math.min(...a));
    return { w: Math.round(r.width), h: Math.round(r.height), col: Math.round(c.parentElement.getBoundingClientRect().width),
      overflow: over,
      titleLines: lines(c.querySelector('.mk-pc-title, .mk-pc-title-0')),
      itemRows: new Set(items.map(x => Math.round(x.top))).size, itemW: spread(items.map(x => x.width)), itemH: spread(items.map(x => x.height)),
      ctaLines: lines(ctaText), ctaFits: cta.scrollWidth <= cta.clientWidth + 1, ctaH: Math.round(cr.height),
      ctaOwnRow: items.every(x => x.bottom <= cr.top + 1) };
  };
  window.mkRestore = () => {
    const s = window.mkSt; if (!s) return; window.mkSt = null;
    const grid = document.querySelector('.pdf-options-grid');
    s.order.forEach(n => grid.appendChild(n));
    grid.querySelectorAll('.mk-col').forEach(c => c.remove());
    const foot = document.querySelector('.pdf-sheet-foot');
    s.btns.forEach(b => foot.appendChild(b));
    document.querySelectorAll('.mk-actions,.mk-other').forEach(n => n.remove());
    if (s.link && s.linkParent) s.linkParent.appendChild(s.link);
    if (s.opt0) s.opt0.textContent = s.opt0text;
    document.querySelectorAll('.mk-slot,.mk-card,#mk-css,#mk-bg').forEach(n => n.remove());
    grid.classList.remove('mk-tight');
    document.querySelectorAll('.mk-fl').forEach(n => n.classList.remove('mk-fl'));
  };
  window.mkApply = (o) => {
    window.mkRestore();
    const grid = document.querySelector('.pdf-options-grid');
    const foot = document.querySelector('.pdf-sheet-foot');
    const st = window.mkSt = { order: [...grid.children], btns: [...foot.querySelectorAll('button')] };
    const css = document.createElement('style'); css.id = 'mk-css'; css.textContent = CSS; document.head.appendChild(css);
    const bg = document.createElement('style'); bg.id = 'mk-bg'; bg.textContent = BG[o.bg || 'flat']; document.head.appendChild(bg);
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
    // phones: Other PDFs ends the scrolling options instead of taking a footer row
    const phone = window.innerWidth < 768 && !o.phoneOld;
    if (phone) { other.classList.add('mk-other-body'); grid.appendChild(other); grid.classList.add('mk-tight'); }
    else foot.insertBefore(other, foot.firstChild);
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
    if (o.card && sel) {
      const t = document.createElement('div'); t.innerHTML = window.mkCards[o.card];
      const anchor = sel.closest('.m-b-10') || sel.parentNode; anchor.after(t.firstChild);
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
  if (cur !== want) { await ev(page, '[:toggle-theme]'); await page.waitForTimeout(400); }
}
const apply = (page, o = {}) => page.evaluate(o => window.mkApply(o), o);
const restore = page => page.evaluate(() => window.mkRestore && window.mkRestore());
const noOverflow = (page, tag) => page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]).then(([sw, iw]) => log(`  ${sw <= iw ? 'PASS' : 'FAIL'}  no horizontal overflow ${tag}: scrollWidth ${sw} <= ${iw}`));
const themeOk = (page, name) => page.evaluate(() => { const light = document.querySelector('.app').classList.contains('light-theme'); const c = getComputedStyle(document.querySelector('.pdf-sheet') || document.body).backgroundColor.match(/[\d.]+/g).map(Number); const lum = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; return [light, lum]; }).then(([light, lum]) => { const want = /light/.test(name) ? 'light' : 'dark'; const got = light && lum > 0.6 ? 'light' : !light && lum < 0.35 ? 'dark' : 'mixed'; log(`  ${got === want ? 'PASS' : 'FAIL'}  ${name} shows the ${want} theme (class ${light ? 'light' : 'dark'}, sheet luminance ${lum.toFixed(2)})`); });
const shot = async (page, name, tag) => { await themeOk(page, name); await noOverflow(page, name); await page.screenshot({ path: path.join(OUT, name) }); log('  shot', name); };
const rects = page => page.evaluate(() => { const r = {}; document.querySelectorAll('.pdf-options-grid .option-group-title').forEach(t => { const g = t.parentElement; const b = g.getBoundingClientRect(); r[t.textContent.trim()] = [Math.round(b.left), Math.round(b.width)]; }); return r; });

// vertical gaps between consecutive groups that share a column: next title's top minus the group above's bottom
const gaps = page => page.evaluate(() => { const g = [...document.querySelectorAll('.pdf-options-grid .option-group-title')].map(t => [t.textContent.trim(), t.parentElement.getBoundingClientRect()]); const out = {}; for (const [n, r] of g) { const above = g.filter(([, q]) => Math.abs(q.left - r.left) < 2 && q.bottom <= r.top + 1).sort((a, b) => b[1].bottom - a[1].bottom)[0]; if (above) out[`${above[0]}>${n}`] = Math.round(r.top - above[1].bottom); } return out; });
const footH = page => page.evaluate(() => Math.round(document.querySelector('.pdf-sheet-foot').getBoundingClientRect().height));
const targets = page => page.evaluate(() => [...document.querySelectorAll('.pdf-sheet-body select, .pdf-sheet-body button, .pdf-sheet-body label, .pdf-sheet-body input')].filter(e => e.offsetParent).map(e => Math.round(e.getBoundingClientRect().height)).join(','));
const cardStats = page => page.evaluate(() => window.mkCardStats());
async function cardCheck(page, v, w) {
  const s = await cardStats(page); log(`  card ${v} @${w}: ${JSON.stringify(s)}`);
  if (v === 'c0') return s;
  const ok = (c, m) => log(`  ${c ? 'PASS' : 'FAIL'}  card ${v} @${w}: ${m}`);
  ok(!s.overflow, 'no overflow inside the card');
  ok(s.w <= s.col + 1, `card fits its column (${s.w} <= ${s.col})`);
  ok(s.titleLines <= 1, `heading on one line (${s.titleLines})`);
  ok(s.itemRows === 1 && s.itemW <= 2 && s.itemH <= 2, `three styles on one row, equal size (rows ${s.itemRows}, width spread ${s.itemW}, height spread ${s.itemH})`);
  ok(s.ctaLines === 1 && s.ctaFits && s.ctaOwnRow, `CTA on its own row, one line (lines ${s.ctaLines}, fits ${s.ctaFits})`);
  return s;
}
async function cardShot(page, v, name) { const g = await page.evaluateHandle(() => document.querySelector('.mk-card').closest('.mk-col') || document.querySelector('.mk-card').parentElement); await themeOk(page, name); await g.asElement().screenshot({ path: path.join(OUT, name) }); log('  shot', name); }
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
  await page.evaluate(INSTALL, { CSS, BG, THUMBS });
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
    for (const v of ['flat', 'grad', 'grain', 'both']) { await apply(page, { bg: v }); await shot(page, `bg-${v}-desktop-light.png`); }
    for (const v of ['c1', 'c2', 'c3']) { await apply(page, { card: v }); await cardCheck(page, v, '1857 light'); await cardShot(page, v, `card-${v}-1857-light.png`); }
    await theme(page, 'dark-theme');
    for (const v of ['flat', 'grad', 'grain', 'both']) { await apply(page, { bg: v }); await shot(page, `bg-${v}-desktop-dark.png`); }
    // membership card: today's and the three approaches, at each desktop column width
    for (const w of [1857, 1280, 1024]) {
      await page.setViewportSize({ width: w, height: w === 1024 ? 768 : w === 1280 ? 800 : 958 });
      for (const v of ['c0', 'c1', 'c2', 'c3']) { await apply(page, { card: v }); await cardCheck(page, v, w); await noOverflow(page, `card ${v} @${w}`); await cardShot(page, v, `card-${v}-${w}-dark.png`); }
    }
    await page.setViewportSize({ width: 1857, height: 958 });
    await apply(page, { card: 'c3' }); await shot(page, 'a-desktop-dark-card-c3.png');
    // desktop reference spacing between groups in one column
    await apply(page); const dg = await gaps(page); log('  desktop gaps:', JSON.stringify(dg)); global.deskGap = Math.max(...Object.values(dg));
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
      await theme(p, 'dark-theme');
      await apply(p, { phoneOld: true }); const g0 = await gaps(p), f0 = await footH(p), t0 = await targets(p);
      await apply(p); const g1 = await gaps(p), f1 = await footH(p), t1 = await targets(p);
      log(`  ${name} gaps before ${JSON.stringify(g0)} after ${JSON.stringify(g1)}; footer ${f0} -> ${f1}px`);
      const mx = Math.max(...Object.values(g1));
      log(`  ${mx <= global.deskGap + 2 ? 'PASS' : 'FAIL'}  ${name}: groups as close as on desktop (max ${mx} <= ${global.deskGap})`);
      log(`  ${f1 < f0 ? 'PASS' : 'FAIL'}  ${name}: footer shorter with Other PDFs in the body (${f0} -> ${f1})`);
      log(`  ${t0 === t1 ? 'PASS' : 'FAIL'}  ${name}: control heights unchanged by the tighter spacing`);
      const pw = name === 'phone' ? 390 : 344;
      for (const v of ['c0', 'c1', 'c2', 'c3']) { await apply(p, { card: v }); await cardCheck(p, v, pw); await noOverflow(p, `card ${v} @${pw}`); await cardShot(p, v, `card-${v}-${pw}-dark.png`); }
      await apply(p);
      if (name === 'phone') {
        await apply(p, { bg: 'both' }); await shot(p, 'bg-both-phone-dark.png'); await apply(p);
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
