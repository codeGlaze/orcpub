// orcpub guard reminders: the skill reminders the guard adds to a tool call it does not block, as
// Cline's appendContext (shown to the model after the tool results). Spec:
// docs/kb/plan-agent-harness.md, "Rows 3 and 11: Cline guard plugin", step 6.
// Tested by: node scripts/cline/orcpub-guard.js --self-test
"use strict"
const path = require("path")

// Reminder lines, word for word from the spec, in the order reminderFor returns them.
const TEXT = {
  merge: "Use the merge-integration skill.",
  commit: "Use the before-commit skill.",
  failFirst: "Use the fail-first-test skill.",
  push: "If this push touches deployment files: the heavy-docker skill.",
  bigFile: "Use the move-big-file-code skill.",
  srd: "Use the srd-data skill.",
  design: "Use the mockup-review skill.",
  browser: "Use the browser-check skill.",
  cljGrep: "Use `scripts/clj-grep.py`: plain grep counts `#_`-discarded code as live.",
  oneAtATime: "Use the one-at-a-time skill.",
}
const ORDER = ["merge", "commit", "failFirst", "push", "bigFile", "srd", "design", "browser", "cljGrep", "oneAtATime"]

// The move-big-file-code skill's list, as path endings.
const BIG_FILES = ["/views.cljs", "/events.cljs", "styles/core.clj", "/options.cljc", "/pdf.clj", "/character_builder.cljs", "/routes.clj"]

/**
 * Splits a command into its parts at &&, ||, ;, | and newlines, and each part into words; quote
 * characters are dropped, nothing is expanded. Args: cmd (string). Returns arrays of words.
 */
function parts(cmd) {
  return String(cmd).split(/&&|\|\||[;|\n]/).map((p) => p.replace(/['"]/g, "").trim().split(/\s+/).filter(Boolean)).filter((w) => w.length)
}

/**
 * The git subcommand of a part's words, skipping `timeout N`, `--no-pager` and `-C <dir>`.
 * Args: words. Returns the subcommand ("merge", "push", ...) or null when the part is not git.
 */
function gitSub(words) {
  let w = words
  if (w[0] === "timeout") w = w.slice(2)
  if (w[0] !== "git") return null
  for (let i = 1; i < w.length; i++) {
    if (w[i] === "-C") { i++; continue }
    if (!w[i].startsWith("-")) return w[i]
  }
  return null
}

/**
 * A path as seen from the session folder, with forward slashes. Args: root, p (relative or
 * absolute). Returns a string such as "src/cljs/orcpub/dnd/e5/views.cljs".
 */
function rel(root, p) {
  return path.relative(root, path.resolve(root, p)).split(path.sep).join("/")
}

/**
 * Returns the skill reminders for one tool call, each at most once per Cline session.
 * Args: tool (Cline tool name); input (the guard's extract result: {commands: [strings] | null, paths: [strings]});
 * env ({root, leinAsk, staged() -> [paths], pushAudit() -> string}); session ({seen: Set}, keys recorded here).
 * Returns the new lines in ORDER joined by "\n", or null when none. Never changes input, never throws.
 */
function reminderFor(tool, input, env, session) {
  try {
    return buildReminders(tool, input, env, session)
  } catch (e) {
    // A reminder failure must never change or block the call it annotates.
    return null
  }
}

/**
 * Collects the skill keys this call matches, then emits their lines in ORDER.
 * A key matched twice in one call gives one line; a key already in session.seen
 * adds nothing, except oneAtATime, which repeats on every matching call while
 * a lein run is pending (env.leinAsk). pushAudit and staged are called only
 * when their line will be emitted, staged at most once per call.
 * Args: as reminderFor. Returns the lines joined by "\n", or null when none.
 */
function buildReminders(tool, input, env, session) {
  const seen = (session && session.seen) || new Set()
  const matched = {}
  let staged

  const commands = input && input.commands
  if (Array.isArray(commands)) {
    for (const cmd of commands) {
      for (const w of parts(cmd)) {
        const first = w[0] === "timeout" ? w[2] : w[0]
        if (!matched.merge && gitSub(w) === "merge") matched.merge = true
        if (!matched.commit && gitSub(w) === "commit") {
          matched.commit = true
          if (!staged) staged = (env && env.staged && env.staged()) || []
        }
        if (!matched.push && gitSub(w) === "push") matched.push = true
        if (!matched.design && w.some((x) => x.includes("scripts/design/"))) matched.design = true
        if (!matched.browser && w.some((x) => x.includes("scripts/e2e/run.sh") || x.includes("scripts/test/run-browser-probes.js"))) matched.browser = true
        if (!matched.cljGrep && (first === "grep" || first === "rg") && clojureGrepWords(w)) matched.cljGrep = true
        if (!matched.oneAtATime && oneAtATimeWords(first, w)) matched.oneAtATime = true
      }
    }
  }
  if (matched.commit && staged && staged.some((p) => String(p).startsWith("test/"))) matched.failFirst = true

  const paths = input && input.paths
  if (Array.isArray(paths)) {
    for (const p of paths) {
      const r = rel(env.root, p)
      if (!matched.bigFile && BIG_FILES.some((e) => r.endsWith(e))) matched.bigFile = true
      if (!matched.srd && srdPath(r)) matched.srd = true
      if (!matched.design && r.startsWith("scripts/design/")) matched.design = true
      if (!matched.browser && r.startsWith("test/browser/")) matched.browser = true
    }
  }

  const lines = []
  const emit = (key, line) => {
    if (seen.has(key)) return
    seen.add(key)
    lines.push(line)
  }
  for (const key of ORDER) {
    if (!matched[key]) continue
    if (key === "push") {
      if (seen.has(key)) continue
      const audit = env && typeof env.pushAudit === "function" ? env.pushAudit() : ""
      seen.add(key)
      lines.push(audit ? audit + "\n" + TEXT.push : TEXT.push)
    } else if (key === "failFirst") {
      emit(key, TEXT.failFirst)
    } else if (key === "oneAtATime") {
      if (env && env.leinAsk) {
        seen.add(key)
        lines.push(TEXT.oneAtATime)
      } else {
        emit(key, TEXT.oneAtATime)
      }
    } else {
      emit(key, TEXT[key])
    }
  }
  return lines.length ? lines.join("\n") : null
}

/**
 * True when a grep or rg word list targets Clojure code: a word contains .clj,
 * a word is --type=clojure, or clojure comes right after -t or --type.
 * Args: words (string[]). Returns a boolean.
 */
function clojureGrepWords(words) {
  if (words.some((w) => w.includes(".clj"))) return true
  if (words.some((w) => w === "--type=clojure")) return true
  for (let i = 0; i < words.length - 1; i++) {
    if ((words[i] === "-t" || words[i] === "--type") && words[i + 1] === "clojure") return true
  }
  return false
}

/**
 * True when a command needs the one-at-a-time guard: it starts with lein, clj or
 * clojure, or a word ends with scripts/start.sh or scripts/e2e/run.sh, or a word
 * is ./menu. Args: first word, all words. Returns a boolean.
 */
function oneAtATimeWords(first, words) {
  if (first === "lein" || first === "clj" || first === "clojure") return true
  if (words.some((w) => w.endsWith("scripts/start.sh") || w.endsWith("scripts/e2e/run.sh"))) return true
  if (words.some((w) => w === "./menu")) return true
  return false
}

/**
 * True when a path (relative to the session root) is SRD data or a script that
 * handles it: under scripts/srd/, resources/public/srd/ or resources/srd/, or
 * named srd_*.clj / *.cljs / *.cljc. Args: r (string). Returns a boolean.
 */
function srdPath(r) {
  return r.startsWith("scripts/srd/") || r.startsWith("resources/public/srd/") || r.startsWith("resources/srd/") || /^srd_.*\.clj[cs]?$/.test(path.basename(r))
}

module.exports = { reminderFor, parts, gitSub, rel, TEXT, ORDER, BIG_FILES }
