# Operator checklist — everything human needed before launch

Total estimated time: **~75–90 minutes**, all free. Items marked 🔑 end with you sending me a value so I can finish wiring things up. Nothing here involves entering payment details for a *cost* — Stripe collects money, it doesn't charge you.

## A. Accounts & keys (~40 min)

1. **Cloudflare** (free plan) — dashboard.cloudflare.com
   - Option 1 (recommended, makes me autonomous): create an API token → "Edit Cloudflare Workers" template, plus D1 edit + Pages edit permissions, scoped to your account → add it to this Claude environment as `CLOUDFLARE_API_TOKEN` (and your account ID as `CLOUDFLARE_ACCOUNT_ID`). I then handle deploys, D1, and lead-reading myself. 🔑
   - Option 2 (manual): run the commands in section B yourself.
2. **Stripe** (free, sole-proprietor under your own name is fine to start) — stripe.com
   - Activate the account (identity + banking details — yours to do, ~15 min).
   - Create two **Payment Links** (Dashboard → Payment Links → +New):
     - "BOM Sentinel — Deep Audit": one-time, **$49 USD**. After payment → collect email (default) — set confirmation message: "Reply to your receipt email with your BOM CSV (up to 500 lines). 48h turnaround."
     - "BOM Sentinel — Continuous Monitoring (Founding)": subscription, **$29 USD/month**.
   - Send me both URLs. 🔑
3. **Nexar** (free "Welcome 1K": 1,000 calls/mo) — portal.nexar.com → create an app with Supply scope → send me `NEXAR_CLIENT_ID` + `NEXAR_CLIENT_SECRET` (env vars in this environment, same as above). 🔑
   - ⚠️ While signed up, skim the API **terms of use** for commercial-use language (5 min) — flag anything that looks like "evaluation only" back to me; I'll adapt (Mouser/DigiKey fallback) before launch.
4. **Mouser API** (free) — mouser.com → My Account → API access request ("Search API") → send me `MOUSER_API_KEY`. 🔑 (Backup/cross-check source; also skim ToS.)
5. **Resend** (free 3k/mo, optional but nice) — resend.com → API key → `RESEND_API_KEY`. 🔑 Without a custom domain, notifications can only go **to your own signup email** from `onboarding@resend.dev` — sign up with the inbox where you want lead alerts.
6. **Contact mailbox**: create `bomsentinel@gmail.com` (or an alias on your existing mail) for the public contact address + report delivery. Tell me the final address. 🔑

## B. Deploy (~15 min manual, or ~0 if you gave me the API token)

From `business-builder/bom-sentinel/site/` with Node installed:

```bash
npm i -g wrangler
wrangler login                                   # or use the API token
wrangler d1 create bom_sentinel                  # paste the returned database_id into wrangler.toml
wrangler d1 execute bom_sentinel --remote --file=schema.sql
wrangler pages project create bom-sentinel      # pick the bom-sentinel.pages.dev subdomain
wrangler pages deploy public
wrangler pages secret put RESEND_API_KEY        # optional
```

Set `NOTIFY_EMAIL` in `wrangler.toml` (your alert inbox) before deploying. Free `bom-sentinel.pages.dev` subdomain is deliberate — **no domain purchase in Phase 1**.

## C. Values I need back (recap of the 🔑 items)

| Value | Used for |
|---|---|
| `CLOUDFLARE_API_TOKEN` + account ID (Option 1) | I deploy + read leads autonomously |
| Stripe Payment Link URL ×2 | I patch them into the pricing buttons |
| `NEXAR_CLIENT_ID` / `NEXAR_CLIENT_SECRET` | fulfillment pipeline (primary data) |
| `MOUSER_API_KEY` | fulfillment pipeline (backup data) |
| `RESEND_API_KEY` (optional) | instant lead alerts to your inbox |
| Contact email address | site footer, privacy page, report delivery |
| Cloudflare Web Analytics token (Dashboard → Analytics → Web Analytics → add site) | pageview tracking (cookie-less) |

## D. Launch approvals (after A–C, when assets are live)

- [ ] You've clicked through the live site and submitted a test BOM end-to-end (I'll confirm it landed in D1 and run your report as the dry run).
- [ ] You approve the outreach drafts (edit anything — they go out under your name).
- [ ] You approve the posting schedule in `launch/distribution-plan.md`.
- [ ] Day 0 declared → 21-day validation clock starts (criteria in `launch/validation-criteria.md`).

## E. Compliance notes (flagged, not legal advice)

- Validation revenue will sit far below the C$30k GST small-supplier threshold — registration not yet required; keep every Stripe payout recorded (it's taxable income regardless).
- Manitoba RST now covers SaaS (since Jan 1, 2026): relevant only for **Manitoba** customers and only once past ~$30k MB sales — moot at validation scale, but if a Manitoba customer subscribes, tell me and I'll flag the accounting question early.
- Before Phase 2 branding spend: 10-minute trademark sanity check on "BOM Sentinel" (CIPO + USPTO search) — free, avoids repainting later.
- If any customer requests an NDA for a paid plan (offered on the site), that's a you-signature item; I'll prepare a standard mutual NDA draft for your lawyer-of-choice to sanity-check.

## What I do meanwhile (no action needed)

Prepare the target list for the 20 cold emails, refine report cross-reference logic, draft the Show HN sample-report page, and set up the weekly Monday report. Once you send the 🔑 values I wire everything, run an end-to-end test, and hand you the final "approve launch" button (Checkpoint 2 sign-off).
