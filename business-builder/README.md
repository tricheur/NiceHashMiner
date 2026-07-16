# Autonomous Business Builder — Project Log

Workspace for the AI-operated micro-business project (separate from the NiceHashMiner codebase; this branch is used as the working repository).

## Status

| Phase | Status | Date |
|---|---|---|
| Phase 0 — Market research & shortlist | ✅ Complete | 2026-07-16 |
| Phase 1 — Zero-cost build & validation | 🔨 Assets built — at CHECKPOINT 2 (operator setup + launch approval) | 2026-07-16 |
| Phase 2 — Validated scale-up (≤$200/mo) | Not started | — |

## Documents

- [`PHASE0-market-research.md`](./PHASE0-market-research.md) — full research report, scored 5-candidate shortlist, recommendation, compliance flags.
- [`bom-sentinel/`](./bom-sentinel/) — the selected business (Candidate 1), Phase 1 build:
  - `site/` — deploy-ready Cloudflare Pages landing page + lead-capture API + D1 schema
  - `pipeline/` — BOM audit CLI (the concierge fulfillment engine), tested end-to-end in mock mode
  - `launch/` — pre-registered validation/kill criteria, distribution plan, all outreach drafts
  - `OPERATOR-CHECKLIST.md` — the exact human actions needed before launch (~75–90 min, $0)

## Standing constraints (from operator brief)

- Phase 0/1 budget: **$0** (free tiers only). Phase 2: ≤ $200/mo, per-item written approval.
- Operator time budget: 2–5 h/week. All recurring work must be automatable.
- No purchases/agreements by the agent — operator executes from prepared checklists.
- No fake reviews, no spam, no ToS-violating scraping, no misrepresenting AI work as human.
- Verify market facts via current web research, cite sources, distinguish inference from fact.

## Decision log

- **2026-07-16:** Phase 0 complete. Recommended pick: Candidate 1 "BOM Sentinel" (BOM lifecycle-risk monitoring micro-SaaS, $29–79/mo, concierge-first validation). Awaiting operator selection at Checkpoint 1.
- **2026-07-16:** Operator selected **BOM Sentinel** at Checkpoint 1. Phase 1 assets built same day ($0 spent): landing page + lead API + D1 schema (deploy-ready), fulfillment pipeline (tested in mock mode), pre-registered validation criteria (≥15 audit requests AND ≥3 payment intents in 21 days; kill at <5 requests or 0 intents), distribution plan + outreach drafts. Now at Checkpoint 2: operator account setup + launch approval.
