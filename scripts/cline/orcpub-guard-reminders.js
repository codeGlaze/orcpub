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
 * Returns the new lines in ORDER joined by "\n", or null when none.
 */
function reminderFor(tool, input, env, session) {
  return null
}

module.exports = { reminderFor, parts, gitSub, rel, TEXT, ORDER, BIG_FILES }
