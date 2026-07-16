# BOM Sentinel — fulfillment pipeline

Zero-dependency Node CLI that turns a customer BOM (CSV) into the risk report we deliver. This is the concierge engine for Phase 1; in Phase 2 the same logic moves into a scheduled Cloudflare Worker.

## Run it

```bash
# Demo, no API keys (deterministic fake data, clearly labeled in the output):
node bom-audit.mjs --in sample-bom.csv --mock --project "Sample Board Rev B"

# Real data via Nexar (free tier: 1,000 calls/month — one call per unique part):
NEXAR_CLIENT_ID=xxx NEXAR_CLIENT_SECRET=yyy node bom-audit.mjs --in customer.csv --source nexar

# Real data via Mouser (free API key; single-distributor stock view):
MOUSER_API_KEY=zzz node bom-audit.mjs --in customer.csv --source mouser
```

Outputs `report-<project>.md` and `report-<project>.html` next to the input. Console shows a live per-part status line and total API calls used.

## Concierge workflow (48h SLA)

1. New lead arrives (email notification / check D1 `leads` table).
2. Save their BOM text to a CSV file; run the pipeline (Nexar preferred; Mouser as backup/cross-check).
3. Review the report — beta policy: a human engineer reads every report before it ships. Add cross-reference suggestions for critical parts (agent drafts, engineer verifies).
4. Email the HTML/PDF to the customer from the BOM Sentinel address; update lead `status` to `delivered`.
5. Follow-up email 3 days later offering the $49 deep audit / $29 monitoring (draft in `../launch/outreach-drafts.md`).

## Quota notes

- Results are cached locally for 7 days (`.bom-audit-cache.json`) so re-runs are free. `--no-cache` to bypass.
- Nexar free tier = 1,000 calls/month ⇒ roughly 10 × 100-line BOMs. Passives repeat across BOMs and hit the cache. If volume exceeds this, that's a *good* problem — Phase 2 decision.
- 350 ms politeness delay between live API calls.

## Known open items (flagged, not blockers)

- Nexar GraphQL field names (`supSearchMpn`, `totalAvail`, `lifecycleStatus`) and the Mouser response shape were written from documentation knowledge and must be **verified on the first authenticated run** — both are marked with NOTE comments in the code. Expect a 10-minute fix-up, not a rewrite.
- Commercial-use clauses of the Nexar/Mouser API ToS must be read before public launch (operator checklist item).
- `--annual-qty` (default 100 units/yr) drives the availability math; ask customers for their real volume in the form's context field.
