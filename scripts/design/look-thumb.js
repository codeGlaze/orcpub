// Writes a thumbnail of at most 600px (longest side) of each image given, into a look/ folder beside
// it, for a deliberate look by eye: the image-read guard (.claude/hooks/image-read-guard.sh) refuses
// full shots and lets look/ through. A crop: --crop x,y,w,h in the image's own pixels. Run from a
// code worktree (Playwright's Chromium, no ImageMagick needed):
//   NODE_PATH=$PWD/scripts/e2e/node_modules node <agents>/scripts/design/look-thumb.js [--crop x,y,w,h] <png>...
// Prints each thumbnail's path. Skill: screenshots.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const MAX = 600;

/** Parses argv into { crop: [x,y,w,h] | null, files: [...] }. */
function parseArgs(argv) {
  const out = { crop: null, files: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--crop') out.crop = argv[++i].split(',').map(Number);
    else out.files.push(argv[i]);
  }
  return out;
}

/** Finds a Chrome to launch: the repo's finder when run from a code worktree, else Playwright's own. */
function chromePath() {
  try { return require(path.join(process.cwd(), 'test/browser/lib/find-chrome')).findChrome(); } catch (e) { return undefined; }
}

(async () => {
  const { crop, files } = parseArgs(process.argv.slice(2));
  if (!files.length) { console.error('usage: look-thumb.js [--crop x,y,w,h] <image>...'); process.exit(2); }
  const browser = await chromium.launch({ executablePath: chromePath() });
  const page = await browser.newPage();
  for (const file of files) {
    const abs = path.resolve(file);
    const type = /\.jpe?g$/i.test(abs) ? 'jpeg' : /\.webp$/i.test(abs) ? 'webp' : 'png';
    const src = `data:image/${type};base64,${fs.readFileSync(abs).toString('base64')}`;
    const [w, h] = await page.evaluate(async (s) => {
      const im = new Image(); im.src = s; await im.decode(); return [im.naturalWidth, im.naturalHeight];
    }, src);
    const [cx, cy, cw, ch] = crop || [0, 0, w, h];
    const scale = Math.min(1, MAX / Math.max(cw, ch));
    const tw = Math.max(1, Math.round(cw * scale)), th = Math.max(1, Math.round(ch * scale));
    await page.setViewportSize({ width: tw, height: th });
    await page.setContent(`<body style="margin:0"><div style="width:${tw}px;height:${th}px;overflow:hidden;position:relative">
      <img src="${src}" style="position:absolute;left:${-cx * scale}px;top:${-cy * scale}px;width:${w * scale}px;height:${h * scale}px"></div></body>`);
    await page.waitForFunction(() => document.images[0].complete);
    const dir = path.join(path.dirname(abs), 'look');
    fs.mkdirSync(dir, { recursive: true });
    const out = path.join(dir, path.basename(abs).replace(/\.\w+$/, '') + (crop ? `-crop-${cx}-${cy}` : '') + '.png');
    await page.screenshot({ path: out, clip: { x: 0, y: 0, width: tw, height: th } });
    console.log(`${out} (${tw}x${th} from ${w}x${h})`);
  }
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
