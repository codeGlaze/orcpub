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
/* wide desktop: four columns, Spellbook and File name in a column each */
@media (min-width:1500px){
 .pdf-options-grid.mk-wide{max-width:1640px;grid-template-columns:minmax(0,1.2fr) repeat(3,minmax(0,1fr))}
}
/* card 4: card 2's strip and button, card 3's dragon beside the heading, a preview on hover or tap */
.mk-pc4{overflow:visible}
.mk-pc4 .mk-head{display:flex;align-items:center;gap:8px}
.mk-pc4 .mk-drg{font-size:20px;color:#f0a100;flex:none}
.mk-pc4 .mk-items{gap:0;border:1px solid rgba(240,161,0,.45);border-radius:6px}
.mk-pc4 .mk-items>.mk-cell{position:relative;padding:8px 4px;font-size:13px;font-weight:600;line-height:17px;cursor:zoom-in;outline:none}
.mk-pc4 .mk-items>.mk-cell+.mk-cell{border-left:1px solid rgba(240,161,0,.45)}
.mk-pc4 .mk-cell .mk-eye{opacity:.6;font-size:11px;margin-left:4px}
.mk-pc4 .mk-cell:hover,.mk-pc4 .mk-cell:focus{background:rgba(240,161,0,.12)}
.mk-pc4 .mk-pop{display:none;position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);width:200px;z-index:5;padding:4px;border-radius:6px;background:#fff;box-shadow:0 6px 20px rgba(0,0,0,.45)}
.mk-pc4 .mk-cell:first-child .mk-pop{left:0;transform:none}
.mk-pc4 .mk-cell:last-child .mk-pop{left:auto;right:0;transform:none}
.mk-pc4 .mk-pop img{display:block;width:100%;border-radius:3px}
.mk-pc4 .mk-cell:hover .mk-pop,.mk-pc4 .mk-cell:focus .mk-pop{display:block}
/* card 5, peek and pop: each sheet's top peeks above its cell like toast; a click or tap pops it larger */
.mk-pc5{overflow:visible}
.mk-pc5 .mk-items{margin-top:50px}
.mk-pc5 .mk-cell{cursor:pointer}
.mk-pc5 .mk-cell .mk-eye{display:none}
.mk-pc5 .mk-peek{position:absolute;left:14%;right:14%;bottom:100%;height:40px;overflow:hidden;border-radius:4px 4px 0 0;box-shadow:0 -1px 4px rgba(0,0,0,.35);transition:height .15s}
.mk-pc5 .mk-peek img{display:block;width:100%;background:#fff}
.mk-pc5 .mk-cell:hover .mk-peek{height:50px}
.mk-pc5 .mk-cell.mk-up .mk-peek{visibility:hidden}
.mk-pc5 .mk-up .mk-pop{display:block;top:-44px;width:230px}
.mk-pc5 .mk-cell:hover .mk-pop,.mk-pc5 .mk-cell:focus .mk-pop{display:none}
.mk-pc5 .mk-cell.mk-up .mk-pop{display:block}
.mk-pc5 .mk-cell:hover,.mk-pc5 .mk-cell:focus{background:none}
.mk-pc5 .mk-cell.mk-up{background:rgba(240,161,0,.12)}
/* card 6: card 5 behind a disclosure header. Closed it is the heading, a chevron and the button; open it is card 5 */
.mk-pc6 .mk-toggle{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;margin:-6px 0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.mk-pc6 .mk-toggle:focus-visible{outline:2px solid #f0a100;outline-offset:2px;border-radius:4px}
.mk-pc6 .mk-chev{font-size:13px;opacity:.75;transition:transform .15s}
.mk-pc6 .mk-toggle[aria-expanded=true] .mk-chev{transform:rotate(180deg)}
.mk-pc6.mk-closed{display:flex;flex-wrap:wrap;align-items:center;column-gap:12px;row-gap:8px;padding:8px 14px}
.mk-pc6.mk-closed .mk-toggle{flex:1 1 auto;width:auto;margin:0}
.mk-pc6.mk-closed .mk-pc-sub,.mk-pc6.mk-closed .mk-items{display:none}
.mk-pc6.mk-closed .mk-cta{flex:none;width:auto;margin:0;padding:0 16px}
@container (max-width:379px){ .mk-pc6.mk-closed .mk-cta{flex:1 1 100%} }
`;
// Neutral depth for the sheet: a vertical gradient, a fine grain (an inline SVG noise tile, no asset
// file), or both. Painted on .pdf-sheet, so it stays put while the options scroll.
// The noise's red channel drives alpha (stretched by 4 around its 0.5 mean). Scaling the
// turbulence's own alpha instead measures a pixel spread of about 2 of 255, too faint to see.
const noise = (rgb, a) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${rgb} 0 0 0 0 ${rgb} 0 0 0 0 ${rgb} ${4 * a} 0 0 0 ${-1.5 * a}'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`)}")`;
const GRAD_D = 'linear-gradient(180deg,#374153,#2c3445)', GRAD_L = 'linear-gradient(180deg,#ffffff,#eef1f5)';
const GRAIN_D = noise(1, 0.12), GRAIN_L = noise(0, 0.10);
const bgRule = (d, l) => `.pdf-sheet{background-image:${d}} .app.light-theme .pdf-sheet{background-image:${l}}`;
// a faint grey d20 watermark in the sheet's lower right, as card 2's dragon (Font Awesome 5's dice-d20)
const GLYPH_MARK = `.pdf-sheet::after{content:"\\f6cf";font-family:"Font Awesome 5 Free";font-weight:900;position:absolute;right:-40px;bottom:-90px;font-size:460px;line-height:1;color:#8a93a6;opacity:.09;transform:rotate(-12deg);pointer-events:none;z-index:0} .app.light-theme .pdf-sheet::after{color:#5d6273;opacity:.07} .pdf-sheet>*{position:relative;z-index:1}`;
// MARK_SVG_A / MARK_SVG_C (or MARK_SVG for A): the watermark is that SVG (its own opacity), darkened in the light theme, where pale art on a pale panel vanishes.
// A is everyone's seal; C (with the gold ring) is the patron's.
const markRule = f => f
  ? `.pdf-sheet::after{content:"";position:absolute;right:-30px;bottom:-60px;width:420px;height:420px;background:url("data:image/svg+xml;base64,${require('fs').readFileSync(f).toString('base64')}") center/contain no-repeat;pointer-events:none;z-index:0} .app.light-theme .pdf-sheet::after{filter:brightness(.35)} .pdf-sheet>*{position:relative;z-index:1}`
  : GLYPH_MARK;
// MARK_SVG_C2: an optional second patron seal, shown beside C as a variant.
const MARK_C2 = process.env.MARK_SVG_C2 ? markRule(process.env.MARK_SVG_C2) : null;
const MARK = markRule(process.env.MARK_SVG_A || process.env.MARK_SVG), MARK_C = markRule(process.env.MARK_SVG_C || process.env.MARK_SVG_A || process.env.MARK_SVG);
const BG = {
  flat: '',
  grad: bgRule(GRAD_D, GRAD_L),
  grain: bgRule(GRAIN_D, GRAIN_L),
  both: bgRule(`${GRAIN_D},${GRAD_D}`, `${GRAIN_L},${GRAD_L}`),
  mark: MARK,
  gradmark: bgRule(GRAD_D, GRAD_L) + MARK,
  markC: MARK_C,
  gradmarkC: bgRule(GRAD_D, GRAD_L) + MARK_C,
  gradmarkC2: bgRule(GRAD_D, GRAD_L) + (MARK_C2 || MARK_C),
};
const fs = require('fs');
const THUMBS = [2, 3, 4].map(n => 'data:image/png;base64,' + fs.readFileSync(path.join(process.env.SHEET_THUMBS || path.join(__dirname, 'sheets'), `style${n}.png`)).toString('base64'));

// In-page helpers: apply the layout and undo it again (React owns the original nodes, so any
// dispatch that re-renders the panel happens only after restore).
const INSTALL = ({ CSS, BG, THUMBS }) => {
  const W = s => s.split(' ').map(w => `<span class="mk-w">${w}</span>`).join(' ');
  const NAMES = ['Original variant', 'Icewind Dale', 'Cthulhu Mythos'];
  const CTA = '<a class="form-button mk-cta" href="#" onclick="return false"><i class="fab fa-patreon"></i><span>Join on Patreon</span></a>';
  window.mkCards = {
    // today: DMV's pdf-options-slot as on premerge/integration-to-dmv (notifications/callout)
    c0: `<div class="mk-card p-10 m-b-10 flex align-items-c bg-note callout-accent-brand flex-wrap" style="gap:8px"><i class="fa fa-dragon orange"></i><div class="f-s-14 flex-grow-1 callout-text"><div class="f-w-b mk-pc-title-0">3 more sheet styles come with a membership</div><div class="chip-row m-t-5 mk-items-0">${NAMES.map(n => `<span class="chip">${n}</span>`).join('')}</div></div><a class="form-button mk-cta-0" href="#" onclick="return false"><span><i class="m-r-5 fab fa-patreon"></i>Come take a look</span></a></div>`,
    c1: `<div class="mk-card mk-pc mk-pc1 main-text-color"><div class="mk-head"><i class="fas fa-dragon mk-drg"></i><div class="mk-pc-title">Your character. Your style.</div></div><div class="mk-pc-sub">Three more sheet styles come with a Patreon membership.</div><div class="mk-items">${NAMES.map(n => `<span class="chip">${W(n)}</span>`).join('')}</div>${CTA}</div>`,
    c2: `<div class="mk-card mk-pc mk-pc2 main-text-color"><i class="fas fa-dragon mk-wm"></i><div class="mk-title-row"><div class="mk-pc-title">3 more sheet styles</div></div><div class="mk-pc-sub" style="position:relative">Unlocked with a Patreon membership.</div><div class="mk-items">${NAMES.map(n => `<div>${W(n)}</div>`).join('')}</div>${CTA}</div>`,
    c3: `<div class="mk-card mk-pc mk-pc3 main-text-color"><div class="mk-head"><i class="fas fa-dragon mk-drg"></i><div class="mk-pc-title">Your character. Your style.</div></div><div class="mk-pc-sub">Three more sheets come with a Patreon membership.</div><div class="mk-items">${NAMES.map((n, i) => `<figure><img alt="" src="${THUMBS[i]}"><figcaption>${W(n)}</figcaption></figure>`).join('')}</div>${CTA}</div>`,
    c4: `<div class="mk-card mk-pc mk-pc4 main-text-color"><div class="mk-head"><i class="fas fa-dragon mk-drg"></i><div class="mk-pc-title">3 more sheet styles</div></div><div class="mk-pc-sub">Unlocked with a Patreon membership.</div><div class="mk-items">${NAMES.map((n, i) => `<div class="mk-cell" tabindex="0">${W(n)}<i class="fa fa-eye mk-eye"></i><div class="mk-pop"><img alt="${n} sheet, page one" src="${THUMBS[i]}"></div></div>`).join('')}</div>${CTA}</div>`,
  };
  window.mkCards.c5 = `<div class="mk-card mk-pc mk-pc4 mk-pc5 main-text-color"><div class="mk-head"><i class="fas fa-dragon mk-drg"></i><div class="mk-pc-title">3 more sheet styles</div></div><div class="mk-pc-sub">Unlocked with a Patreon membership.</div><div class="mk-items">${NAMES.map((n, i) => `<div class="mk-cell" tabindex="0" onclick="var u=this.classList.contains('mk-up');this.parentNode.querySelectorAll('.mk-up').forEach(function(e){e.classList.remove('mk-up')});if(!u)this.classList.add('mk-up')"><div class="mk-peek"><img alt="" src="${THUMBS[i]}"></div>${W(n)}<div class="mk-pop"><img alt="${n} sheet, page one" src="${THUMBS[i]}"></div></div>`).join('')}</div>${CTA}</div>`;
  // card 6: card 5 with a disclosure header; closed shows only the heading, the chevron and the button
  const c6 = closed => `<div class="mk-card mk-pc mk-pc4 mk-pc5 mk-pc6${closed ? ' mk-closed' : ''} main-text-color"><button type="button" class="mk-toggle" aria-expanded="${!closed}" onclick="var c=this.closest('.mk-card'),o=c.classList.toggle('mk-closed');this.setAttribute('aria-expanded',String(!o));c.querySelectorAll('.mk-up').forEach(function(e){e.classList.remove('mk-up')})"><i class="fas fa-dragon mk-drg"></i><span class="mk-pc-title">3 more sheet styles</span><i class="fas fa-chevron-down mk-chev" aria-hidden="true"></i></button>` + window.mkCards.c5.replace(/^.*?<div class="mk-pc-sub">/, '<div class="mk-pc-sub">');
  window.mkCards.c6 = c6(false); window.mkCards.c6c = c6(true);
  // the open preview: on screen, image loaded, and where it sits against the viewport
  window.mkPopStats = () => {
    const p = [...document.querySelectorAll('.mk-pop')].find(e => getComputedStyle(e).display !== 'none'); if (!p) return { shown: false };
    const r = p.getBoundingClientRect(), img = p.querySelector('img');
    return { shown: true, l: Math.round(r.left), r: Math.round(r.right), b: Math.round(r.bottom), vw: innerWidth, vh: innerHeight, loaded: img.complete && img.naturalWidth > 0 };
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
    grid.classList.remove('mk-tight', 'mk-wide');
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
    const wide = o.wide && window.innerWidth >= 1500;
    const c2 = col('', [by['spells'], by['cards'], by['appearance']]);
    const sb = col('mk-sb', [by['spellbook']]), fn = col('mk-fn', [by['file name']]);
    const c3 = document.createElement('div'); c3.className = 'mk-col mk-final';
    // wide: Spellbook and File name take a column each instead of sharing the last one
    const cF = wide && by['spellbook'] ? col('', [by['file name']]) : null;
    if (by['spellbook']) c3.appendChild(sb); if (!cF) c3.appendChild(fn);
    [c1, c2, c3, cF].filter(Boolean).forEach(c => grid.appendChild(c));
    if (wide) grid.classList.add('mk-wide');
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

// layout: empty width each side of the grid, and each column's height (tallest minus shortest)
const layoutStats = page => page.evaluate(() => { const g = document.querySelector('.pdf-options-grid').getBoundingClientRect(), b = document.querySelector('.pdf-sheet-body').getBoundingClientRect(); const cols = [...document.querySelectorAll('.pdf-options-grid>.mk-col')].map(c => Math.round(c.getBoundingClientRect().height)); return { left: Math.round(g.left - b.left), right: Math.round(b.right - g.right), cols, spread: Math.max(...cols) - Math.min(...cols) }; });
// background as rendered: hide the options, screenshot a strip of the bare sheet, read its pixels back
async function bgStats(page) {
  const r = await page.evaluate(() => { const b = document.querySelector('.pdf-sheet-body'); b.style.visibility = 'hidden'; const q = b.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; });
  const buf = await page.screenshot({ clip: { x: Math.round(r.x + r.w / 2 - 150), y: Math.round(r.y + 10), width: 300, height: Math.round(r.h - 20) } });
  await page.evaluate(() => { document.querySelector('.pdf-sheet-body').style.visibility = ''; });
  return page.evaluate(async b64 => {
    const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, im.width, im.height).data, L = i => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    const rowMean = y => { let t = 0; for (let k = 0; k < im.width; k++) t += L((y * im.width + k) * 4); return t / im.width; };
    const band = (a, z) => { let t = 0; for (let y = a; y < z; y++) t += rowMean(y); return t / (z - a); };
    let n = 0, m = 0, q = 0; for (let y = 0; y < 100; y++) for (let k = 0; k < im.width; k++) { const v = L((y * im.width + k) * 4); n++; const dl = v - m; m += dl / n; q += dl * (v - m); }
    return { grainSd: +Math.sqrt(q / n).toFixed(2), top: +band(0, 40).toFixed(1), bottom: +band(im.height - 40, im.height).toFixed(1), drop: +Math.abs(band(0, 40) - band(im.height - 40, im.height)).toFixed(1) };
  }, buf.toString('base64'));
}
async function bgCheck(page, v, th) {
  const s = await bgStats(page); log(`  bg ${v} ${th}: ${JSON.stringify(s)}`);
  const grain = /grain|both/.test(v), grad = /grad|both/.test(v);
  log(`  ${(grain ? s.grainSd >= 3 : s.grainSd < 1) ? 'PASS' : 'FAIL'}  bg ${v} ${th}: grain ${grain ? 'shows' : 'absent'} (pixel spread ${s.grainSd})`);
  log(`  ${(grad ? s.drop >= 3 : s.drop < 1) ? 'PASS' : 'FAIL'}  bg ${v} ${th}: gradient ${grad ? 'shows' : 'absent'} (top ${s.top}, bottom ${s.bottom})`);
}
// the panel at 1:1, so the grain is seen at its real size
const crop = async (page, name) => { await page.screenshot({ path: path.join(OUT, name), clip: { x: 0, y: 40, width: 560, height: 360 } }); log('  shot', name); };
async function popCheck(page, sel, tag, name) {
  if (sel) await page.hover(sel).catch(() => page.focus(sel));
  await page.waitForTimeout(250);
  const s = await page.evaluate(() => window.mkPopStats()); log(`  pop ${tag}: ${JSON.stringify(s)}`);
  log(`  ${s.shown && s.loaded && s.l >= 0 && s.r <= s.vw && s.b <= s.vh ? 'PASS' : 'FAIL'}  ${tag}: preview opens, image loaded, inside the screen`);
  if (name) { const cl = await page.evaluate(() => { const a = document.querySelector('.mk-card').getBoundingClientRect(), p = [...document.querySelectorAll('.mk-pop')].find(e => getComputedStyle(e).display !== 'none').getBoundingClientRect(); const x = Math.max(0, Math.min(a.left, p.left) - 8), y = Math.max(0, Math.min(a.top, p.top) - 8); return { x, y, width: Math.min(innerWidth - x, Math.max(a.right, p.right) + 8 - x), height: Math.min(innerHeight - y, Math.max(a.bottom, p.bottom) + 8 - y) }; }); await page.screenshot({ path: path.join(OUT, name), clip: cl }); log('  shot', name); }
  await page.mouse.move(0, 0); await page.evaluate(() => document.activeElement && document.activeElement.blur());
}

// the watermark as rendered: pixel spread in the sheet's lower right with the options hidden
async function markStats(page) {
  const r = await page.evaluate(() => { const b = document.querySelector('.pdf-sheet-body'); b.style.visibility = 'hidden'; const q = b.getBoundingClientRect(); return { x: q.right - 420, y: q.bottom - 320, w: 400, h: 300 }; });
  const buf = await page.screenshot({ clip: { x: Math.max(0, Math.round(r.x)), y: Math.max(0, Math.round(r.y)), width: 400, height: 300 } });
  await page.evaluate(() => { document.querySelector('.pdf-sheet-body').style.visibility = ''; });
  return page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) { const v = .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; lo = Math.min(lo, v); hi = Math.max(hi, v); } return { range: +(hi - lo).toFixed(1) }; }, buf.toString('base64'));
}
// the peeks: one per cell, above it, inside the card's column
const peekStats = page => page.evaluate(() => { const c = document.querySelector('.mk-card').getBoundingClientRect(); return [...document.querySelectorAll('.mk-peek')].map(p => { const r = p.getBoundingClientRect(), cell = p.parentElement.getBoundingClientRect(); return { h: Math.round(r.height), above: r.bottom <= cell.top + 1, inside: r.top >= c.top && r.left >= c.left && r.right <= c.right, loaded: p.querySelector('img').naturalWidth > 0 }; }); });
async function peekCheck(page, tag) {
  const s = await peekStats(page); log(`  peeks ${tag}: ${JSON.stringify(s)}`);
  log(`  ${s.length === 3 && s.every(p => p.above && p.inside && p.loaded && p.h >= 36) ? 'PASS' : 'FAIL'}  ${tag}: three sheet tops peek above their cells, inside the card`);
}
async function popShot(page, n, tag, name, how) {
  if (how === 'tap') await page.tap(`.mk-cell:nth-child(${n})`); else await page.click(`.mk-cell:nth-child(${n})`);
  await page.waitForTimeout(250);
  const s = await page.evaluate(() => window.mkPopStats()); log(`  pop ${tag}: ${JSON.stringify(s)}`);
  log(`  ${s.shown && s.loaded && s.l >= 0 && s.r <= s.vw && s.b <= s.vh ? 'PASS' : 'FAIL'}  ${tag}: popped sheet open, loaded, on screen`);
  if (name) { const cl = await page.evaluate(() => { const a = document.querySelector('.mk-card').getBoundingClientRect(), p = document.querySelector('.mk-up .mk-pop').getBoundingClientRect(); const x = Math.max(0, Math.min(a.left, p.left) - 8), y = Math.max(0, Math.min(a.top, p.top) - 8); return { x, y, width: Math.min(innerWidth - x, Math.max(a.right, p.right) + 8 - x), height: Math.min(innerHeight - y, Math.max(a.bottom, p.bottom) + 8 - y) }; }); await page.screenshot({ path: path.join(OUT, name), clip: cl }); log('  shot', name); }
  if (how === 'tap') await page.tap(`.mk-cell:nth-child(${n})`); else await page.click(`.mk-cell:nth-child(${n})`);
  await page.waitForTimeout(150);
  const closed = await page.evaluate(() => !document.querySelector('.mk-up'));
  log(`  ${closed ? 'PASS' : 'FAIL'}  ${tag}: a second ${how || 'click'} closes it`);
}

// card 6's disclosure: state, what shows, sizes and where the button sits against the heading
const collapseStats = page => page.evaluate(() => {
  const c = document.querySelector('.mk-pc6'); if (!c) return null;
  const r = c.getBoundingClientRect(), t = c.querySelector('.mk-toggle').getBoundingClientRect(), a = c.querySelector('.mk-cta'), ar = a.getBoundingClientRect();
  const shown = sel => [...c.querySelectorAll(sel)].some(e => e.getBoundingClientRect().height > 0);
  const rg = document.createRange(); rg.selectNodeContents(c.querySelector('.mk-pc-title'));
  return { closed: c.classList.contains('mk-closed'), aria: c.querySelector('.mk-toggle').getAttribute('aria-expanded'),
    h: Math.round(r.height), w: Math.round(r.width), col: Math.round(c.parentElement.getBoundingClientRect().width), toggleH: Math.round(t.height),
    items: shown('.mk-items'), sub: shown('.mk-pc-sub'), cta: ar.height >= 40 && ar.width > 0, ctaFits: a.scrollWidth <= a.clientWidth + 1,
    inline: Math.abs((ar.top + ar.bottom) / 2 - (t.top + t.bottom) / 2) < 4, below: ar.top >= t.bottom - 1,
    titleLines: new Set([...rg.getClientRects()].map(x => Math.round(x.top))).size, overflow: c.scrollWidth > c.clientWidth + 1 };
});
// closed: heading row and button only, button beside the heading when the card is 380px or wider, under it otherwise
const collapseOk = (s, closed) => {
  const res = [[s && s.closed === closed && s.aria === String(!closed), `state ${closed ? 'closed' : 'open'}, aria-expanded ${s && s.aria}`],
    [s && s.items === !closed && s.sub === !closed, `styles strip ${closed ? 'hidden' : 'shown'} (strip ${s && s.items}, line ${s && s.sub})`],
    [s && s.cta && s.ctaFits, 'Join on Patreon shown, fits'], [s && s.toggleH >= 44, `heading is a 44px tap target (${s && s.toggleH})`],
    [s && s.titleLines === 1 && !s.overflow && s.w <= s.col + 1, `heading one line, no overflow, fits its column (${s && s.w} <= ${s && s.col})`]];
  if (closed) res.push(s && s.w >= 380 ? [s.inline && s.h <= 64, `closed card ${s.w}px wide is one row, button beside the heading (height ${s.h})`]
    : [s && s.below && s.h <= 120, `closed card ${s && s.w}px wide: button under the heading (height ${s && s.h})`]);
  return res;
};
async function collapseCheck(page, closed, tag) {
  const s = await collapseStats(page); log(`  card6 ${tag}: ${JSON.stringify(s)}`);
  for (const [ok, m] of collapseOk(s, closed)) log(`  ${ok ? 'PASS' : 'FAIL'}  card6 ${tag}: ${m}`);
  return s;
}
// the check can fail: the open card judged as closed, and the closed card as open, must both be rejected
async function collapseSelfTest(page, closed) {
  const s = await collapseStats(page), bad = collapseOk(s, !closed).filter(([ok]) => !ok).length;
  log(`  ${bad > 0 ? 'PASS' : 'FAIL'}  self-test: the ${closed ? 'closed' : 'open'} card fails the ${closed ? 'open' : 'closed'} checks (${bad} rejected)`);
}
async function toggle(page, how) { if (how === 'tap') await page.tap('.mk-toggle'); else await page.click('.mk-toggle'); await page.waitForTimeout(250); }
// warmth in the watermark's corner: the 99.5th percentile of red minus blue, for telling the gold ring (C) from slate (A)
async function warmStats(page) {
  const r = await page.evaluate(() => { const b = document.querySelector('.pdf-sheet-body'); b.style.visibility = 'hidden'; const q = b.getBoundingClientRect(); return { x: q.right - 420, y: q.bottom - 320 }; });
  const buf = await page.screenshot({ clip: { x: Math.max(0, Math.round(r.x)), y: Math.max(0, Math.round(r.y)), width: 400, height: 300 } });
  await page.evaluate(() => { document.querySelector('.pdf-sheet-body').style.visibility = ''; });
  return page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; const v = []; for (let i = 0; i < d.length; i += 4) v.push(d[i] - d[i + 2]); v.sort((a, b) => a - b); return v[Math.floor(v.length * .995)]; }, buf.toString('base64'));
}
const noCard = page => page.evaluate(() => !document.querySelector('.mk-card')).then(ok => log(`  ${ok ? 'PASS' : 'FAIL'}  patron: no membership card`));

(async () => {
  const browser = await chromium.launch({ executablePath: findChrome() });
  const mk = async (vp, dpr, mobile) => { const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dpr, isMobile: !!mobile, hasTouch: !!mobile }); await quietOverlays(ctx); return ctx; };
  const W4 = { wide: true };
  const markOk = async (page, tag, min) => { const m = await markStats(page); log(`  ${m.range >= min ? 'PASS' : 'FAIL'}  watermark ${tag} renders (lower-right luminance range ${m.range})`); };
  try {
    const dctx = await mk({ width: 1857, height: 958 }, 1);
    const page = await dctx.newPage();
    page.on('pageerror', e => log('  pageerror', String(e).slice(0, 200)));
    const casterEdn = await buildCaster(page);
    await loadBuilder(page); await setChar(page, casterEdn);
    await toggles(page, true);
    await openPanel(page);
    for (const th of ['dark', 'light']) {
      await theme(page, th + '-theme');
      // everyone: seal A, the card closed (its usual state after the first visit); patrons: seal C, no card
      for (const [v, lab] of [['mark', 'flat'], ['gradmark', 'grad']]) {
        await apply(page, { ...W4, bg: v, card: 'c6c' });
        await markOk(page, `A ${lab} ${th}`, v === 'gradmark' ? 12 : 4); const wa = await warmStats(page);
        await collapseCheck(page, true, `everyone ${lab} 1857 ${th}`);
        await shot(page, `ev-${lab}-desktop-${th}.png`);
        await apply(page, { ...W4, bg: v + 'C' });
        await markOk(page, `C ${lab} ${th}`, v === 'gradmark' ? 12 : 4); const wc = await warmStats(page);
        log(`  ${wc - wa >= 3 ? 'PASS' : 'FAIL'}  patron seal C shows its gold ring ${lab} ${th} (red minus blue ${wc} vs A's ${wa})`);
        await noCard(page);
        await shot(page, `pat-${lab}-desktop-${th}.png`);
        if (MARK_C2 && v === 'gradmark') {
          await apply(page, { ...W4, bg: 'gradmarkC2' }); const w2 = await warmStats(page);
          log(`  ${w2 - wa >= 3 ? 'PASS' : 'FAIL'}  patron seal C2 shows its gold ring ${lab} ${th} (red minus blue ${w2} vs A's ${wa})`);
          await shot(page, `pat2-${lab}-desktop-${th}.png`);
        }
      }
      // the card itself: open (first visit), closed with the chevron, and open again
      await apply(page, { ...W4, card: 'c6' });
      await collapseCheck(page, false, `open 1857 ${th}`); await peekCheck(page, `card6 open 1857 ${th}`); await cardCheck(page, 'c6', `1857 ${th}`);
      if (th === 'dark') await collapseSelfTest(page, false);
      await cardShot(page, 'c6', `card6-open-1857-${th}.png`);
      await popShot(page, 2, `card6 click 1857 ${th}`, th === 'dark' ? `card6-pop-1857-${th}.png` : null);
      await toggle(page); await collapseCheck(page, true, `closed by click 1857 ${th}`);
      if (th === 'dark') await collapseSelfTest(page, true);
      await cardShot(page, 'c6', `card6-closed-1857-${th}.png`);
      await toggle(page); await collapseCheck(page, false, `reopened 1857 ${th}`);
    }
    await theme(page, 'dark-theme');
    for (const w of [1440, 1024]) {
      await page.setViewportSize({ width: w, height: 800 });
      await apply(page, { ...W4, card: 'c6c' }); await collapseCheck(page, true, `@${w}`); await noOverflow(page, `c6 closed @${w}`);
      await toggle(page); await collapseCheck(page, false, `opened @${w}`); await peekCheck(page, `card6 @${w}`); await noOverflow(page, `c6 open @${w}`);
    }
    await restore(page); await ev(page, `[${C}hide-options]`);
    for (const [name, vp] of [['phone', { width: 390, height: 844 }], ['fold', { width: 344, height: 882 }]]) {
      const ctx = await mk(vp, 2, true); const p = await ctx.newPage();
      p.on('pageerror', e => log('  pageerror', String(e).slice(0, 200)));
      await loadBuilder(p); await setChar(p, casterEdn); await toggles(p); await openPanel(p);
      await theme(p, 'dark-theme');
      const pw = vp.width;
      await apply(p, { card: 'c6c', bg: 'gradmark' }); await collapseCheck(p, true, `@${pw}`); await noOverflow(p, `c6 closed @${pw}`);
      if (name === 'phone') { await markOk(p, `A phone`, 4); await shot(p, `ev-grad-phone-dark.png`); }
      await cardShot(p, 'c6', `card6-closed-${pw}-dark.png`);
      await toggle(p, 'tap'); await collapseCheck(p, false, `tapped open @${pw}`); await peekCheck(p, `card6 @${pw}`); await cardCheck(p, 'c6', pw); await noOverflow(p, `c6 open @${pw}`);
      if (name === 'phone') await cardShot(p, 'c6', `card6-open-${pw}-dark.png`);
      await popShot(p, 1, `card6 tap @${pw}`, null, 'tap');
      await toggle(p, 'tap'); await collapseCheck(p, true, `tapped closed @${pw}`);
      if (name === 'phone') { await apply(p, { bg: 'gradmarkC' }); await markOk(p, `C phone`, 4); await noCard(p); await shot(p, `pat-grad-phone-dark.png`); if (MARK_C2) { await apply(p, { bg: 'gradmarkC2' }); await shot(p, `pat2-grad-phone-dark.png`); } }
      await ctx.close();
    }
  } catch (e) { log('FATAL', e && e.stack || e); process.exitCode = 1; }
  await browser.close();
})();
