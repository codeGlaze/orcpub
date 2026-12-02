---
name: srd-data
description: Use when editing SRD data: open5e fixtures, generated SRD files, or anything under scripts/srd/.
---
Rules: AGENTS.md, "SRD text is verbatim". Why: docs/kb/open5e-upstream-notes.md, "SRD data checks".

- Use only wording the SRD uses: no paraphrase, no "clearer" rewording. A fix touches only what
  is broken.
- A field with no SRD sentence of its own (a casting option's `desc`): the SRD sentence it comes
  from, changing only the slot number.
- Our own summaries go in a separate field.
- Edit open5e records only with scripts/srd/open5e_records.py.
- Before committing, run scripts/srd/check-srd-data.py (on agents/develop; about a second); the
  open5e clone's pre-push hook runs it too. A new kind of defect: add its rule first and see it fail.
