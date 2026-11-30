// Reads one Cline session and writes <run-dir>/commands.json: every tool call, what the guard
// decided for it, and the totals the benchmark records (asks, blocks, tool errors).
// Usage: node docs/kb/benchmark/tally.js <session-dir> <run-dir> [--from <text>]
// --from: count only from the first user message containing <text> (a task pasted as a follow-up
// in an earlier task's session; finish.sh passes the worktree path, which only that brief names).
// Blocks come from the guard's own messages in the session (`orcpub guard: block:`). Asks are not
// in the session, so each command is replayed through the guard's `decide` with the session's cwd;
// the replay uses the guard version in this checkout, recorded as guard_rev.
"use strict"
const fs = require("fs"); const path = require("path"); const cp = require("child_process")

const here = __dirname
const guard = require(path.join(here, "..", "..", "..", "scripts", "cline", "orcpub-guard.js"))._test

/** Reads a session folder. Args: dir. Returns {meta, messages}. */
function readSession(dir) {
  const msgs = fs.readdirSync(dir).filter((f) => f.endsWith(".messages.json"))
  if (msgs.length !== 1) throw new Error(`expected one *.messages.json in ${dir}, found ${msgs.length}`)
  const id = msgs[0].slice(0, -".messages.json".length)
  const meta = JSON.parse(fs.readFileSync(path.join(dir, id + ".json"), "utf8"))
  const raw = JSON.parse(fs.readFileSync(path.join(dir, msgs[0]), "utf8"))
  return { meta, messages: Array.isArray(raw) ? raw : raw.messages || [] }
}

/** Pairs tool_use parts with their tool_result. Args: messages. Returns [{tool, input, result}]. */
function toolCalls(messages) {
  const calls = []; const byId = new Map()
  for (const m of messages) {
    for (const p of Array.isArray(m.content) ? m.content : []) {
      if (p.type === "tool_use") { const c = { id: p.id, tool: p.name, input: p.input, result: null }; calls.push(c); byId.set(p.id, c) }
      if (p.type === "tool_result" && byId.has(p.tool_use_id)) byId.get(p.tool_use_id).result = p
    }
  }
  return calls
}

/** Text of a tool result's content. Args: result part or null. Returns a string. */
function resultText(r) { return r ? (typeof r.content === "string" ? r.content : JSON.stringify(r.content)) : "" }

/** Text of a message's content parts. Args: message. Returns a string. */
function messageText(m) { return typeof m.content === "string" ? m.content : (Array.isArray(m.content) ? m.content : []).map((p) => p.text || "").join(" ") }

/**
 * Builds the tally for a session folder. Args: dir, from (optional text: start at the first user
 * message containing it; throws when none does). Returns the commands.json object.
 */
function tally(dir, from) {
  const { meta, messages: all } = readSession(dir)
  let start = 0
  if (from) { start = all.findIndex((m) => m.role === "user" && messageText(m).includes(from)); if (start < 0) throw new Error(`no user message mentions ${from}`) }
  const messages = all.slice(start)
  const env = guard.makeEnv(meta.cwd || meta.workspace_root)
  const out = []; const n = { run: 0, ask: 0, block: 0, guard_blocked: 0, tool_errors: 0, unanswered: 0 }
  for (const c of toolCalls(messages)) {
    const text = resultText(c.result)
    const blocked = /orcpub guard: block:/.test(text)
    const errored = !!(c.result && c.result.is_error) && !blocked
    if (blocked) n.guard_blocked++
    if (errored) n.tool_errors++
    if (!c.result) n.unanswered++
    const ex = guard.extract(c.tool, c.input)
    if (ex.commands) {
      for (const cmd of ex.commands) {
        const d = guard.decide(cmd, env); n[d.decision]++
        out.push({ tool: c.tool, command: cmd, decision: d.decision, reason: d.reason, guard_blocked: blocked, error: errored })
      }
    } else {
      const d = ex.paths.length ? guard.decideEdit(ex.paths, env) : null
      if (d) n[d.decision]++
      out.push({ tool: c.tool, paths: ex.paths, decision: d ? d.decision : null, reason: d ? d.reason : null, guard_blocked: blocked, error: errored })
    }
  }
  let guardRev = ""
  try { guardRev = cp.execFileSync("git", ["-C", here, "rev-parse", "HEAD"], { encoding: "utf8" }).trim() } catch (e) {}
  return { session: meta.session_id, from_message: start, model: meta.model, provider: meta.provider, cwd: meta.cwd, started_at: meta.started_at, guard_rev: guardRev, totals: n, calls: out }
}

if (require.main === module) {
  const [dir, runDir] = process.argv.slice(2)
  const i = process.argv.indexOf("--from"); const from = i > 0 ? process.argv[i + 1] : null
  if (!dir || !runDir) { console.error("usage: node tally.js <session-dir> <run-dir> [--from <text>]"); process.exit(2) }
  const t = tally(dir, from)
  fs.writeFileSync(path.join(runDir, "commands.json"), JSON.stringify(t, null, 1) + "\n")
  console.log(JSON.stringify({ model: t.model, totals: t.totals }))
}

module.exports = { tally, toolCalls }
