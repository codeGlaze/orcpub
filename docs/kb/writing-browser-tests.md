# Writing a browser test: the checklist

Read this before writing or changing anything in `test/browser/*_e2e.js` or a screenshot probe.
Each rule below cost a session real time. They come from `feature/weapons-table` (2026-10-17 to
-19) unless marked otherwise. How the runner itself works is in [e2e-runner.md](e2e-runner.md);
keeping runs fast is in [fast-browser-probes.md](fast-browser-probes.md).

## Start from a working test

Copy `test/browser/weapons_table_e2e.js` (phone, dark and light, data swaps, menus) or
`test/browser/srd_equipment_e2e.js` (desktop, smallest). Both already load a character, open the
sheet, report `PASS`/`FAIL` lines and exit non-zero on a failure, which is what the runner needs.

## 1. Load the character with the app's own event, not by clicking the builder

Clicking through the builder costs a minute and breaks when a label changes. With
`// Needs: dev bundle` on the first line, dispatch the strict character directly (copy `load` from
either test above):

```js
re_frame.core.dispatch_sync(cljs.core.PersistentVector.fromArray(
  [rd(':set-character'), orcpub.dnd.e5.character.from_strict(rd(strict))], true));
```

Click through the builder only when the builder is what you are testing.

## 2. Check after the page has changed, never right after the action

A click, key or dispatch re-renders on the next frame. `innerText()` or `count()` straight after
it reads the old page and fails at random. Wait for the change you expect:

```js
const shows = (loc, text) => loc.filter({ hasText: text }).waitFor({ timeout: 5000 })
  .then(() => true, () => false);
check('Ablaze adds +2d6', await shows(tile, '+2d6'));
// gone:  loc.waitFor({ state: 'detached', timeout: 5000 })
```

This was the commonest failure on the weapons branch, six times. A check that fails once and
passes on a rerun is this, not a flaky app.

## 3. A missing control is a FAIL, never a crash

A step that throws (a 30s click timeout, `getAttribute` on nothing) ends the run with exit 2,
and every check after it never runs. One broken control then hides the rest. Give every step a
short timeout and turn a miss into a named failure:

```js
await btn.click({ timeout: 5000 }).catch(() => {});
check('it says menu', await plus.getAttribute('aria-haspopup', { timeout: 3000 }).catch(() => null) === 'menu');
```

## 4. A phone is not a narrow desktop window

The app decides phone or desktop partly from the user agent (`:device-type`, `user_agent.cljs`).
A 390px desktop context gets desktop behaviour: ctrl/shift tooltips around every roll button, and
a weapons table that overflowed by 34px when a phone's did not.

```js
browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true,
  hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) ...' });
```

On a phone the sheet has no "combat" text tab: click Details, then the icon tab whose HTML holds
`sword-clash` (see `weapons_table_e2e.js`).

## 5. With no saved character, send one update at a time

On the builder's unsaved character (`id` nil), sheet events go through `update-character-fx`
(`events.cljs`), which queues a `:set-character` built from the character as it was. Two such
events back to back (wield main hand, then off hand) lose the first. Dispatch one, wait for its
effect (rule 2), then the next.

**Seen again 2026-10-23 (`item_charges_e2e.js`):** three charge spends from the + menu in a row on an
unsaved character ended at 6/10 instead of 3/10; waiting for each count to show before the next pick
fixed it. A menu read straight after opening it also failed once in four runs; wait for its rows.

**And the reverse (2026-10-23/24):** a check that waits for a value the page *already shows* passes
before the change it tests has landed. Undo checks in `rest_box_e2e.js` and `item_casting_e2e.js`
passed with Undo broken, because the count still read the old number. First wait for the action's
own result (the cast's 3/7), then for the undone value.

## 6. Standing in for data the branch does not have yet

To test UI that only appears with data from another line (Weapon Mastery from the 5.5 line):

- **Do not call `clear_subscription_cache_BANG_`.** It disposes the live subscriptions, so the
  view stops re-rendering at all and keeps showing the old data. Proven 2026-10-19.
- **`reg_sub` a stand-in only for subscriptions the view uses alone, then remount it.** The sheet
  keys each tab's view by tab name (`views.cljs`, `character-display`): switching with
  `[:orcpub.dnd.e5.character/set-selected-display-tab "summary"]` then `"combat"` (and checking the
  tab really changed) disposes the view's own subscriptions and rebuilds them with the stand-in.
  Proven: the table detaches and returns.
- **Never stand in for a shared subscription** such as `::mi/all-weapons-map`. Other parts of the
  page (the builder's pickers) keep it alive, so the remounted view gets the old cached value back.
  Put made-up content in through the app's own data instead: a custom item flows into the weapons
  map the normal way. Proven 2026-10-19 (`weapons_table_e2e.js`, Weapon Mastery):

```js
rf.dispatch_sync(rd(`[:orcpub.dnd.e5.magic-items/set-custom-items
  [{:db/id 900001 :orcpub.dnd.e5.magic-items/name "Test Blade" :orcpub.dnd.e5.magic-items/type :weapon
    :orcpub.dnd.e5.magic-items/item-subtype :longsword :orcpub.dnd.e5.weapons/mastery :topple}]]`));
// then load a character carrying :test-blade (its key is the name, kebab-cased)
```

## 7. Run on your own port

`./scripts/e2e/run.sh` serves on 8890. Another worktree's server there makes yours refuse to
start, or worse, a test you run by hand checks someone else's code. Use
`E2E_PORT=8897 ./scripts/e2e/run.sh test/browser/<name>.js`. A script outside `scripts/e2e/`
finds that folder's Playwright through the root `node_modules` link `agent-setup.sh` makes
([worktree-tools.md](worktree-tools.md)).

## 8. Prove each check can fail, and keep it affordable

AGENTS.md requires every check to be seen failing first. A browser run is 3 to 4 minutes, so:

- Break the code, not the test: replace one exact string in the source with a script that
  asserts it matched once, run, and copy the file back. Confirm with `cmp` that it is restored.
- Breaks that hit different checks can share a run. Each must fail its own check by name; if a
  break also takes down other checks, run it alone.
- A break that fails nothing means the check is weak, not that the code is right. The pulse test
  "touching it stops the pulse" passed with the stop broken, because touching 2H also ends the
  pulse; it now touches the already-chosen 1H.
- Break checks one claim at a time: a check that leans on another fix (keyboard switch -> adding box)
  passes for the wrong reason when both are broken.
- Fail-first in batches works well: 3 builds, breaks chosen so cascades are predictable; make
  clicks that depend on a broken feature `.catch(() => {})` with a 5 s timeout so a break shows as FAIL,
  not a 30 s crash.
- A test that only checks new behaviour can pass against old code for the wrong reason (patron-credits
  `:patreon?` was false before because the link was empty): pick the break that isolates the claim.

## 10. A real die can make a check fail 1 run in 20

The weapons sheet rolls real dice. A check that expects "Damage" fails on a natural 20, which labels
it "Critical damage"; it looked like a race until the cause was found (2026-10-21). Accept every
outcome the dice allow, or set the result first.

## 9. Screenshots for review

- Hide sticky and fixed bars before a full-page capture, or the builder header is painted across
  the middle of the image. `weapons-rows-shots.js` in `scripts/design/` does this.
- Close menus before the next click: an open menu's backdrop catches the next click outside it.
- Measure before sending (fits 390px, headings within 2px, nothing clipped, 44px tap targets),
  then look at the image yourself.

## More traps

- **Playwright symlink.** A worktree's `scripts/e2e/node_modules` can be a symlink into another
  worktree. When that worktree is removed, "playwright is not installed" appears: run
  `scripts/agent-setup.sh`, which replaces a dangling link with the shared install
  ([worktree-tools.md](worktree-tools.md)).
- **Dump app-db before guessing.** Before guessing at a browser failure, dump app-db from a copy of
  the suite run against the dev bundle (`// Needs: dev bundle` header, in a scratchpad copy).
- **Renaming a button breaks suites that click it by name.** Grep `test/browser/` and `scripts/e2e/`
  for the old label first.
- **`^number` type hints break `.cljc` on the JVM:** wrap them in `#?(:cljs ...)`.
- **A view test that opens a row one way passes vacuously on code that opens it another:** set state
  both ways (by key and by name).
- **Prod builds rename functions:** profile with `:pseudo-names`.
- **A count that changes after clearing a filter with nothing loading is a rendering bug.**
- **`dev/scale_orcbrew_pack.clj` clones keep every name,** which exposed the ghost rows.

## Notes folded from the PDF export and player-UI work (2026-11)

- My Content URL is `/dnd/5e/my-content` (no `/pages`); sections start collapsed ("expand" links).
- Renaming a button breaks the browser suites that click it by name: grep `test/browser/` and
  `scripts/e2e/` for the old label (and `.pl-launcher`-style classes) before the full run.
- Trap: the e2e server serves the prebuilt resources/public (js/compiled + css/compiled); after a code change run `lein garden once` and `lein fig:build` (server stopped) or the browser sees the old build. A running old build doubles as the fail-first break run.
- Trap: sheet autosave fires 7.5 s after the last edit (`autosave_fx.cljs` `throttled-save-timeout 7500`). A browser probe that reloads sooner loses the edit and looks like a lost-save bug. Wait for the POST to `/dnd/5e/characters`, not a fixed delay. The builder's Save is an icon button (character_builder.cljs ~2569); `[title="Save"]` doesn't find it.
- (2026-11-26) character-rescue browser suites before its PR. Owner correction and traps:
  - Owner: "Did you ever reference the KB?" Search `docs/kb/character-rescue.md` (and the KB) BEFORE calling a browser failure unexplained; it named `index.clj load-rescue` and the boot flag at once.
  - Three failures in a row were the tests, not the app: suites calling `dbAt` without `// Needs: dev bundle` run on prod and die on `cljs.core.get_in`; a faked 409 regex without `/g` renamed only the summary's name; `route('**/js/compiled/orcpub.js')` misses the `?v=` stamped bundle (use `APP_BUNDLE` in test/e2e/lib.js). Probe the live page before guessing; two of my guesses were wrong.
  - `scripts/e2e/server.sh stop` reads E2E_PORT for its pidfile; without it, it targets :8890's pidfile and leaves :8893 running, which blocks the next run.sh ("something already answers").
  - The safety check refuses `rm -f $D/*.log`; write into a fresh folder or use `"${D:?}"`.
- (2026-11-27) regex inserting '() => ' into attempt/must calls doubled existing arrows via \s* backtracking past a negative lookahead; after any mechanical rewrite grep for the doubled form before running.
- (2026-11-27) owner on token burn: subagents read the 67 KB generated CLAUDE.md (~17k tokens) before any work; small items belong in-chat, briefs paste rules instead, full checks once per batch. spell_layout_pdf_e2e.js reads ORCPUB_E2E_URL, not E2E_PORT, and fails 2/24 on integration-era code (open in the toolbox handoff).
- **Shot scripts pick the gear box by position** (first `.inv-combo` below the Kits header), never
  `.inv-combo-input` `.last()`/`.first()`: the builder has several boxes (magic items, treasure).
- **A mock or probe must never set localStorage `whats-new-seen` itself:** it overrides
  `suppressOverlays`' stamp and the What's New panel covers every shot.
- **Before building UI that emphasises What's New only while unseen:** the panel auto-opens while
  unseen and closing stamps seen, so the emphasis would never show. Check how a state is actually
  reached before building UI keyed on it.
