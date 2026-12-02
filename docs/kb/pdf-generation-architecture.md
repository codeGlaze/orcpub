# PDF Generation Architecture

How character PDF export works end-to-end: template selection, field filling,
spell card rendering, and known failure modes.

## Overview

PDF generation lives in two files:
- `routes.clj` — orchestration (`character-pdf-2`, `add-spell-cards!`)
- `pdf.clj` — low-level drawing (grid, text, lines for spell cards)

Client-side, `pdf_spec.cljc` builds the field spec that tells the server what
to fill in.

## Template Selection

Templates live in `resources/` with naming convention:
```
fillable-char-sheetstyle-{style}-{N}-spells.pdf
```

Where:
- `style` = 1 (default), 2, or 3
- `N` = number of spellcasting class groups (0 = no spell pages)

Selection logic in `routes.clj` `character-pdf-2`:
```clojure
(find fields :spellcasting-class-0)  ; → has at least 1 spell group
(find fields :spellcasting-class-1)  ; → has at least 2 spell groups
```

Style 1 templates always end with a `features-and-traits-2` overflow page
(1 form annotation). This page exists even in the 0-spells template.

## Spell Page Field Spec (`pdf_spec.cljc`)

The client builds spell page fields via:

1. `make-page-map` — groups spells by `:ability` keyword (e.g., CHA for Bard,
   CHA for Tiefling racial). Each unique ability = one spellcasting class group.
2. `make-pages` — splits each ability group's spells into pages using
   `level-max-spells` for overflow (how many spells fit per page at each level).
3. `spell-page-fields` — generates named fields via `map-indexed`:
   `spellcasting-class-0`, `spellcasting-class-1`, etc.

A Tiefling Bard has 2 spell groups (both CHA, but one racial, one class) — or
possibly 1, depending on how the abilities merge. Check the actual `make-page-map`
output for edge cases.

## The download's file name (2026-11-11, `fix/pdf-export`)

The owner's rule: the name must open on Windows, Linux, macOS, Android and iOS; letters of any
script are fine. One function, `pdf-spec/file-safe` (cljc), cleans it for both the PDF Options
preview and the server (`routes/requested-pdf-filename`), so the preview is the real name.

- NFC: macOS stores accents decomposed, and mixed forms make the same name appear twice.
- Dropped: emoji, control and invisible characters (a right-to-left override can disguise a name),
  and `<>:"/\|?*`, which Windows refuses.
- No leading dot or dash (a leading dot hides the file on Linux and macOS); no trailing dot or
  space (Windows strips them); Windows' reserved names (CON, NUL, COM1...) become `character.pdf`.
- At most 250 UTF-8 bytes before `.pdf`: Linux and Android cap a name at 255 bytes, and one CJK
  letter is three (`routes/fit-bytes`).
- Nothing left after cleaning: the names and class level are used instead.
- Cantrip pages send no `spell-slots-0-*` field: there is no such box, and the export's
  "did not fit" page reported it (#84).

## Spell Card Rendering (`add-spell-cards!`)

### The front (since 2026-11-12, fix/pdf-export)

`cards/spell-card-layout` computes a front as measured boxes (pure), `cards/spell-card-problems`
checks them, `cards/draw-spell-card!` draws them; `print-spells` keeps its `{:remaining-lines
:spell-name}` contract for the backs. Design and its rules: `plan-spell-uses-by-source.md`,
"Settled spell card". Facts worth knowing:

- **Figures are drawn as glyph outlines** (`draw/text!` with `:lining`, Vollkorn's lining
  digits; its own figures are old-style, 1 reads as I). Outlines are not text: only strings with
  a digit are drawn that way, so spell names stay searchable and copyable.
- **`draw/text!` and `draw/sigil!` leave fill and stroke at their colour:** reset to black after
  them, or the next outline and the body text inherit a grey or white.
- **The print modes no longer change any card page:** the fronts' red icons were the only thing
  `bw?` / `bw-faded?` altered (card_geometry_test compares the modes). The two options are hidden
  in PDF Options, code and saved settings kept.
- **School marks are the owner's DMV arcane sigils, as placeholders** (`cards/school-sigils`,
  PNGs in `resources/public/image/sigils/`, 8.5 pt). The SVGs are layered (circles, gradients,
  transforms) and white-on-dark; `draw/load-svg-icon` reads only an SVG's last `<path>`, so they
  were recoloured for paper (white strokes to ink, the dark gradient stops to white) and rendered
  to PNG with headless Chromium, drawn with `draw/draw-imagex`. Each new image needs a review entry
  in `test/reviewed-images.edn`: write it by hand, because the guard's `REVIEWED_IMAGES=record`
  pprints under `*print-length*` and truncates the file.
- **The sigils are edited down for print** (`scripts/design/sigil-curate.js`, owner-approved
  2026-11-12). As drawn, their lines are about 8.3 units in a 1,381-unit box: 0.05 pt at card size,
  a sixth of the ~0.3 pt that prints as solid ink, so they printed pale. The script drops every
  shape smaller than 30% of the icon, sets each remaining line to 0.3 pt at a 10 pt print size
  (stroke width divided by the element's own transform scale, so it scales with the icon; a
  `non-scaling-stroke` fixes it in screen pixels and blobs the small renders), and pads the viewBox
  4% so the thicker outer frame is not clipped. A 50% cut-off was tried and rejected: it reduces
  several sigils to plain shapes. Run: `NODE_PATH=<code worktree>/scripts/e2e/node_modules node
  scripts/design/sigil-curate.js <recoloured svg dir> <out dir>`; it writes `a/*.png` and a
  comparison `sheet.png`.
- `spell_cards_test` lays out all 319 SRD spells and the stress card and fails on any overlap.

### Lifecycle (critical for understanding blank page bugs)

```
1. Create new PDPage
2. Add page to PDDocument (page is now IN the PDF)
3. Create PDPageContentStream for the page
4. Draw grid, text, fields (this is where PDFBox API calls happen)
5. Close content stream
6. Create BACK page
7. Add back page to PDDocument
8. Draw back page content
9. Close back content stream
```

**The bug pattern**: If step 4 crashes, the front page is already added (step 2)
but has 0 bytes of content. The back page (steps 6-9) never executes. Result:
orphaned blank page in the final PDF.

### Silent Exception Swallowing

```clojure
(defn add-spell-cards! [doc fields]
  (try
    ;; ... all rendering code ...
    (catch Exception e
      (prn "FAILED ADDING SPELLS CARDS!" e))))
```

This catch block means spell card failures are invisible to the user. The PDF
exports "successfully" but with a blank page where spell cards should be.
There's no error in the HTTP response, no visible error in the UI.

**Debugging approach**: If a PDF has a blank page, check the server stdout/stderr
for the `"FAILED ADDING SPELLS CARDS!"` message. In production, this goes to the
log file but may be hard to find.

## PDFBox 3.x Migration

PDFBox was upgraded from 2.x to 3.x. The migration broke spell card rendering
because the silent catch hid all errors. See handoff.md for the full API change
table.

### Key 3.x differences for future work
- Color values: `0.0-1.0` float range, NOT `0-255` int range
- `setStrokingColor` / `setNonStrokingColor` require explicit `(float x)` casts
  from Clojure (integer reflection picks wrong overload)
- `drawLine` removed — use `moveTo`/`lineTo`/`stroke`
- `moveTextPositionByAmount` → `newLineAtOffset`
- `drawString` → `showText`
- `PDType1Font/HELVETICA` → `(PDType1Font. Standard14Fonts$FontName/HELVETICA)`

### Known remaining risks
- `PDType0Font/load` for Vollkorn fonts works but uses reflection (no type hint)
- Any untested code path with color values could still be using 0-255 range
- Tests don't exercise spell card generation — must test with real PDF export

## PDF Field Filling

Non-spell-card fields are filled via Apache PDFBox's `PDAcroForm`:
```clojure
(.getField acro-form field-name)  ; → PDField
(.setValue field value)            ; → fills the form field
```

The field names in the template must match exactly what `pdf_spec.cljc` generates.
Mismatched names = silently unfilled fields (no error thrown).

## The PDF Options sheet (2026-11)

PDF Options is a full-window sheet, `views/pdf_options.cljs`: a bar, a scrolling body (right-to-left
CSS columns, `.pdf-options-grid`; groups Character Sheet, Spells, Cards, Spellbook, Appearance, File
name) and a footer with Cancel and Create PDF (bottom-right; owner: never move it).
`live-print-options` reads the character on each draw. Create PDF takes no clicks until a sheet
style is picked (`print-button-style`). Export opens a "Making your PDF..." tab and submits 150 ms
later, only when a tab opened. Unnamed characters get a random name on export (`named-spec`). Test:
`scripts/e2e/pdf-options-reach.js` (includes `lowContrast`, both themes).

## Testing PDF Changes

As of 2026-04-22 there ARE automated tests:

- `test/clj/orcpub/pdf_test.clj` — unit tests for `fix-widget-page-refs!` and
  integration tests for `write-fields!` against the bundled templates
- `test/clj/orcpub/routes_pdf_test.clj` — handler-level tests for
  `character-pdf-2` covering the `:flatten?` round-trip and the 4×7
  style/spell-count smoke matrix
- E2E spec at `e2e/scenarios/pdf-export.spec.ts` on `testing/develop` —
  covers real HTTP round-trip, `pdf-lib` field counting, and native-viewer
  rendering in Chromium + Firefox (see "Cross-browser PDF rendering" below)

For ad-hoc checks beyond what the tests cover, use PDFBox to inspect:
- Page count matches expected
- Content stream byte count > 0 for all pages
- Annotation count matches template

## Fillable-by-default (2026-04-22)

Branch landed: `bugfix/pdf-widget-warnings` (off `develop`). Worked through
session: `claude/fix-pdf-widget-warnings-hUt9i`.

Three changes:

1. **`/P` widget back-refs populated before flatten** — new private helper
   `fix-widget-page-refs!` in `pdf.clj` sets the `/P` (page reference) entry
   on every orphaned `PDAnnotationWidget` it can find via the page-annotations
   walk. Runs only on the flatten path (`when flatten?` in `write-fields!`).

2. **Removed Chrome User-Agent sniffing** — `routes.clj` `character-pdf-2` no
   longer force-flattens for non-Chrome User-Agent strings. The 2017
   workaround was for Firefox's pdf.js lacking AcroForm rendering, fixed by
   Mozilla in Firefox 84 (Dec 2020). Default is now interactive/fillable for
   every browser.

3. **Strict `(true? flatten?)` check** — clients can opt back into a
   locked/static PDF via `:flatten? true` in the EDN payload. Loose Clojure
   truthiness was rejected: a malformed payload (`"yes"`, `1`, `{}`,
   `:true`) falls through to the safer interactive default rather than
   silently locking the sheet.

Font-size override (in `routes.clj` `font-sizes`) is still gated on
`flatten?` — interactive PDFs rely on the template's `/Helv 0 Tf` auto-size
default appearance, which readers honor natively. Flatten paths bake in
size 8 for long-text fields (`personality-traits`, `bonds`, `backstory`,
etc.).

## PDFBox 3.0.6 verified facts

These are the things a future agent should know without re-deriving from
scratch. All verified against source at
https://github.com/apache/pdfbox/tree/3.0.6 (don't accept claims that
contradict the pinned source — fetch fresh).

- **`PDPage` has no `addAnnotation(widget)` method.** Verified via
  `javap -p` on `pdfbox-3.0.6.jar`. Only `getAnnotations()`,
  `getAnnotations(filter)`, and `setAnnotations(list)` exist. To attach a
  synthetic widget in tests, append directly to `/Annots`:
  `(.add (.getAnnotations page) widget)` or write to the COSArray.
- **`PDPage.getAnnotations()` does not backref `/P`.** Despite empirical
  appearances it is read-only. See `PDPage.java` source — it builds a list
  of `PDAnnotation` wrappers via `PDAnnotation.createAnnotation`, no `/P`
  mutation.
- **`PDAnnotation.getPage()` returns a fresh `PDPage` wrapper every call.**
  `return page != null ? new PDPage(page) : null;`. Tests must compare
  the underlying `COSDictionary` (`(.getCOSObject ...)`) for identity
  rather than the `PDPage` wrapper itself.
- **`PDAcroForm.flatten()` walks `field.getWidgets()` (NOT
  `page.getAnnotations()`)** and emits `"missing /P entry (page reference)
  in a widget for field: X"` for any widget whose `getPage()` returns nil.
  See `PDAcroForm.java` `buildPagesWidgetsMap`. Setting `/P` on the
  widget's COSDict is sufficient to suppress.
- **`PDField.getWidgets()` constructs new `PDAnnotationWidget` instances**
  on every call (each wrapping the same underlying COSDict).
- **`Loader/loadPDF` accepts byte[], File, or RandomAccessRead — NOT
  InputStream.** Read the resource stream into a byte array first.
- Standard fonts: 2.x `PDType1Font/HELVETICA` → 3.x
  `(PDType1Font. Standard14Fonts$FontName/HELVETICA)`. Since 2026-10-22 (`26aae0bb`) the
  export draws none: all drawn text is embedded Nimbus Sans or Vollkorn. Only the AcroForm's `/Helv`
  resource remains, the fallback for non-text fields. Nimbus Sans is AGPL-3.0 with a
  PDF-embedding exception (`resources/fonts/README.md`); the commit message's "OFL-compatible"
  is wrong.
- **An embedded subset font belongs to one document.** `setFont` registers the face with
  the drawn document; its save subsets the font and closes it, so a second document drawn
  with the same instance throws on save: `The TrueType font null does not contain a 'cmap'
  table`. Measured 2026-10-22. Hence one `draw/load-sans` (and `load-fonts`) per document.
- **A subset font has no font program until save.** Reading text (`PDFTextStripper`) or
  rendering before then logs `Using fallback font LiberationSans for CID-keyed TrueType
  font ...` and uses that font. Tests read a saved copy (`pdf-ops/reloaded`); the export
  scans for artwork site lines before drawing (`pdf/site-line-pages`).
- **That scan records artwork content streams, not pages.** `clone-page` copies share
  their source's stream, so `spill-overflow!`'s copies, made after the scan, still count
  as printing the line. Reversed 2026-10-23: the first version recorded pages, and every
  overflow page of a style 4 no-caster sheet printed the site line twice (found in review).
- `PDPageContentStream` constructor: 2.x boolean flags → 3.x
  `PDPageContentStream$AppendMode/APPEND` enum.
- Color values for `setStrokingColor` / `setNonStrokingColor`: must be
  0.0–1.0 floats with explicit `(float x)` casts (Clojure reflection
  picks the wrong overload otherwise).
- `drawLine` removed → `moveTo` / `lineTo` / `stroke`.
- `moveTextPositionByAmount` → `newLineAtOffset`; `drawString` → `showText`.

## Known unknown — `fix-widget-page-refs!` mechanism

The 28 bundled fillable templates show **zero** orphan widgets when probed
via `(.getAnnotations page)` then `(.getPage widget)` — every widget already
has `/P` populated at rest. Yet bare `AcroForm.flatten()` (without prior
iteration of `getPages`/`getAnnotations`) emits hundreds of
`"missing /P entry"` WARN lines per PDF.

The two facts are not obviously consistent. `getAnnotations()` in 3.0.6
source does NOT mutate `/P` — verified — so the resolution isn't a side
effect of the helper's iteration.

Hypotheses still untested:
- `PDAcroForm.flatten` walks widgets via field.getWidgets, which may
  produce different widget objects than the page-annotations path. Some
  of those field-widget objects may have null `/P` even when the
  same-COSDict widgets reachable via the page have `/P` populated. (PDFBox
  may set `/P` lazily somewhere in the page-annotation walk that I missed.)
- Some widgets may exist in `AcroForm.fields[].kids` without being on any
  page's `/Annots` — those would be invisible to a page walk but visible
  to flatten's field walk.

Tests prove the *effect* (`fix-widget-page-refs!` populates `/P` on synthetic
orphan widgets, and the flatten WARN does not fire after the helper runs).
The *cause* of why the helper is needed against the bundled templates is
not closed. Worth a future investigation but not a merge blocker.

## Cross-browser PDF rendering

Discovered while writing the E2E spec on `testing/develop`. Full matrix is
documented in `e2e/AGENT-GUIDE.md` on that branch; key facts:

- **Chromium**: full build (with PDFium) renders PDFs inline; the
  `chromium-headless-shell` variant Playwright pulls by default does NOT
  include PDFium and produces blank screenshots. Run
  `./node_modules/.bin/playwright install chromium` (without `--shell`) to
  pull the full build.
- **Firefox**: pdf.js viewer renders inline, but Playwright's default
  `firefoxUserPrefs` treat `application/pdf` as a download. Set
  `pdfjs.disabled=false` (and `pdfjs.firstRun=false`) to enable inline
  rendering. Form widgets render with light-blue highlighting — useful
  visual signal that the form is fillable.
- **WebKit on Linux**: no inline PDF viewer at all. Linux WebKit
  (Cairo/GTK) doesn't have an equivalent of macOS Safari's PDFKit. Falls
  back to download. Auto-skip the native-render assertion via
  `process.platform !== 'darwin'`.

For programmatic field-counting (no native viewer required), use the
vendored `pdf-lib` UMD bundle in `e2e/fixtures/pdf-lib.min.js`.

## Notes folded from the PDF export and player-UI work (2026-11)

- Freeze on ticking cards/spellbook never reproduced (prod/dev, 6x CPU, homebrew class+race+325
  spells, portrait); server takes 3-4 s with cards+spellbook. Numbers in the handoff.
- Lining figures as outlines are not extractable text: limit them to strings with digits.
  A pinned test asserting "modes differ" encoded the old design; measure what modes change
  (compare baseline blocks) before rewriting such an assertion.
