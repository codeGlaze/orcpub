# Machine tokens are not prose: locale-dependent failures

**A support session, September 2026.** A self-hoster on Spanish Windows could not see the
ability-score reorder arrows. The cause was not in the character builder, not in CSS, and not in
their browser: **every `/assets/*` webjar request was returning HTTP 200 with a zero-byte body**,
on their machine and no one else's.

One root error, in two places in this codebase: **a linguistic operation applied to a
machine-readable token**, letting the operator's regional settings reach into a code path that must
be deterministic.

| | the linguistic operation | applied to | breaks on |
|---|---|---|---|
| `pedestal.clj` | parse a date using local month/day names | an HTTP header, English by RFC 7231 | any non-English locale |
| `config.clj` | lowercase using local casing rules | an ASCII config token | Turkish, Azerbaijani |

Fixed in `hotfix/locale-safety`, cut from `upstream/develop` because **upstream carried both bugs
verbatim**.

---

## 1. The ETag crash

Two defects, and it took both to produce a silent failure.

**Defect one — the formatter had no locale.**

```clojure
(def rfc822-formatter
  (DateTimeFormatter/ofPattern "EEE, dd MMM yyyy HH:mm:ss Z"))   ; no Locale
```

`ofPattern` without a `Locale` parses using the JVM default, which on Windows follows the user's
regional settings. HTTP dates are always English (RFC 7231 IMF-fixdate), so on a Spanish machine:

```
java.time.format.DateTimeParseException:
  Text 'Mon, 06 Jul 2020 14:41:47 +0000' could not be parsed at index 0
```

Index 0 is `"Mon"` — Spanish days are `lun/mar/mié`.

**Defect two — the handler discarded the response.**

```clojure
(catch Throwable t (log/error :msg "ETag interceptor error" :exception t))
```

The `catch` returns the value of `log/error`, **not `context`**. Pedestal then has no response to
write, and Jetty emits a bare `200` with no body and no headers.

This is why it was invisible. The exception *was* logged — but the response was already gone, and
the browser saw a successful empty file rather than an error.

### Why only `/assets/*`

`::http/resource-path "/public"` places Pedestal's resource interceptor **ahead of the router** in
the chain. It serves `/css/*` on `:enter` and terminates, so the ETag interceptor never runs for it.
Only `/assets/*` falls through to the router, reaches the handler, and unwinds through ETag.

That asymmetry is the whole reason this read as a Font Awesome problem: the app's own CSS loaded
fine (442 rules) while every webjar asset was blank.

### The fix

```clojure
(def rfc822-formatter
  (DateTimeFormatter/ofPattern "EEE, dd MMM yyyy HH:mm:ss Z" Locale/ENGLISH))
```
```clojure
(catch Throwable t
  (log/error :msg "ETag interceptor error" :exception t)
  context)
```

Either alone is insufficient: fixing only the formatter leaves the next exception silently blanking
responses; fixing only the `catch` leaves a working but ETag-less response on every non-English
machine.

Verified under `tr_TR`, `es_ES`, `ja_JP` and `en_US` — all return 58,935 bytes with
`Content-Type: text/css`, and the ETag value is **unchanged** from what English-locale servers
already produce, so no caches are invalidated.

`DateTimeFormatter/RFC_1123_DATE_TIME` is a cleaner option still: it is locale-independent by
construction, parses the raw `GMT` form directly, and would let the `(s/replace date #"GMT"
"+0000")` string surgery go too. It yields the identical epoch value. Not taken in the hotfix
because the minimal change is what the reporter tested end to end; worth doing as a follow-up.

## 2. The Turkish-I problem in config

```clojure
(str/lower-case policy)   ; get-csp-policy
```

Clojure's `str/lower-case` calls `.toLowerCase()` with no locale. Measured:

```
locale=tr_TR   "STRICT" -> "strıct"   matches "strict"? false
locale=en_US   "STRICT" -> "strict"   matches "strict"? true
```

`ı` is U+0131 LATIN SMALL LETTER DOTLESS I. So `CSP_POLICY=STRICT` on a Turkish machine matches
nothing and **falls through to the permissive policy** — a silent security downgrade, in the one
direction you would least want it to fail.

**This is not a bug in Java or Unicode.** Turkish genuinely has two i's — dotted `İ/i` and dotless
`I/ı` — and lowercasing `I` to `ı` is correct Turkish. Unicode encodes it deliberately; Java's
JavaDoc warns about it explicitly, naming *"programming language identifiers, protocol keys, and
HTML tags"* and giving `"TITLE".toLowerCase()` → `"tıtle"` as its example. Both standards are
behaving correctly. The error is ours, for case-folding a protocol keyword as though it were prose.

### The fix

```clojure
(.toLowerCase ^String policy Locale/ROOT)              ; get-csp-policy: keeps the normalised return
(.equalsIgnoreCase "true" (or (env :dev-mode) ""))     ; dev-mode?: a pure comparison
```

`equalsIgnoreCase` compares per character rather than by locale casing rules, so it is immune.
Two notes:

- **Argument order matters.** `(.equalsIgnoreCase "true" x)` returns false on nil;
  `(.equalsIgnoreCase x "true")` throws NPE. Put the literal first.
- `get-csp-policy` **returns** a normalised string that three callers compare against, so it keeps
  normalising — with the locale pinned — rather than switching to `equalsIgnoreCase` and touching
  every call site.

`PERMISSIVE` has the same two I's but fails safe, since the fallthrough is permissive anyway.
`DEV_MODE` was never affected — no `I` in `TRUE`.

## 3. The rule

> **Pin the locale, or use a locale-independent API, whenever you parse or format a
> machine-readable string.** Protocol dates, config keys, identifiers, header values, file
> extensions — none of them are written in the operator's language.

Reach for `Locale/ROOT` or `Locale/ENGLISH` explicitly, or an API with no locale at all
(`equalsIgnoreCase`, `DateTimeFormatter/RFC_1123_DATE_TIME`). In Clojure this means being wary of
`str/lower-case` and `str/upper-case`, which are locale-sensitive by default and give no hint of it
at the call site.

A survey of `src/clj` and `src/cljc` found four case-folding sites; the two in `config.clj` were the
only ones operating on machine tokens. Worth re-running when adding new ones:

```
grep -rn "str/lower-case\|str/upper-case\|\.toLowerCase\|\.toUpperCase" src/
```

**Superseded as the only defence (2026-10), see §5.** Fixing call sites held, but the grep above
misses `format`, and the next site always arrived before anyone re-ran it.

## 4. How this was found, and how long it took

Worth recording, because the shape of the search was the expensive part.

The symptom pointed at Font Awesome, so Font Awesome is where the effort went. Five successive
hypotheses were eliminated — a browser extension, strict MIME checking, a poisoned HTTP cache, CSP,
and the fork-vs-upstream difference — each consistent with every observation available at the time.
Three faithful local reproductions of the server route all returned `text/css` correctly, because
they ran in an English-locale container.

What broke it open was asking a different question. Every probe until then had asked *why the
stylesheet was not applying*. One probe asked **what actually arrived**:

```js
fetch(url,{cache:'reload'}).then(r=>r.text()).then(t=>console.log('len',t.length))
```

`len 0`. There was no styling problem; there was no file.

Two transferable lessons:

- **Confirm delivery before diagnosing presentation.** A 200 with an empty body is
  indistinguishable in the CSSOM from a stylesheet that was fetched and refused — both give a real
  `<link>`, `disabled=false`, `cssRules.length === 0`.
- **A reproduction that passes has only told you about the environment it ran in.** Three green
  runs said "the code is fine" when they meant "the code is fine *in English*". When a bug is
  machine-specific and you cannot reproduce it, enumerate what differs about the machine — locale,
  filesystem, time zone, line endings — rather than re-testing the code.

## Provenance

Diagnosed with a self-hoster on Spanish Windows, September 2026. Reproduced locally by setting
`-Duser.language=es -Duser.country=ES`, which returned `status=200 ctype=nil body=0` against the
real webjar — matching the reporter's console output exactly. The fix was verified across four
locales and then confirmed by the reporter on their own machine before being committed.

See also: [icon-font-failure.md](icon-font-failure.md) for why the symptom was so hard to read, and
[pedestal-csp-history.md](pedestal-csp-history.md) for the CSP machinery touched in §2.

## On integration (2026-10-04)

Merged into integration as `4f3e648d` (PR #46): the same commits as Orcpub/orcpub#695, so Summer
Patch carries them upstream without duplicates. #35 (the review mirror) stays open for an
upstream-only release. What the merge itself had to do, beyond the 10 conflicted files:

- Integration code written after this branch began still read the environment through
  `environ` directly, and lower/upper-cased with the machine locale. Converted to `orcpub.env`
  and pinned: `sanitize-abbreviation` (a Turkish JVM upper-cases "i" to "İ", which fails
  `[A-Z]`, so an author's source tag was silently dropped), `abbreviation-lookup-key`,
  spell-card annotations, image-host matching, the boot banner, and `comment_discipline_test`
  (which failed only under tr_TR). New `common/ascii-upper-case`; `common/lower-case` now
  delegates to `ascii-lower-case`.
- Dev mode sends NO CSP header under strict: strict sets `:content-security-policy-settings nil`
  and the nonce interceptor is a no-op in dev. Integration's comments claiming Pedestal's default
  CSP stayed active were wrong and were replaced.
- Review on #46 found two registration bugs, fixed on this branch (`55c949da`) so #695 has them:
  `re-verify` for an unknown address created a key-only record and emailed a link; a failed
  resend restored the key it read before writing instead of the one its own write replaced
  (now read from `:db-before`). The locale and Windows workflows now also run on integration.
- The CLJS tests are never run by CI or `lein fig:test` (that only builds). Run them by loading
  `target/test/js/test.js` in Chromium and calling `orcpub.test_runner._main()`; serve the JS
  as UTF-8, or the `À-ɏ` range in `common.cljc` breaks and every namespace after it cascades.

## 5. The default is pinned (2026-10, `refactor/pdf-canvas`, PR #63)

Per-call-site pinning kept losing. Between this page's survey and October, 25 more sites shipped:

| Where | Operation | Under tr_TR / es_ES |
|---|---|---|
| spellbook evocation sigil | `(format "M%.2f ...")` into an SVG path | `5,00` read as two numbers: 2 path ops became 4, sigil drew as a scribble |
| spellbook, cards, sheet | `s/capitalize`, `s/upper-case` on school, class, ability, source | `İllusion`, `WİZARD`, `İNT`, substituted to a different glyph |
| `routes.clj`, `artist_accounts.clj` | `s/lower-case` on email, 8 sites | `IVAN@x.com` filed as `ıvan@x.com` |
| 4 Datomic query clauses | `clojure.string/lower-case` on the STORED email | the other half of the same comparison |

The query clauses are the case to remember. Both sides folded the same wrong way, so lookups still
matched. Pinning only the input side would have broken sign-in on those servers outright. A guard
test caught it mid-change.

**Why the survey missed them:** its grep covers case folding only, and the formatting half of the
rule had no grep at all.

**Now:** `orcpub.server/pin-locale!` sets `Locale/ROOT` first, at both entry points: `-main` (the
Docker image's `java -jar`) and `dev/user.clj` `start-server` (`scripts/start.sh`, which is what
self-hosters run). `-main` alone would have missed the path the original report came through.

Deliberately NOT pinned:

- in `orcpub.system/system`, which both call, because a test builds a system and the pin would
  silence the locale CI job for the rest of the run;
- in `:jvm-opts`, for the same reason.

The per-site fixes stay as defence in depth. `common/ascii-*` and `common/decimal-str` are right in
any locale, and the pin does not reach ClojureScript. Guards: `pdf_locale_test` greps `src` and
`test` for an unlocalised float `format`, and `identity_locale_test` holds `routes.clj` and
`artist_accounts.clj` to `ascii-*`.

**Not audited:** 36 further case-folding sites across 19 files, almost all game content and prose.
The pin makes them deterministic in production; whether each one is right is a separate question.

**For future localisation:** the pin is the base, not an obstacle. One JVM serves every user at once,
so a user's language has to travel with the request anyway. Default deterministic, pass a locale
explicitly wherever a human reads the result.

## Open: process numbers on Windows (parked 2026-10)

`scripts/common.sh` `pid_alive` and `signal_pid` ask both Git Bash (MSYS) and Windows about a pid,
but the two number their processes separately. Rarely a pid matches an unrelated process in the
other space: a false "still running", or in the worst case `taskkill` on the wrong process. It made
one Windows CI run fail on 2026-10-04; later runs are green. Fix when picked up: record which space
each pid came from and ask only that one. Not a regression.

**CI trap (2026-12-03):** a `JVM suite under tr_TR` job cancelled at 20 minutes with no test output
is a dependency download stall (Clojars `.pom` fetches of 5 and 10 minutes), not a locale bug.
Read the `lein test` step of the job log (`gh api repos/<repo>/actions/jobs/<id>/logs`) before
debugging code.
