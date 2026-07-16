# Phase 0 — Market Research & Candidate Shortlist

**Date:** 2026-07-16
**Status:** CHECKPOINT 1 — awaiting operator selection
**Budget spent:** $0 (constraint respected)

---

## Executive summary

After web research across market trends, distribution channels, free-tier infrastructure, and niche demand signals (sources cited inline, prioritizing 2026 material), the recommendation is:

> **Candidate 1 — "BOM Sentinel": a component-lifecycle & BOM-risk monitoring micro-SaaS for small hardware teams, priced ~$29–79/mo, validated first as a $0 concierge service ("send us your BOM, get a free risk report").**

Rationale in one paragraph: the 2026 "AI wrapper" wave is collapsing (90% projected failure, 25–35% gross margins), and the consensus survivor pattern is **vertical tools built on domain expertise + proprietary/live data that generalist founders can't credibly build**. Component obsolescence is a large, verified, ongoing pain (620k+ parts discontinued in 2025, ~30% of EOLs with no formal notice), incumbents price at $5k–15k+/yr (SiliconExpert, Z2Data, Accuris), and the sub-$100/mo space for 1–20-person hardware teams is nearly empty. The operator's EE background is a genuine moat here, the ongoing operation is ~95% automatable (scheduled data pipeline + LLM report generation + email), and validation costs $0 using Nexar/distributor free API tiers and Cloudflare's free stack.

Runner-up (near-tie on score): Candidate 3 (digital products for EE/embedded engineers) — fastest to first revenue but no recurring revenue and near-zero defensibility. It can be run later as a zero-marginal-cost sidecar; it should not be the primary bet.

---

## 1. Market conditions (July 2026)

**The AI-wrapper flood is real, and it's dying.** Multiple 2026 analyses converge: ~90% of AI-wrapper startups are projected to fail by end of 2026, 60–70% generate zero revenue, and wrappers run 25–35% gross margins vs 70–85% for traditional SaaS ([BuildMVPFast](https://www.buildmvpfast.com/blog/ai-built-micro-saas-vs-traditional-saas-2026), [Preuve AI](https://preuve.ai/blog/are-micro-saas-ideas-still-profitable-2026)). Saturated categories to avoid outright: AI writing tools, image generators, chatbot wrappers, meeting summarizers, social schedulers, generic copy generators ([Medium/2026 saturation guide](https://medium.com/@vicki-larson/in15-ai-micro-saas-ideas-ranked-by-launch-speed-market-saturation-2026-guide-96d4820a4ee4)).

**What survives:** vertical micro-SaaS "so deeply integrated into one specific industry that a general AI can't touch you" ([StartuPage](https://startupa.ge/blog/micro-saas-ideas-2026)); tools whose value comes from real data, relationships, or network effects ([NxCode](https://www.nxcode.io/resources/news/micro-saas-ideas-2026)). Vertical SaaS is a ~$157B market growing 18–22%/yr ([BigIdeasDB](https://bigideasdb.com/saas-market-saturation-2026)).

**Realistic expectations (honesty over optimism):** ~50% of actively-building indie hackers sit at $0–1k MRR; $0→$10k MRR typically takes 12–36 months; healthy time-to-first-paid-customer is 4–8 weeks, and >3 months without revenue usually means wrong scope ([Somethings Blog](https://www.somethingsblog.com/2026/01/24/real-indie-hacker-success-stories-that-prove-its-still-possible-in-2026/), [Better Launch](https://www.betterlaunch.co/blog/indie-hacker)). Our validation criteria below are calibrated to that.

**Digital products data point:** Gumroad's Software Development category has done ~$65.8M, and digital downloads dominate (~85% of catalog); AI-assisted scripts/templates are among current best sellers ([InsightRaider](https://insightraider.com/en/answers/what-digital-products-sell-best-on-gumroad), [ConversionProPlus](https://conversionproplus.com/blog/gumroad-trends-2026-what-s-selling-right-now)).

## 2. Distribution reality (July 2026)

This is where most 2026 launches die, so the business must be chosen with distribution in mind:

- **SEO is a weak primary channel for new sites.** Google referral traffic to publishers fell ~33–38% YoY into early 2026; ~60% of searches are zero-click (77% mobile); CTR on queries with AI Overviews collapsed ~61%; small sites lost ~60% of search referrals over two years vs 22% for large ones ([Memeburn](https://memeburn.com/google-ai-overview-statistics/), [SearchEngineLand](https://searchengineland.com/google-ai-overviews-cut-search-clicks-report-471497), [TheStacc](https://thestacc.com/blog/google-ai-overview-statistics/)).
- **Templated programmatic SEO is dead; data-backed pSEO survives.** Google's May 21, 2026 core update hit template-built pages for −40% to −90% traffic; pages with unique/live structured data (real inventories, live pricing, verified listings) continue to rank and get cited by AI answers ([1ClickReport](https://www.1clickreport.com/blog/google-may-2026-core-update-programmatic-seo-dead), [SEOmatic](https://seomatic.ai/blog/is-programmatic-seo-dead), [DigitalApplied](https://www.digitalapplied.com/blog/programmatic-seo-after-march-2026-surviving-scaled-content-ban)).
- **What works at $0:** direct outreach (10 personalized messages/day), help-first participation in niche communities (subreddits, EEVblog-style forums, Slack/Discords), referral asks, and Product Hunt as *one* visibility channel (still "one of the best free distribution channels," but a one-day spike, not a faucet) ([Inqodo](https://inqodo.com/blogs/how-to-get-your-first-100-saas-customers), [Puthusu](https://www.puthusu.com/blog/is-product-hunt-worth-it), [ProGeekTech](https://www.progeektech.com/post/how-do-saas-startups-get-their-first-100-customers-2026)).
- **Niche dev audiences are premium sponsorship inventory** ($60–150 CPM; niche dev newsletters charge $500–3k/placement) — relevant to the newsletter candidate ([SponsorGap](https://sponsorgap.com/blog/newsletter-sponsorship-rates-2026), [Paved](https://www.paved.com/blog/newsletter-sponsorship-rates/)).

**Implication:** favor businesses whose first 100 customers can come from a small number of identifiable communities and direct outreach — not from SEO volume.

## 3. Verified $0 infrastructure stack (July 2026)

| Layer | Service (free tier) | Verified limits | Source |
|---|---|---|---|
| Hosting/compute | Cloudflare Workers + Pages | 100k req/day, 10ms CPU/invocation, 5 cron triggers, static hosting free | [CF docs](https://developers.cloudflare.com/workers/platform/limits/), [CF pricing](https://www.cloudflare.com/plans/developer-platform/) |
| Database | Cloudflare D1 | 5 GB, 5M row-reads/day, 100k row-writes/day | [D1 docs](https://developers.cloudflare.com/d1/platform/limits/) |
| KV/cache | Workers KV | 1 GB, 100k reads/day, 1k writes/day | same |
| Transactional email | Resend | 3,000/mo (100/day), 1 domain | [Courier comparison](https://www.courier.com/integrations/compare/brevo-vs-resend) |
| Marketing email | Brevo | 300/day (~9k/mo), branded footer | [Brevo help](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan) |
| LLM inference | Gemini 2.5 Flash free tier; Groq; Cerebras; Mistral | Gemini Flash ~1,500 req/day; Groq ~14.4k req/day @ 6k TPM; limits change often — re-verify at build time | [Klymentiev](https://klymentiev.com/blog/free-llm-api), [TokenMix](https://tokenmix.ai/blog/gemini-api-free-tier-limits) |
| Payments | Stripe (standard) | No monthly fee; Canada: 2.9% + C$0.30 domestic, +0.8% intl cards, +2% FX | [Stripe CA pricing](https://stripe.com/en-ca/pricing), [Affonso calc](https://affonso.io/resources/stripe-fee-calculator/canada) |
| Merchant of record (later) | Stripe Managed Payments (ex-Lemon Squeezy, public preview Feb 2026); Paddle; Gumroad (10% + processing) | MoR handles global VAT/sales tax | [Lemon Squeezy 2026 update](https://www.lemonsqueezy.com/blog/2026-update), [GlobalSolo comparison](https://www.globalsolo.global/blog/stripe-vs-paddle-vs-lemon-squeezy-2026) |
| Analytics | Cloudflare Web Analytics; PostHog free tier | Free; PostHog ~1M events/mo (re-verify at build) | vendor sites |
| Component data | Nexar (Octopart) API | Free "Welcome 1K": 1,000 calls/mo, 100 matched parts in playground; paid plans unpublished | [Nexar](https://nexar.com/api), [Octopart FAQ](https://octopart.com/faq/for-api-users) |
| Component data (alt) | DigiKey / Mouser developer APIs | Free tiers exist; exact limits & ToS to verify at build time (flagged as an open item) | — |

## 4. Scoring rubric and results

Weights per operating prompt: Agent-operability 25%, Time to first revenue 20%, Zero-cost validation 20%, Founder fit 15%, Demand evidence 15%, Defensibility 5%.

| # | Candidate | Agent-op (25%) | 1st rev (20%) | $0 valid. (20%) | Fit (15%) | Demand (15%) | Defens. (5%) | **Weighted** |
|---|---|---|---|---|---|---|---|---|
| **1** | **BOM Sentinel — BOM risk monitoring SaaS** | 9 | 7 | 8 | 10 | 8 | 6 | **8.25** |
| 3 | EE digital product line (Gumroad/LS) | 8 | 9 | 10 | 8 | 7 | 3 | 8.20 |
| 4 | "Component Watch" automated newsletter + data site | 9 | 4 | 9 | 9 | 6 | 5 | 7.35 |
| 2 | Datasheet-extraction API (PDF → structured JSON) | 9 | 5 | 7 | 9 | 6 | 5 | 7.15 |
| 5 | PCB-fab quote comparison site (live data + affiliate) | 8 | 5 | 8 | 8 | 5 | 4 | 6.75 |

---

## 5. Candidate deep-dives

### Candidate 1 — "BOM Sentinel" (RECOMMENDED)

**Model.** A subscription service where a hardware team uploads their BOM (CSV/Excel of manufacturer part numbers) and the system continuously watches every line item: lifecycle status (Active/NRND/EOL/obsolete), PCN/EOL notices parsed by LLM, distributor stock/price drift, and AI-suggested drop-in or near-fit alternates (clearly labeled as candidates for engineering verification, never as approved substitutes). Weekly diff emails plus instant alerts on critical changes, and a monthly board-level risk summary. Effectively "SiliconExpert for teams that can't justify $5k–15k/yr."

**Target customer.** Hardware startups, product design consultancies, and small OEMs with 1–20 engineers who manage BOMs in spreadsheets and get burned by EOL surprises (Winnipeg/Canada network first — agtech, aerospace suppliers, consultancies — then global via communities).

**Price point.** $29/mo (1 BOM ≤200 lines), $79/mo (5 BOMs), one-off "BOM risk audit" at $49 as the entry product. CAD/USD dual pricing.

**Demand evidence (cited).** 620k+ components discontinued in 2025 alone; a majority of 2025 EOLs lacked a PCN (~30% figure for 2023: ~473k EOLs, no formal notice for nearly a third) ([Z2Data](https://www.z2data.com/insights/components-are-going-eol-without-product-change-notifications-at-alarming-rates), [WinWinChip 2026 guide](https://www.winwinchip.com/blog/detail/component-obsolescence-management-eol-nrnd-survival-guide-2026/52.html)). A single $2 regulator going EOL forces redesign + FCC/CE re-certification cascades ([Qishi](https://www.hdshi.com/how-to-implement-a-semiconductor-component-obsolescence-management-program-for-long-life-products)). Incumbent entry pricing ~$5k–15k/yr (SiliconExpert), enterprise for Z2Data/Accuris ([Gitnux roundup](https://gitnux.org/best/obsolescence-management-software/)). Nearest low-end tools are inventory-first (PartsBox $39–199/mo) or EMS-quoting-first (CalcuQuote), not monitoring-first ([PartsBox pricing](https://partsbox.com/pricing.html)). ByteSnap's free "BOM health" tool is a 10-question marketing questionnaire, not monitoring ([Electronics-Lab](https://www.electronics-lab.com/free-bom-assessment-tool-targets-component-lifecycle-management/)) — evidence the topic pulls leads.

**Validation experiment ($0).** Landing page on Cloudflare Pages (free `.pages.dev` subdomain acceptable at this stage): "Send your BOM, get a free component-risk report in 48h" + a real Stripe payment link for the $49 audit and a $29/mo early-bird plan (tests payment intent, not just interest). Fulfillment is concierge: I run the pipeline semi-manually within Nexar's 1,000 free calls/mo (~10 × 100-line BOMs) + distributor APIs, LLM drafts the report, operator sanity-checks the first few. Distribution: help-first posts in r/PrintedCircuitBoard, r/embedded, r/AskElectronics (rules-compliant, operator posts), EEVblog forum, one Show HN, LinkedIn post, and ~20 direct emails to hardware consultancies (drafts provided for operator review).

**Validation criteria (pre-registered).** Within 21 days of launch: ≥15 free-audit requests AND (≥3 paid-checkout starts OR ≥1 paid conversion). **Kill criteria:** <5 audit requests or 0 payment-intent events after full channel execution → return to shortlist.

**Agent architecture.** Cloudflare cron Worker (weekly + daily critical scan) → part-status fetch (Nexar/DigiKey/Mouser APIs) → diff engine in D1 → LLM (Gemini Flash free tier) parses PCN PDFs and drafts human-readable risk reports → Resend delivers → Stripe webhooks manage plans → support inbox triaged by agent with escalation rules (ambiguous/angry/legal → operator). Ongoing human time: ~1–2 h/wk reviewing flagged escalations and community replies.

**Honest failure risks.** (1) *Data licensing:* Nexar/Octopart and distributor API ToS for commercial use must be verified before launch; paid Nexar tier may be required at scale (unpublished pricing — Phase 2 budget risk). Mitigation: distributor APIs + manufacturer PCN feeds, license upgrade only after revenue. (2) *"Insurance" sales problem:* small teams may not pay for prevention until after they've been burned — exactly what the payment-intent test measures. (3) *Cofactr risk:* VC-funded Cofactr went "free-to-start" for procure-to-ship in Oct 2025 ([BusinessWire](https://www.businesswire.com/news/home/20251030380894/en/)) and could absorb the niche; differentiation = lightweight self-serve monitoring without procurement/warehousing lock-in, non-US-centric. (4) *Liability:* alternate-part suggestions must carry explicit "verify before use" framing.

### Candidate 2 — Datasheet-extraction API

**Model.** Developer API: POST a component datasheet PDF → structured JSON (parametrics, absolute-max tables, pinouts, package data), plus a small web UI. Sold usage-based to builders of procurement tools, EDA plugins, marketplaces, and test labs. **Customer:** EE-tooling developers. **Price:** free 50 parses/mo → $19–99/mo tiers. **Evidence:** AI-EDA momentum is real but enterprise-focused — Energent claims 94.4% datasheet-parsing accuracy, CELUS/Circuit Mind target enterprise design automation ([Energent](https://www.energent.ai/energent/compare/en/ai-powered-eda-tools), [CognitiveFuture roundup](https://cognitivefuture.ai/best-ai-tools-for-electrical-engineering/)); a cheap self-serve API for small tool-builders is underserved (inference). **Validation:** landing page + live demo endpoint + Show HN; criteria: 25 API signups / 3 paying in 30 days. **Architecture:** stateless Worker pipeline over free LLM tiers with eval harness on a golden datasheet set. **Risks:** accuracy liability for engineering data; frontier models absorbing the capability; B2D sales cycle slower than it looks; per-parse LLM cost squeezes margins at low price points.

### Candidate 3 — EE/embedded digital product line (runner-up)

**Model.** A branded line of high-quality digital products for EEs/firmware devs on Gumroad or Stripe checkout: production-grade firmware starter kits (Zephyr/ESP-IDF with CI, OTA, tests), hardware design-review checklists, KiCad library/template packs, EE interview-prep packs. AI produces and maintains; operator QCs. **Customer:** working EEs/firmware devs and students. **Price:** $15–79 one-time. **Evidence:** Gumroad Software Dev category ~$65.8M lifetime; templates/scripts are the highest-volume sellers; AI-assisted assets trending ([InsightRaider](https://insightraider.com/en/answers/what-digital-products-sell-best-on-gumroad)). **Validation:** ship product #1 in a week, post to relevant communities, criteria: 10 sales in 30 days. **Architecture:** agent maintains repos/docs/changelogs, answers buyer questions via email agent, publishes content loop. **Risks:** zero moat (any competent dev can clone), single-sale economics (no MRR), marketplace discovery is weak without audience — distribution is the whole game. Strong as a *sidecar* later; weak as the primary bet.

### Candidate 4 — "Component Watch" automated newsletter + live data site

**Model.** Weekly AI-compiled digest of notable EOL/PCN notices, allocation/stock anomalies, significant price moves, and new-part releases — the exhaust of Candidate 1's data pipeline — plus a small live "recently obsoleted parts" database page (data-backed pSEO that survives the May 2026 update pattern). Free newsletter → sponsorships at niche-dev CPMs ($60–150 CPM cited above) + premium tier ($5/mo) for custom watchlists. **Customer:** EEs, procurement folks, hardware founders. **Evidence:** niche dev newsletters monetize at $500–3k/placement ([SponsorGap](https://sponsorgap.com/blog/newsletter-sponsorship-rates-2026)); no dominant obsolescence-focused newsletter found (inference from absence — weak evidence). **Validation:** 300 subscribers in 45 days via communities → else kill. **Risks:** slow to revenue (needs ~2–5k subs before sponsorship money), audience-building is the hard part, and it's a feature of Candidate 1's funnel more than a standalone business. **Note:** highest-synergy candidate — recommend folding into C1's marketing loop regardless of selection.

### Candidate 5 — PCB-fab quote comparison site

**Model.** Live comparison of PCB/PCBA pricing and lead times (JLCPCB, PCBWay, OSH Park, Aisler, etc.) for a given board spec; monetized via affiliate/referral programs (PCBWay affiliate pays commission on referred purchases; JLCPCB runs an EE affiliate program — [PCBWay](https://www.pcbway.com/helpcenter/promotions/Do_you_have_an_Affiliate_Program_.html), [JLCPCB](https://jlcpcb.com/help/article/Affiliate-Program-for-Electronic-Engineers)). Live-data pages are the surviving pSEO pattern. **Customer:** hobbyists → small hardware teams. **Evidence:** affiliate programs verified; traffic economics post-AI-search unproven (weak). **Validation:** 20 quote-comparisons/day organic within 60 days. **Risks:** affiliate commissions are small (single-digit % of low-priced fab runs), quoting APIs are inconsistent/scrape-hostile (ToS check required), SEO headwinds hit exactly this content type, and fabs can change referral terms unilaterally. Scored lowest; included for completeness.

### Considered and rejected outright

- **Generic AI-wrapper SaaS** (writing/chat/meeting tools): 90% failure projection, saturated, no founder edge.
- **AI receptionist / local-service AI for trades:** real demand, but sales require phone calls and local trust-building — violates the 2–5 h/wk automatability constraint.
- **Crypto/trading bots** (despite the host repo being NiceHashMiner): regulatory/ToS risk, zero-sum, capital at risk — fails the sustainable-business rule.
- **Etsy/printables, faceless-content channels:** saturated, platform-policy fragile, misrepresentation risks.

---

## 6. Canada / Manitoba compliance flags (not legal advice — for professional review before revenue)

- **GST/HST:** registration required once worldwide taxable revenue exceeds C$30,000 over four consecutive quarters ([PwC](https://taxsummaries.pwc.com/canada/corporate/other-taxes)). Below that: small-supplier exemption.
- **Manitoba RST (7%):** as of **Jan 1, 2026**, software subscriptions/SaaS, data storage, and remote processing became broadly taxable in Manitoba; MB sellers register once MB taxable sales pass ~$30k/yr (out-of-province digital vendors selling into MB face register-from-first-sale rules) ([MLT Aikins](https://www.mltaikins.com/insights/retail-sales-tax-on-cloud-computing-services/), [Quaderno](https://quaderno.io/guides/manitoba-rst-guide/), [Jones & Cosman](https://jonescosman.com/manitoba-rst-online-sellers/), [MB RST-033](https://www.gov.mb.ca/finance/taxation/pubs/bulletins/033.pdf)). Most early revenue will likely be non-MB, keeping this moot initially — but confirm with an accountant before charging Canadian customers.
- **US/EU sales tax:** a merchant-of-record (Stripe Managed Payments — public preview Feb 2026; or Paddle) outsources this entirely for ~5% + fixed fee; sensible once revenue is real. US economic-nexus thresholds (~$100k/state) are far away.
- **ToS/licensing:** Nexar/Octopart and DigiKey/Mouser API terms for commercial use must be read before launch (open item in Phase 1). No scraping in violation of ToS.

## 7. What happens after selection (preview of Phase 1)

1. Verify Nexar + DigiKey/Mouser API ToS and register free API keys (operator action: account signups, ~15 min).
2. Build landing page + BOM upload + Stripe payment link + analytics on Cloudflare free tier.
3. Build the concierge pipeline (BOM parse → part status → risk report draft).
4. Draft all community posts/outreach emails for operator review.
5. Pre-register validation/kill criteria (above) and launch on operator approval (Checkpoint 2).

## Checkpoint 1 — operator decisions needed

1. **Select a candidate** (recommendation: Candidate 1 — BOM Sentinel).
2. Confirm you can spare ~1–2 h in week 1 for account signups (Cloudflare, Stripe, Nexar/DigiKey/Mouser, Resend) — all free.
3. Optional: list any existing assets to leverage (personal domain, DigiKey/Mouser accounts, LinkedIn/forum presence, local hardware contacts).
