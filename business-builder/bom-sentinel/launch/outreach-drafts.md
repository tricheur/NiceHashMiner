# Outreach drafts — for operator review & posting

Every draft below is written to be posted **by the operator, under their own name, with builder disclosure**. Edit freely; keep the disclosure. Replace `SITE_URL` with the live URL (+ the `?src=` tag per channel from the distribution plan).

---

## 1. r/hwstartups — beta-tester ask

**Title:** I built a cheap "is my BOM about to bite me" checker — looking for beta BOMs (free report)

**Body:**
Hardware folks — last year 620k+ electronic parts went EOL, and roughly a third of EOL events ship with no PCN. The tools that catch this (SiliconExpert, Z2Data) start around $5–15k/yr, which is nothing for an OEM and impossible for a 3-person startup.

I'm an EE and I built a lighter version: upload your BOM CSV, get back a risk report — lifecycle status per line (Active/NRND/EOL/obsolete), distributor stock depth, single-source flags, and the "act on these first" list with candidate alternates for the critical parts.

It's new, so during beta I'm doing free reports (up to 200 lines, 48h turnaround, your BOM stays confidential and gets deleted on request). I want ugly real-world BOMs — KiCad/Altium exports, messy spreadsheets, whatever you have.

SITE_URL

Happy to answer questions about the risk logic here in the thread. And if you've been burned by a part going EOL mid-production, I'd genuinely like to hear the story — that's the problem I'm trying to make cheap to avoid.

---

## 2. EEVblog forum — Manufacturing & Assembly

**Title:** Obsolescence monitoring for small teams — free BOM risk reports while I beta this

**Body:**
Long-time lurker/occasional poster. I've watched small shops get wrecked by a single quiet EOL — the $2 regulator that forces a respin plus re-cert. The enterprise tools that watch for this are $5k+/yr, so most small teams just... don't, and find out from their CM.

I built a small service that does the useful core: check every MPN on a BOM against live lifecycle + distributor availability data, flag EOL/NRND/single-source/thin-stock parts, and write it up in plain English with candidate alternates for the criticals (clearly marked "verify before use" — I'm not pretending substitution is automatic).

While it's in beta I'm doing free reports (200 lines, 48h, confidential). If you've got a BOM you suspect has skeletons in it, I'd love to run it: SITE_URL

Full disclosure: I built it, it's new, and during beta every report is human-reviewed by me before it goes out. Feedback — especially "this flag is wrong because X" — is the most valuable thing you can give me.

---

## 3. r/PrintedCircuitBoard — show the artifact

**Title:** Made a BOM risk report generator — here's what it flags on a typical 20-line board

**Body:**
[Attach screenshot of a real (sample/own-project) report — the "Act on these first" section]

Built a tool that takes a BOM CSV and checks each line for lifecycle risk (EOL/NRND/obsolete), distributor stock depth, and single-source exposure, then ranks what to fix first. The screenshot is from my own test board.

Doing free runs during beta if anyone wants their board checked (I built it — disclosure): SITE_URL. Also interested in what else you'd want flagged — lead time? RoHS/REACH deltas? price drift?

---

## 4. LinkedIn — founder story post

Last year, more than 620,000 electronic components were discontinued. Roughly a third of EOL notices never reach the teams using those parts.

Big OEMs pay $5,000–15,000/yr for tools that watch this. Small hardware teams use... hope.

I'm an electrical engineer in Winnipeg, and I built BOM Sentinel to close that gap: send your BOM, get an engineer-readable risk report — what's dying, what's thin, what to fix first — for the price of a team lunch, not a team offsite.

Beta = free risk reports this month. If you build hardware (or know someone who does), the link is in the comments. And if a part going EOL has ever cost you a respin, tell me about it — those stories are shaping what this becomes.

*(Link in first comment: SITE_URL)*

---

## 5. Show HN (hold until ≥3 real reports shipped; include permissioned sample)

**Title:** Show HN: BOM Sentinel – EOL/availability risk reports for hardware BOMs

**Text:**
Hardware teams below ~50 people rarely monitor component obsolescence — the tools cost $5k–15k/yr (SiliconExpert et al.), so EOL surprises arrive via the contract manufacturer, mid-production. 620k+ parts were discontinued last year; ~1/3 of EOL events have no formal notice.

BOM Sentinel is my attempt at the affordable version: upload a BOM CSV → per-line lifecycle status (via licensed component-data APIs), stock-depth and single-source flags, and a ranked "act on these first" list with candidate alternates. Free report during beta; $49 deep audit; $29/mo continuous monitoring.

Sample report (real board, shared with permission): [LINK]

It's concierge-ish during beta — pipeline does the analysis, I review every report before it ships. Curious what HN thinks of the risk heuristics (stock-vs-annual-volume thresholds are the roughest part) and what you'd want monitored that I'm not.

---

## 6. Cold email — hardware consultancy (variant A: peer angle)

**Subject:** EOL surprises on client boards — cheap way to look good

Hi {{FirstName}},

{{One personalized line — recent project of theirs, mutual connection, or their specialty.}}

I'm an EE in Winnipeg. I built a small service that takes a BOM and returns a component risk report — what's EOL/NRND, what's down to one distributor, what to fix first, with candidate alternates for the criticals.

For a consultancy I think it's a margin item: run it on every client design at handoff ("here's your design + a supply-risk report"), or on old client boards as a reason to re-engage them.

I'll run your gnarliest BOM free — 48h, confidential, no strings. If the report's useful we can talk about a per-project or monthly setup; if not, you got a free audit.

Worth a try? Just reply with a CSV.

{{Operator name}}
BOM Sentinel — SITE_URL

## 7. Cold email — small OEM (variant B: risk angle)

**Subject:** Which part on {{Product}}'s BOM dies first?

Hi {{FirstName}},

Every hardware team has one: the part that quietly went EOL and turned into a respin plus re-certification. 620k+ components were discontinued last year — a third with no notice.

I run BOM Sentinel, a lightweight monitoring service for teams that can't justify $10k/yr enterprise tools. Send your BOM (CSV), and in 48h you get a plain-English risk report: per-line lifecycle status, stock-depth flags, and the shortlist of parts to deal with before they deal with you.

First report is free while we're in beta. Confidential, deleted on request, no card.

{{Operator name}} — electrical engineer, Winnipeg
SITE_URL

---

## 8. Post-report follow-up email (sent 3 days after free report delivery)

**Subject:** Your BOM report — and the two things it didn't cover

Hi {{FirstName}},

Hope the risk report was useful — especially the {{worst finding}} flag.

Two things the free report doesn't do:

1. **Depth** — the $49 deep audit covers up to 500 lines and adds vetted candidate alternates for *every* critical/high-risk part, plus email Q&A with me on the findings: {{AUDIT_LINK}}
2. **Time** — a report is a snapshot. Parts go EOL year-round. Continuous monitoring re-checks your BOM weekly and alerts you the day something changes: $29/mo founding price ({{N}} of 20 seats left, locked for life): {{MONITOR_LINK}}

Either way — if anything in the report looked wrong, tell me. Beta feedback shapes the tool.

{{Operator name}}

---

## 9. r/AskElectronics-style helpful comment (template — use only where on-topic & allowed)

> This is unfortunately common — [specific, genuinely helpful answer to their EOL/sourcing question, 2–4 sentences, links to real resources like the manufacturer's PCN page or octopart].
>
> If it helps: I run a free BOM risk-check during beta (I built it — full disclosure) that flags exactly this kind of thing across a whole BOM. No pressure either way; the answer above works regardless.

---

## Operator personalization checklist per send/post

- [ ] Replace SITE_URL (+ correct `?src=` tag), {{names}}, {{links}}, real seat counts.
- [ ] 1–2 genuinely personal lines in cold emails (no fake familiarity).
- [ ] Verify the community's self-promo rules *today*, not from memory.
- [ ] Screenshots show real output only (sample board or permissioned data), never mocked-up customer data.
