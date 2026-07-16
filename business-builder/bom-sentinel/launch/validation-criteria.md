# Validation & kill criteria — pre-registered BEFORE launch

Registered 2026-07-16, before any public post. These numbers don't move after launch; that's the point of pre-registering them.

## The experiment

Concierge-first landing page (free BOM risk report in 48h) with two real payment options ($49 one-time deep audit, $29/mo founding monitoring). We are testing **payment intent from strangers**, not compliments.

- **Launch window:** 21 days from the first public post (day 0 = first community post going live).
- **Cost cap:** $0. Free tiers only. No paid ads, no domain purchase.

## Success criteria (proceed toward Phase 2 if BOTH hold by day 21)

1. **≥ 15 free-audit requests** from non-operator-network strangers (leads in D1 with a real BOM attached).
2. **Payment intent:** ≥ 3 Stripe checkout initiations (`checkout_click` events with a corresponding Stripe session) **or ≥ 1 completed payment** (audit or subscription).

Secondary health signals (don't gate, do inform): visitor→audit-request conversion ≥ 8% on community traffic; at least 2 leads volunteering production volume/context (signals real intent); any inbound "can you also do X" requests.

## Kill criteria (stop, write post-mortem, return to Phase 0 shortlist)

- **< 5 audit requests** after all planned channels have actually been executed (see distribution plan — "posted once to one subreddit" doesn't count as executed), **or**
- **0 payment-intent events** by day 21, **or**
- Fulfillment reality check fails: concierge reports take > 3h human time each even after two iterations (breaks the 2–5 h/wk constraint at any realistic scale).

## Honest-interpretation rules

- Leads from the operator's personal network count separately (reported, but excluded from the ≥15).
- A checkout click with no Stripe session start is curiosity, not intent — we count Stripe-side sessions.
- If results are ambiguous (e.g. 12 requests, 1 payment), the default is **one** 14-day extension with a named fix (new channel or new offer), then a hard decision. No second extension.

## Founding-price commitment

The $29/mo founding price is honestly capped at the **first 20 teams** and honored for their subscription lifetime. Cap recorded here so the marketing claim stays true.

## Measurement

- Pageviews/referrers: Cloudflare Web Analytics (free, cookie-less).
- Funnel: D1 tables — `leads` (audit requests) and `events` (`checkout_click`).
- Payments: Stripe dashboard (sessions + completed).

```sql
-- audit requests in window
SELECT COUNT(*) FROM leads WHERE ts >= '<LAUNCH_ISO>';
-- payment-intent clicks by plan
SELECT plan, COUNT(*) FROM events WHERE type='checkout_click' AND ts >= '<LAUNCH_ISO>' GROUP BY plan;
-- lead sources
SELECT source, COUNT(*) FROM leads GROUP BY source ORDER BY 2 DESC;
```

Weekly report to operator every Monday during the window: requests, payment intents, conversion, channel performance, hours spent, decision recommendation.
