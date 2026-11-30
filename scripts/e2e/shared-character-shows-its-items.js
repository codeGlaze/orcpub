// Needs: dev bundle (reads the app's internals, which a production bundle compiles away).
// Does a character that uses its owner's custom items show them to someone else?
//
//   ./scripts/e2e/run.sh shared-character-shows-its-items.js
//
// e2e-boot seeds a fighter owned by kaylee with one of her custom items equipped and prints its
// id; run.sh passes that on as E2E_CHARACTER_ID. The page is opened three times: logged out, as
// zoe, and as kaylee. The server sends the equipped item with the character, so each viewer should
// see it in the Equipment tab's Other Magic Items table. For logged-out and zoe it comes from the
// copy kept for that character; kaylee's comes from her own list, and no copy is kept for her.
// Then kaylee renames the item in the item builder and the three views run again: the item was
// stored with no identity name, so that save freezes its old name and the character keeps it
// (plan-item-stable-identity.md).
const { chromium } = require('playwright');
const itemBuilder = require('../../test/browser/places/item_builder');

const BASE = process.env.E2E_BASE || 'http://localhost:8890';
const ID = process.env.E2E_CHARACTER_ID;
const EXECUTABLE = process.env.E2E_CHROMIUM || undefined;
const ITEM = 'Kaylee Seeded Alpha';
const RENAMED = 'Kaylee Renamed Alpha';

// A context whose pages skip the cookie banner and What's New panel, which would take the clicks.
async function quietContext(browser) {
  const ctx = await browser.newContext();
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('orcpub:no-cookie-banner', '1');
      localStorage.setItem('whats-new-seen', JSON.stringify('long-rest-update-2026-r2'));
    } catch (e) {}
  });
  return ctx;
}

// Signs `page` in as `who` ({user, pass}).
async function signIn(page, who) {
  await page.goto(`${BASE}/pages/login-page`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input');
  await page.locator('input').nth(0).fill(who.user);
  await page.locator('input').nth(1).fill(who.pass);
  await page.locator('button.form-button').click();
  await page.waitForTimeout(3500);
}

// Signed in as kaylee, opens her item named `from` in the item builder, renames it `to` and saves.
// Returns the save's HTTP status, or a string saying why it could not get that far.
async function rename(browser, from, to) {
  const ctx = await quietContext(browser);
  const page = await ctx.newPage();
  try {
    await signIn(page, { user: 'kaylee', pass: 'serenity99' });
    await page.goto(`${BASE}/pages/dnd/5e/magic-item-builder`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => { try { return !!re_frame.core.dispatch_sync; } catch (e) { return false; } },
                               null, { timeout: 60000 });
    // her item list arrives after the page starts; wait for the item to be in it
    await page.waitForFunction(from => {
      const c = cljs.core, rd = cljs.reader.read_string, mi = 'orcpub.dnd.e5.magic-items';
      const items = c.get(c.deref(re_frame.db.app_db), rd(`:${mi}/custom-items`));
      return !!c.first(c.filter(i => c.get(i, rd(`:${mi}/name`)) === from, items));
    }, from, { timeout: 30000 }).catch(() => {});
    const found = await page.evaluate(from => {
      const c = cljs.core, rd = cljs.reader.read_string, mi = 'orcpub.dnd.e5.magic-items';
      const items = c.get(c.deref(re_frame.db.app_db), rd(`:${mi}/custom-items`));
      const item = c.first(c.filter(i => c.get(i, rd(`:${mi}/name`)) === from, items));
      if (item) re_frame.core.dispatch_sync(c.vector(rd(`:${mi}/edit-custom-item`), item));
      return !!item;
    }, from);
    if (!found) return `no item named "${from}" in her list`;
    await itemBuilder.itemName(page).fill(to, { timeout: 20000 });
    await page.waitForTimeout(800);
    const reply = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname === '/dnd/5e/items',
                                       { timeout: 30000 });
    await itemBuilder.saveItem(page).click({ timeout: 10000 });
    return (await reply).status();
  } catch (e) {
    return String(e.message).split('\n')[0];
  } finally {
    await ctx.close();
  }
}

const kept = (page, id) => page.evaluate(id => {
  const c = window.cljs.core, s = window.re_frame.db.app_db.state;
  const nameKw = c.keyword('orcpub.dnd.e5.magic-items', 'name');
  const names = items => (items == null ? [] : c.clj__GT_js(c.vec(c.map(i => c.get(i, nameKw), items))));
  const overlay = c.deref(window.re_frame.core.subscribe(
    c.PersistentVector.fromArray([c.keyword('orcpub.dnd.e5.magic-items', 'shared-custom-items')], true)));
  return {
    keptForThisCharacter: names(c.get(c.get(s, c.keyword(null, 'character-custom-items')), parseInt(id))),
    overlay: names(overlay),
  };
}, id);

async function view(browser, who, item) {
  const ctx = await quietContext(browser);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  let read = null;
  page.on('response', async r => {
    if (new URL(r.url()).pathname !== `/dnd/5e/characters/${ID}`) return;
    try {
      const body = await r.text();
      read = { status: r.status(), carriesItem: body.includes(item), carriesEmail: body.includes('@example.com') };
    } catch (e) {}
  });
  if (who) await signIn(page, who);
  await page.goto(`${BASE}/pages/dnd/5e/characters/${ID}`, { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForTimeout(4000);
  const state = await kept(page, ID);
  // The tab labels are lowercase text styled as capitals; switch the way the tab's click does.
  await page.evaluate(() => {
    const c = window.cljs.core;
    window.re_frame.core.dispatch(c.PersistentVector.fromArray(
      [c.keyword('orcpub.dnd.e5.character', 'set-selected-display-tab'), 'equipment'], true));
  });
  await page.waitForTimeout(2000);
  const table = page.locator('tbody.other-magic-items');
  const tableText = (await table.count()) ? (await table.first().innerText()).replace(/\s+/g, ' ') : '';
  await ctx.close();
  return { name: who ? who.user : 'logged out', item, read, tableText, errors, ...state };
}

(async () => {
  if (!ID) {
    console.error('No E2E_CHARACTER_ID: run this through scripts/e2e/run.sh, which reads it from e2e-boot.');
    process.exit(2);
  }
  const browser = await chromium.launch({ executablePath: EXECUTABLE });
  const views = async item => [
    await view(browser, null, item),
    await view(browser, { user: 'zoe', pass: 'washburne7' }, item),
    await view(browser, { user: 'kaylee', pass: 'serenity99' }, item),
  ];
  const results = await views(ITEM);
  const renamed = await rename(browser, ITEM, RENAMED);
  const after = await views(RENAMED);
  await browser.close();

  let failures = 0;
  const check = (ok, label, detail) => {
    if (!ok) failures++;
    console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? '  -- ' + detail : ''}`);
  };
  for (const r of [...results, null, ...after]) {
    if (r === null) {
      console.log(`\nkaylee renames "${ITEM}" to "${RENAMED}" in the item builder:`);
      check(renamed === 200, 'the rename saved', String(renamed));
      continue;
    }
    console.log(`\n${r.name}, item "${r.item}":`);
    check(r.read && r.read.status === 200, 'the character read succeeded');
    check(r.read && r.read.carriesItem, 'the character read carried the equipped item');
    check(r.read && !r.read.carriesEmail, 'the character read carried no email address');
    check(r.tableText.includes(r.item), "the item is in the sheet's Other Magic Items table", r.tableText);
    check(r.errors.length === 0, 'no uncaught page errors', r.errors.join(' | '));
    if (r.name === 'kaylee') {
      check(r.keptForThisCharacter.length === 0, 'her own character keeps no server copy', JSON.stringify(r.keptForThisCharacter));
    } else {
      check(JSON.stringify(r.keptForThisCharacter) === JSON.stringify([r.item]), 'the item is kept for this character', JSON.stringify(r.keptForThisCharacter));
      check(r.overlay.includes(r.item), "the item is in the sheet's overlay", JSON.stringify(r.overlay));
    }
  }
  console.log(failures ? `\nFAILURES: ${failures}` : '\nall checks passed');
  process.exit(failures ? 1 : 0);
})();
