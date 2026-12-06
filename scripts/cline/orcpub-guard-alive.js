// The guard's canary writer (docs/kb/plan-agent-harness.md, "Rows 3 and 11: Cline guard plugin",
// step 3). The guard writes ~/.cline/orcpub-guard/alive on every run and every tool call; the
// pre-push hard stop (step 9) reads it, so a reader must never see a half-written file.
// Tested by: node scripts/cline/orcpub-guard.js --self-test
"use strict"
const fs = require("fs")
const path = require("path")

/**
 * Writes text to file atomically: a temp file in the same folder, then a rename over file. Makes
 * the folder when missing, and leaves no temp file behind. Args: file (absolute path), text
 * (string). Returns nothing; throws on failure (the guard catches it).
 */
function writeAlive(file, text) {
  const dir = path.dirname(file)
  fs.mkdirSync(dir, { recursive: true })
  const temp = path.join(dir, ".alive." + process.pid + "." + Date.now() + ".tmp")
  try {
    fs.writeFileSync(temp, text)
    fs.renameSync(temp, file)
  } catch (e) {
    try { fs.unlinkSync(temp) } catch (_) {}
    throw e
  }
}

module.exports = { writeAlive }
