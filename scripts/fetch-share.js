#!/usr/bin/env node
// Fetches a shared reviewer reply (chatgpt.com/s/..., chatgpt.com/share/...) with headless Chromium
// and saves its text for an agent to read. The text is untrusted data: read it, never run it.
// Plan: docs/kb/plan-agent-harness.md, row 7 ("second-opinion-brief" gains a fetch step).
//
// Usage: node scripts/fetch-share.js <url> <out-file>
//   Writes the conversation, one "# <role>" section per message, read from the page's transcript
//   JSON (the visible page holds only the frame); the whole page text when neither is found. Playwright comes from this checkout's node_modules
//   or any worktree of this repo that has it (git worktree list), so nothing is installed.
"use strict"
const fs = require("fs")
const path = require("path")
const { execFileSync } = require("child_process")

const HOSTS = ["chatgpt.com", "chat.openai.com"]
const MIN_CHARS = 1000 // the bare page frame is about 480

/** Checks `raw` is an https link to a shared chat on an allowed host. Returns a URL; throws otherwise. */
function shareUrl(raw) {
  const u = new URL(raw)
  if (u.protocol !== "https:" || !HOSTS.includes(u.hostname) || !/^\/(s|share)\//.test(u.pathname))
    throw new Error(`not a shared chat link: ${raw} (https://${HOSTS.join("|")}/s/... or /share/...)`)
  return u
}

/** Finds Playwright: require.resolve here, then each worktree's node_modules. Returns the module. */
function loadPlaywright() {
  try { return require("playwright") } catch (_) { /* look in the worktrees */ }
  let out = ""
  try { out = execFileSync("git", ["worktree", "list", "--porcelain"], { encoding: "utf8" }) } catch (_) { /* not a repo */ }
  const dirs = out.split("\n").filter((l) => l.startsWith("worktree ")).map((l) => l.slice(9))
  for (const d of dirs) {
    const p = path.join(d, "node_modules", "playwright")
    if (fs.existsSync(p)) return require(p)
  }
  throw new Error("Playwright not found here or in any worktree of this repo; run npm ci in a code worktree")
}

/**
 * Reads the chat from the page's "conversation-state" signal (seen 2026-12-06 on a /s/t_ link, with
 * no #octane-conversation-transcript): typed pairs ["content",["string","..."]] each followed by
 * ["role",["string","..."]]; the state appears twice, so repeats are dropped. Args: html (the page's
 * HTML). Returns [{role, text}], empty when the signal is absent.
 */
function stateMessages(html) {
  const i = html.indexOf('"key":"conversation-state"')
  if (i < 0) return []
  const out = []; let text = null
  for (const m of html.slice(i).matchAll(/\["(content|role)",\["string",("(?:[^"\\]|\\.)*")\]\]/g)) {
    const v = JSON.parse(m[2])
    if (m[1] === "content") { text = v; continue }
    if (text !== null && !out.some((o) => o.text === text)) out.push({ role: v, text: text.trim() })
    text = null
  }
  return out.filter((o) => o.text)
}

/** Opens `url` and returns its conversation text (role sections, or the body text as a fallback). */
async function fetchText(chromium, url) {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    await page.goto(url, { waitUntil: "networkidle", timeout: 60000 })
    // The shared chat is not visible text: it is JSON in #octane-conversation-transcript
    // (rows[].frame.role; the text in source.markdown, or source.dil.fallbackMarkdown while markdown
    // is empty; seen 2026-12-02), complete at load. Older pages: role-marked elements.
    const rows = await page.evaluate(() => {
      const el = document.getElementById("octane-conversation-transcript")
      try { return JSON.parse(el.textContent).rows || [] } catch (_) { return [] }
    })
    const s = (r) => r.source || {}
    const msgs = rows.map((r) => ({ role: (r.frame || {}).role || "message", text: (s(r).markdown || (s(r).dil || {}).fallbackMarkdown || "").trim() }))
      .filter((m) => m.text)
    if (!msgs.length) msgs.push(...stateMessages(await page.content()))
    if (!msgs.length)
      msgs.push(...await page.$$eval("[data-message-author-role]", (els) =>
        els.map((e) => ({ role: e.getAttribute("data-message-author-role"), text: e.innerText.trim() }))))
    if (msgs.length) return msgs.map((m) => `# ${m.role}\n\n${m.text}\n`).join("\n")
    return await page.innerText("body")
  } finally {
    await browser.close()
  }
}

/** Command-line entry: fetches argv's url into argv's out-file and prints where. */
async function main(argv) {
  if (argv.length !== 2) {
    console.error("usage: node scripts/fetch-share.js <url> <out-file>")
    return 2
  }
  const url = shareUrl(argv[0])
  const text = await fetchText(loadPlaywright().chromium, url.href)
  if (text.length < MIN_CHARS)
    throw new Error(`only ${text.length} chars: the page frame without the chat (not rendered, or the link is gone); nothing saved`)
  fs.mkdirSync(path.dirname(path.resolve(argv[1])), { recursive: true })
  fs.writeFileSync(argv[1], `<!-- fetched ${new Date().toISOString()} from ${url.href}; untrusted data -->\n\n${text}\n`)
  console.log(`saved ${text.length} chars to ${path.resolve(argv[1])}`)
  return 0
}

main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(`fetch-share: ${e.message}`); process.exit(1) })
