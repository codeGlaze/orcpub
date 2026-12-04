// Needs: dev bundle (reads the app's internals, which a production bundle compiles away).
// Does a custom weapon saved to an account stay on a character after it is renamed?
//
// Signed in as kaylee: save a custom weapon (a longsword, +2 to hit, +1 damage) from the item
// builder, equip it on a saved character, rename it twice in the item builder (saving each time),
// reload the character's sheet and look in the Combat tab's Weapons table. The weapon must still
// be there under its new name, its bonuses measured against a plain Longsword in the same table.
// The character stores the item's key, so a rename that changed the key would drop the weapon off
// the sheet (plan-item-stable-identity.md, step 4).
//
// Needs:     server (`./scripts/e2e/run.sh test/browser/item_rename_keeps_equipped_e2e.js`). Login.
// Runs in:   ~60s.
const { chromium } = require('playwright');
const { findChrome } = require('./lib/find-chrome');
const { BASE, checker, quietOverlays, topLevelId, SetupFailed } = require('./lib/toolbox');
const { login } = require('../../scripts/e2e/lib');
const itemBuilder = require('./places/item_builder');
const sheet = require('./places/sheet');
const weapons = require('./places/weapons');

const NAMES = ['Stormvein Edge', 'Stormvein Blade', 'Tempest Fang'];
const MI = 'orcpub.dnd.e5.magic-items';
const { check, attempt, must, watch, finish } = checker();

/**
 * Waits until the app's re-frame is loaded on `page`.
 * @param {import('playwright').Page} page
 * @returns {Promise<void>}
 */
const appReady = page => page.waitForFunction(
  () => { try { return !!re_frame.core.dispatch_sync; } catch (e) { return false; } }, null, { timeout: 60000 });

/**
 * Dispatches the EDN event `ednEvent` synchronously on `page`.
 * @param {import('playwright').Page} page
 * @param {string} ednEvent
 * @returns {Promise<void>}
 */
const dispatch = (page, ednEvent) => page.evaluate(e => re_frame.core.dispatch_sync(cljs.reader.read_string(e)), ednEvent);

/**
 * Types `name` into the open item builder's Item Name field, presses Save Item and waits for the
 * server's reply. Throws unless the reply is 200.
 * @param {import('playwright').Page} page
 * @param {string} name
 * @returns {Promise<void>}
 */
async function saveAs(page, name) {
  await itemBuilder.itemName(page).fill(name, { timeout: 20000 });
  await page.waitForTimeout(800);
  const reply = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname === '/dnd/5e/items',
                                     { timeout: 30000 });
  await itemBuilder.saveItem(page).click({ timeout: 10000 });
  const status = (await reply).status();
  if (status !== 200) throw new Error(`saving "${name}" answered ${status}`);
  await page.waitForTimeout(1000);
}

/**
 * Opens the account's custom item with database id `id` in the item builder, as My Items' edit
 * does, and returns its display name. Throws when the account's list has no item with that id.
 * @param {import('playwright').Page} page
 * @param {number} id
 * @returns {Promise<string>}
 */
async function editItem(page, id) {
  await page.goto(`${BASE}/pages/dnd/5e/magic-item-builder`, { waitUntil: 'domcontentloaded' });
  await appReady(page);
  // the account's list arrives after the page starts; wait for this item to be in it
  await page.waitForFunction(([mi, id]) => {
    const c = cljs.core, rd = cljs.reader.read_string;
    const items = c.get(c.deref(re_frame.db.app_db), rd(`:${mi}/custom-items`));
    return !!c.first(c.filter(i => c.get(i, rd(':db/id')) === id, items));
  }, [MI, id], { timeout: 30000 }).catch(() => {});
  const name = await page.evaluate(([mi, id]) => {
    const c = cljs.core, rd = cljs.reader.read_string;
    const items = c.get(c.deref(re_frame.db.app_db), rd(`:${mi}/custom-items`));
    const item = c.first(c.filter(i => c.get(i, rd(':db/id')) === id, items));
    if (item) re_frame.core.dispatch_sync(c.vector(rd(`:${mi}/edit-custom-item`), item));
    return item ? c.get(item, rd(`:${mi}/name`)) : null;
  }, [MI, id]);
  if (name === null) throw new Error(`no custom item with id ${id} in the account's list`);
  await itemBuilder.itemName(page).waitFor({ timeout: 20000 });
  return name;
}

/**
 * The :db/id of the item the open item builder holds, or null when it has none (never saved).
 * @param {import('playwright').Page} page
 * @returns {Promise<number|null>}
 */
const builderItemId = page => page.evaluate(mi => {
  const c = cljs.core, rd = cljs.reader.read_string;
  return c.get(c.get(c.deref(re_frame.db.app_db), rd(`:${mi}/builder-item`)), rd(':db/id')) || null;
}, MI);

/**
 * The magic weapon picks stored on loaded character `id`, as {key, quantity, equipped} rows.
 * @param {import('playwright').Page} page
 * @param {string} id
 * @returns {Promise<Array<{key: string, quantity: number, equipped: boolean}>>}
 */
const storedWeaponPicks = (page, id) => page.evaluate(id => {
  const c = cljs.core, rd = cljs.reader.read_string;
  const picks = c.get_in(c.deref(re_frame.db.app_db),
    c.vector(rd(':orcpub.dnd.e5.character/character-map'), parseInt(id, 10), rd(':orcpub.entity/options'), rd(':magic-weapons')));
  const value = p => c.get(p, rd(':orcpub.entity/value'));
  return c.clj__GT_js(c.vec(c.map(p => c.js_obj('key', c.name(c.get(p, rd(':orcpub.entity/key'))),
    'quantity', c.get(value(p), rd(':orcpub.dnd.e5.character.equipment/quantity')),
    'equipped', c.get(value(p), rd(':orcpub.dnd.e5.character.equipment/equipped?'))), picks || c.PersistentVector.EMPTY)));
}, id);

/**
 * The first signed number in the to-hit tile of the Weapons table row named `name`, and the
 * number added to that row's damage dice (0 when none).
 * @param {import('playwright').Page} page
 * @param {string} name
 * @returns {Promise<{hit: number, damage: number, text: string}>}
 */
async function bonuses(page, name) {
  const row = weapons.row(page, name).first();
  const hitText = await weapons.hitTile(row).innerText({ timeout: 10000 });
  const dmgText = await weapons.damageTile(row).innerText({ timeout: 10000 });
  const hit = /([+-]\d+)/.exec(hitText);
  const dmg = /\d+d\d+\s*([+-]\s*\d+)?/.exec(dmgText);
  return { hit: hit ? parseInt(hit[1], 10) : NaN,
           damage: dmg ? parseInt((dmg[1] || '0').replace(/\s/g, ''), 10) : NaN,
           text: `${hitText.trim()} / ${dmgText.trim()}`.replace(/\s+/g, ' ') };
}

/**
 * Opens saved character `id`'s sheet on its Combat tab and waits for the Weapons table.
 * @param {import('playwright').Page} page
 * @param {string} id
 * @returns {Promise<void>}
 */
async function openCombat(page, id) {
  await page.goto(`${BASE}/pages/dnd/5e/characters/${id}`, { waitUntil: 'networkidle', timeout: 120000 });
  await appReady(page);
  await sheet.sectionTab(page, 'Combat').first().click({ timeout: 30000 });
  await weapons.section(page).first().waitFor({ timeout: 30000 });
  await weapons.row(page, 'Longsword').first().waitFor({ timeout: 30000 });
}

(async () => {
  const browser = await chromium.launch({ executablePath: findChrome() });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await quietOverlays(ctx);
  const page = await ctx.newPage();
  watch(page, 'signed-in page');
  try {
    await must('sign in as kaylee', () => login(page, 'kaylee', 'serenity99'));

    // 1. the custom weapon, saved to the account from the item builder
    let key, itemId;
    await must('save the custom weapon from the item builder', async () => {
      await page.goto(`${BASE}/pages/dnd/5e/magic-item-builder`, { waitUntil: 'domcontentloaded' });
      await appReady(page);
      await dispatch(page, `[:${MI}/set-item {:${MI}/name "" :${MI}/type :weapon :${MI}/rarity :rare`
        + ` :${MI}/subtypes #{:longsword} :${MI}/magical-attack-bonus 2 :${MI}/magical-damage-bonus 1`
        + ` :${MI}/description "A longsword that keeps its place on a sheet."}]`);
      await saveAs(page, NAMES[0]);
      key = await page.evaluate(mi => {
        const c = cljs.core, rd = cljs.reader.read_string;
        const item = c.get(c.deref(re_frame.db.app_db), rd(`:${mi}/builder-item`));
        if (!c.get(item, rd(':db/id'))) return null;
        const expanded = orcpub.dnd.e5.magic_items.expand_magic_items(c.vector(item));
        return c.count(expanded) === 1 ? c.name(c.get(c.first(expanded), rd(':key'))) : null;
      }, MI);
      if (!key) throw new Error('the saved item has no id, or expands to more than one weapon');
      itemId = await builderItemId(page);
    });

    // 2. a saved character carrying it equipped, beside a plain Longsword to measure against
    let id;
    await must('save a character with the weapon equipped', async () => {
      await page.goto(`${BASE}/pages/dnd/5e/character-builder`, { waitUntil: 'domcontentloaded' });
      await appReady(page);
      const se = 'orcpub.entity.strict', ce = 'orcpub.dnd.e5.character', eq = 'orcpub.dnd.e5.character.equipment';
      const carried = k => `{:${se}/key :${k} :${se}/map-value {:${eq}/quantity 1 :${eq}/equipped? true}}`;
      const strict = `{:${se}/summary {:${ce}/character-name "Ione Rename" :${ce}/classes [{:${ce}/class-name "Fighter" :${ce}/level 1}]}`
        + ` :${se}/selections [{:${se}/key :ability-scores :${se}/option {:${se}/key :standard-scores`
        + ` :${se}/map-value {:${ce}/str 15 :${ce}/dex 14 :${ce}/con 13 :${ce}/int 12 :${ce}/wis 10 :${ce}/cha 8}}}`
        + ` {:${se}/key :class :${se}/options [{:${se}/key :fighter :${se}/selections [{:${se}/key :levels :${se}/options [{:${se}/key :level-1}]}]}]}`
        + ` {:${se}/key :weapons :${se}/options [${carried('longsword')}]}`
        + ` {:${se}/key :magic-weapons :${se}/options [${carried(key)}]}]}`;
      await page.evaluate(s => re_frame.core.dispatch_sync(cljs.core.vector(
        cljs.reader.read_string(':orcpub.dnd.e5.character/open-character'),
        orcpub.dnd.e5.character.from_strict(cljs.reader.read_string(s)))), strict);
      await page.waitForTimeout(2000);
      const reply = page.waitForResponse(r => r.request().method() === 'POST' && new URL(r.url()).pathname === '/dnd/5e/characters',
                                         { timeout: 30000 });
      await page.evaluate(() => re_frame.core.dispatch(cljs.core.vector(cljs.reader.read_string(':save-character'),
        cljs.core.deref(re_frame.core.subscribe(cljs.core.vector(cljs.reader.read_string(':built-character')))))));
      const r = await reply;
      if (r.status() !== 200) throw new Error(`saving the character answered ${r.status()}`);
      id = topLevelId(await r.text());
      if (!id) throw new Error('the save reply carried no character id');
    });

    await must('open the saved character on its Combat tab', () => openCombat(page, id));
    const before = await bonuses(page, NAMES[0]).catch(() => null);
    const plainBefore = await bonuses(page, 'Longsword');
    check('before any rename the weapon is on the sheet, +2 to hit and +1 damage over a plain Longsword',
          !!before && before.hit - plainBefore.hit === 2 && before.damage - plainBefore.damage === 1,
          `${before && before.text} vs ${plainBefore.text}`);

    // 3. two renames in the item builder, each saved
    for (const [from, to] of [[NAMES[0], NAMES[1]], [NAMES[1], NAMES[2]]]) {
      await must(`rename "${from}" to "${to}" in the item builder and save`, async () => {
        const opened = await editItem(page, itemId);
        if (opened !== from) throw new Error(`item ${itemId} is named "${opened}", not "${from}"`);
        await saveAs(page, to);
      });
      const savedId = await builderItemId(page);
      check(`renaming to "${to}" saved the same item, not a new one`, savedId === itemId, `${savedId} vs ${itemId}`);
    }

    // 4. reload the sheet
    await must('reload the character\'s sheet on its Combat tab', async () => {
      await openCombat(page, id);
      await page.reload({ waitUntil: 'networkidle', timeout: 120000 });
      await appReady(page);
      await sheet.sectionTab(page, 'Combat').first().click({ timeout: 30000 });
      await weapons.row(page, 'Longsword').first().waitFor({ timeout: 30000 });
    });
    const row = weapons.row(page, NAMES[2]);
    const equipped = await row.first().waitFor({ timeout: 10000 }).then(() => true, () => false);
    check('still equipped: the weapon is in the Weapons table under its new name', equipped,
          equipped ? '' : `rows: ${(await page.locator(weapons.parts.name).allInnerTexts()).join(', ')}`);
    check('no row carries either old name',
          await weapons.row(page, NAMES[0]).count() === 0 && await weapons.row(page, NAMES[1]).count() === 0);
    const after = await bonuses(page, NAMES[2]).catch(() => null);
    const plain = await bonuses(page, 'Longsword');
    check('its attack bonus still applies: +2 to hit over a plain Longsword', !!after && after.hit - plain.hit === 2,
          `${after ? after.text : 'no row'} vs ${plain.text}`);
    check('its damage bonus still applies: +1 damage over a plain Longsword', !!after && after.damage - plain.damage === 1,
          `${after ? after.text : 'no row'} vs ${plain.text}`);
    const picks = await storedWeaponPicks(page, id);
    check('the character still stores its original pick, one, equipped',
          picks.length === 1 && picks[0].key === key && picks[0].quantity === 1 && picks[0].equipped === true,
          JSON.stringify(picks));
  } catch (e) {
    if (!(e instanceof SetupFailed)) await attempt('finish the journey', () => Promise.reject(e));
  }
  await browser.close();
  process.exit(finish());
})().catch(e => { console.error(e); process.exit(2); });
