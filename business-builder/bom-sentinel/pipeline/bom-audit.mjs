#!/usr/bin/env node
// BOM Sentinel — audit pipeline.
// Takes a BOM CSV, checks each line's lifecycle/availability, emits a risk report (md + html).
//
//   node bom-audit.mjs --in sample-bom.csv --mock
//   NEXAR_CLIENT_ID=… NEXAR_CLIENT_SECRET=… node bom-audit.mjs --in customer.csv --source nexar
//   MOUSER_API_KEY=… node bom-audit.mjs --in customer.csv --source mouser
//
// Flags:
//   --in <file>        BOM CSV (required)
//   --out <base>       output basename (default: report-<inputname>)
//   --source <s>       mock | nexar | mouser   (default: mock unless creds present)
//   --mock             force mock source
//   --annual-qty <n>   assumed annual build volume for availability math (default 100)
//   --project <name>   project name for the report header
//   --no-cache         skip the local API cache
//
// Zero npm dependencies by design: runs anywhere Node 18+ exists.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

// ---------- args ----------
const args = {};
{
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith("--")) {
      const k = a[i].slice(2);
      if (i + 1 < a.length && !a[i + 1].startsWith("--")) { args[k] = a[++i]; } else { args[k] = true; }
    }
  }
}
if (!args.in) { console.error("Usage: node bom-audit.mjs --in <bom.csv> [--mock] [--source nexar|mouser]"); process.exit(1); }

const ANNUAL_QTY = parseInt(args["annual-qty"] || "100", 10);
const PROJECT = args.project || args.in.replace(/\.[^.]+$/, "");
const CACHE_FILE = new URL(".bom-audit-cache.json", import.meta.url).pathname;
const CACHE_TTL_MS = 7 * 24 * 3600 * 1000;

// ---------- CSV parsing (handles quoted fields, CRLF, BOM) ----------
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", inQ = false;
  text = text.replace(/^﻿/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
      else field += c;
    } else if (c === '"') inQ = true;
    else if (c === "," || c === ";" || c === "\t") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some(f => f.trim() !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some(f => f.trim() !== "")) rows.push(row);
  return rows;
}

// ---------- column detection ----------
const COL_PATTERNS = {
  mpn:  [/^(mpn|manufacturer\s*part\s*(number|no|#)?|mfr\.?\s*part|mfg\.?\s*part|part\s*number|part\s*#|partno|orderable)/i],
  mfr:  [/^(manufacturer|mfr|mfg|maker|brand)$/i],
  qty:  [/^(qty|quantity|count|per\s*board)/i],
  ref:  [/^(ref|reference|refdes|designator|designators)/i],
  desc: [/^(desc|description|value|comment)/i],
};
function detectColumns(header) {
  const map = {};
  header.forEach((h, i) => {
    const t = h.trim();
    for (const [key, pats] of Object.entries(COL_PATTERNS)) {
      if (map[key] === undefined && pats.some(p => p.test(t))) map[key] = i;
    }
  });
  return map;
}
function looksLikeMpn(s) {
  return /^[A-Za-z0-9][A-Za-z0-9._\/+-]{3,}$/.test(s.trim()) && /\d/.test(s);
}

function extractBomLines(csvText) {
  const rows = parseCsv(csvText);
  if (!rows.length) return [];
  let cols = detectColumns(rows[0]);
  let start = 1;
  if (cols.mpn === undefined) {
    // Headerless: pick the column with the most MPN-looking values.
    start = 0;
    const width = Math.max(...rows.map(r => r.length));
    let best = 0, bestScore = -1;
    for (let c = 0; c < width; c++) {
      const score = rows.reduce((s, r) => s + (looksLikeMpn(r[c] || "") ? 1 : 0), 0);
      if (score > bestScore) { bestScore = score; best = c; }
    }
    cols = { mpn: best };
  }
  const seen = new Map();
  for (const r of rows.slice(start)) {
    const mpn = (r[cols.mpn] || "").trim();
    if (!mpn || !looksLikeMpn(mpn)) continue;
    const qty = cols.qty !== undefined ? (parseInt((r[cols.qty] || "").replace(/[^\d]/g, ""), 10) || 1) : 1;
    if (seen.has(mpn)) { seen.get(mpn).qty += qty; continue; }
    seen.set(mpn, {
      mpn,
      mfr:  cols.mfr  !== undefined ? (r[cols.mfr]  || "").trim() : "",
      ref:  cols.ref  !== undefined ? (r[cols.ref]  || "").trim() : "",
      desc: cols.desc !== undefined ? (r[cols.desc] || "").trim() : "",
      qty,
    });
  }
  return [...seen.values()];
}

// ---------- cache ----------
function loadCache() {
  if (args["no-cache"]) return {};
  try { return JSON.parse(readFileSync(CACHE_FILE, "utf8")); } catch { return {}; }
}
function saveCache(c) {
  if (args["no-cache"]) return;
  try { writeFileSync(CACHE_FILE, JSON.stringify(c)); } catch { /* non-fatal */ }
}

// ---------- data sources ----------
// Each source returns: { found, lifecycle, mfr, totalStock, sellerCount, minLead, source, note? }

function mockLookup(mpn) {
  // Deterministic pseudo-random status from the MPN hash, so demos are stable offline.
  const h = parseInt(createHash("sha256").update(mpn).digest("hex").slice(0, 8), 16);
  const roll = h % 100;
  let lifecycle = "Active";
  if (roll < 6) lifecycle = "Obsolete";
  else if (roll < 12) lifecycle = "End of Life";
  else if (roll < 22) lifecycle = "NRND";
  const stockRoll = (h >> 8) % 100;
  const totalStock = lifecycle === "Obsolete" ? 0
    : stockRoll < 15 ? (h % 40)
    : 500 + (h % 90000);
  return {
    found: (h % 100) !== 97, // ~1% unmatched
    lifecycle, mfr: "", totalStock,
    sellerCount: 1 + ((h >> 16) % 6),
    minLead: null,
    source: "mock (demo data — NOT real part status)",
  };
}

async function fetchJson(url, opts, tries = 3) {
  for (let t = 1; ; t++) {
    try {
      const r = await fetch(url, opts);
      if (r.status === 429 && t < tries) { await new Promise(s => setTimeout(s, 1500 * t)); continue; }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (t >= tries) throw e;
      await new Promise(s => setTimeout(s, 800 * t));
    }
  }
}

let nexarToken = null;
async function nexarLookup(mpn) {
  // NOTE: verify field names against the current Nexar supply schema on the first
  // authenticated run (https://api.nexar.com/graphql — use their playground).
  if (!nexarToken) {
    const body = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.NEXAR_CLIENT_ID,
      client_secret: process.env.NEXAR_CLIENT_SECRET,
      scope: "supply.domain",
    });
    const tok = await fetchJson("https://identity.nexar.com/connect/token", {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body,
    });
    nexarToken = tok.access_token;
  }
  const q = `query ($mpn: String!) {
    supSearchMpn(q: $mpn, limit: 1) {
      results {
        part {
          mpn
          manufacturer { name }
          lifecycleStatus
          totalAvail
          sellers { company { name } offers { inventoryLevel } }
        }
      }
    }
  }`;
  const data = await fetchJson("https://api.nexar.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${nexarToken}`, "content-type": "application/json" },
    body: JSON.stringify({ query: q, variables: { mpn } }),
  });
  const part = data?.data?.supSearchMpn?.results?.[0]?.part;
  if (!part) return { found: false, source: "nexar" };
  return {
    found: true,
    lifecycle: part.lifecycleStatus || "Unknown",
    mfr: part.manufacturer?.name || "",
    totalStock: part.totalAvail ?? null,
    sellerCount: part.sellers?.length ?? null,
    minLead: null,
    source: "nexar",
  };
}

async function mouserLookup(mpn) {
  // NOTE: verify request/response fields against current Mouser Search API docs on first run.
  const data = await fetchJson(
    `https://api.mouser.com/api/v1/search/partnumber?apiKey=${process.env.MOUSER_API_KEY}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ SearchByPartRequest: { mouserPartNumber: mpn, partSearchOptions: "Exact" } }),
    }
  );
  const p = data?.SearchResults?.Parts?.[0];
  if (!p) return { found: false, source: "mouser" };
  const stock = parseInt(String(p.AvailabilityInteger ?? p.Availability ?? "").replace(/[^\d]/g, ""), 10);
  return {
    found: true,
    lifecycle: p.LifecycleStatus || "Active", // Mouser omits status for many active parts
    mfr: p.Manufacturer || "",
    totalStock: Number.isFinite(stock) ? stock : null,
    sellerCount: 1, // single-distributor view
    minLead: p.LeadTime || null,
    source: "mouser (single-distributor stock view)",
  };
}

// ---------- risk engine ----------
const LC_CRIT = /(obsolete|end.?of.?life|\beol\b|discontinued|last.?time.?buy|\bltb\b)/i;
const LC_HIGH = /(nrnd|not\s*recommended)/i;

function classify(line, d) {
  const notes = [];
  let tier = "OK";
  if (!d.found) {
    tier = "UNKNOWN";
    notes.push("No match in component database — check the part number, or it may be custom/mechanical. Needs manual review.");
  } else if (LC_CRIT.test(d.lifecycle || "")) {
    tier = "CRITICAL";
    notes.push(`Lifecycle status "${d.lifecycle}". Plan a redesign or last-time-buy now; qualify an alternate before stock disappears.`);
  } else if (LC_HIGH.test(d.lifecycle || "")) {
    tier = "HIGH";
    notes.push(`Marked "${d.lifecycle}" — the manufacturer is steering new designs away. Expect an EOL notice; qualify an alternate on your schedule, not theirs.`);
  } else {
    if (d.totalStock === 0) {
      tier = "HIGH";
      notes.push("Zero distributor stock visible. Could be allocation or a quiet phase-out — verify supply before the next build.");
    } else if (d.totalStock !== null && d.totalStock < line.qty * ANNUAL_QTY) {
      tier = "MEDIUM";
      notes.push(`Visible stock (${d.totalStock.toLocaleString()}) is below one year of your builds (${(line.qty * ANNUAL_QTY).toLocaleString()} pcs at ${ANNUAL_QTY} units/yr). Watch it or buffer inventory.`);
    }
    if (d.sellerCount !== null && d.sellerCount <= 1 && tier === "OK") {
      tier = "MEDIUM";
      notes.push("Single visible distributor — sourcing is one hiccup away from a line-down. Consider a second source or alternate.");
    }
  }
  return { tier, notes };
}

const TIER_ORDER = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, UNKNOWN: 3, OK: 4 };
const TIER_WEIGHT = { CRITICAL: 10, HIGH: 5, MEDIUM: 2, UNKNOWN: 1, OK: 0 };

function grade(riskIndex) {
  return riskIndex < 5 ? "A" : riskIndex < 15 ? "B" : riskIndex < 30 ? "C" : riskIndex < 50 ? "D" : "F";
}

// ---------- report rendering ----------
function mdEscape(s) { return String(s || "").replace(/\|/g, "\\|"); }

function renderMarkdown(results, meta) {
  const counts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, UNKNOWN: 0, OK: 0 };
  results.forEach(r => counts[r.tier]++);
  const weighted = results.reduce((s, r) => s + TIER_WEIGHT[r.tier], 0);
  const riskIndex = results.length ? Math.round((weighted / (results.length * 10)) * 100) : 0;
  const g = grade(riskIndex);

  const summarySentences = [];
  summarySentences.push(`We analyzed **${results.length} unique parts** from ${meta.project}.`);
  if (counts.CRITICAL) summarySentences.push(`**${counts.CRITICAL} part${counts.CRITICAL > 1 ? "s are" : " is"} already EOL/obsolete** — these are redesign-or-buy-now items.`);
  if (counts.HIGH) summarySentences.push(`**${counts.HIGH}** carr${counts.HIGH > 1 ? "y" : "ies"} high risk (NRND or no visible stock).`);
  if (counts.MEDIUM) summarySentences.push(`${counts.MEDIUM} have availability/sourcing concerns worth watching.`);
  if (counts.UNKNOWN) summarySentences.push(`${counts.UNKNOWN} couldn't be matched and need a manual look.`);
  if (!counts.CRITICAL && !counts.HIGH) summarySentences.push(`No parts require immediate action — a healthy BOM by current data.`);

  const sorted = [...results].sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier] || String(a.mpn).localeCompare(String(b.mpn)));
  const focus = sorted.filter(r => r.tier === "CRITICAL" || r.tier === "HIGH");

  const lines = [];
  lines.push(`# BOM Risk Report — ${meta.project}`);
  lines.push("");
  lines.push(`**Date:** ${meta.date} · **Parts analyzed:** ${results.length} · **Data source:** ${meta.source} · **Assumed volume:** ${ANNUAL_QTY} units/yr`);
  lines.push("");
  lines.push(`## Overall: grade ${g} (risk index ${riskIndex}/100)`);
  lines.push("");
  lines.push(`| Critical | High | Medium | Unknown | OK |`);
  lines.push(`|---:|---:|---:|---:|---:|`);
  lines.push(`| ${counts.CRITICAL} | ${counts.HIGH} | ${counts.MEDIUM} | ${counts.UNKNOWN} | ${counts.OK} |`);
  lines.push("");
  lines.push(summarySentences.join(" "));
  lines.push("");

  if (focus.length) {
    lines.push(`## Act on these first`);
    lines.push("");
    for (const r of focus) {
      lines.push(`### ${r.tier === "CRITICAL" ? "🔴" : "🟠"} ${r.mpn}${r.mfr ? ` (${r.mfr})` : ""}`);
      if (r.desc || r.ref) lines.push(`*${[r.ref, r.desc].filter(Boolean).join(" — ")}*`);
      lines.push("");
      r.notes.forEach(n => lines.push(`- ${n}`));
      if (r.stockStr) lines.push(`- Visible distributor stock: ${r.stockStr}`);
      lines.push("");
    }
  }

  lines.push(`## Full annex — every line`);
  lines.push("");
  lines.push(`| Part | Manufacturer | Qty | Lifecycle | Stock | Risk |`);
  lines.push(`|---|---|---:|---|---:|---|`);
  for (const r of sorted) {
    lines.push(`| ${mdEscape(r.mpn)} | ${mdEscape(r.mfr) || "—"} | ${r.qty} | ${mdEscape(r.lifecycle) || "—"} | ${r.stockStr || "—"} | ${r.tier} |`);
  }
  lines.push("");
  lines.push(`## Methodology & limits`);
  lines.push("");
  lines.push(`Lifecycle and stock come from ${meta.source} at analysis time; they change without notice. ` +
    `"Unknown" lines usually mean a nonstandard part number, a custom/mechanical part, or a database gap — not necessarily a problem. ` +
    `Any suggested alternates are candidates for **your** engineering verification (electrical, mechanical, compliance) — this report is decision support, not sign-off.`);
  lines.push("");
  lines.push(`— BOM Sentinel · Winnipeg, Canada · Generated by our automated pipeline${meta.reviewed ? ", reviewed by a human engineer" : ""}.`);
  return { md: lines.join("\n"), riskIndex, grade: g, counts };
}

function renderHtml(md, meta) {
  // Minimal md→html good enough for our own report structure (headings, tables, lists, bold/italic).
  let html = md
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/^### (.*)$/gm, "<h3>$1</h3>")
    .replace(/^## (.*)$/gm, "<h2>$1</h2>")
    .replace(/^# (.*)$/gm, "<h1>$1</h1>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*\n]+)\*/g, "<em>$1</em>")
    .replace(/^- (.*)$/gm, "<li>$1</li>");
  html = html.replace(/(<li>[\s\S]*?<\/li>)(?!\s*<li>)/g, "<ul>$1</ul>");
  // tables
  html = html.replace(/((?:^\|.*\|\s*$\n?)+)/gm, block => {
    const rows = block.trim().split("\n").filter(r => !/^\|[\s:|-]+\|$/.test(r.trim()));
    const cells = rows.map(r => r.replace(/^\||\|$/g, "").split("|").map(c => c.trim()));
    if (!cells.length) return block;
    const head = cells[0], body = cells.slice(1);
    return `<table><thead><tr>${head.map(c => `<th>${c}</th>`).join("")}</tr></thead>` +
      `<tbody>${body.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  });
  html = html.split(/\n{2,}/).map(b => /^<(h\d|ul|table)/.test(b.trim()) ? b : (b.trim() ? `<p>${b.trim().replace(/\n/g, "<br>")}</p>` : "")).join("\n");
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BOM Risk Report — ${meta.project}</title>
<style>body{font:15px/1.6 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1c1917;max-width:860px;margin:0 auto;padding:32px 20px}
h1{font-size:26px}h2{font-size:20px;margin-top:28px;border-top:1px solid #e7e5e4;padding-top:18px}h3{font-size:16px;margin-top:18px}
table{border-collapse:collapse;width:100%;font-size:13.5px;margin:12px 0}th,td{border:1px solid #e7e5e4;padding:6px 9px;text-align:left}
th{background:#faf9f7}ul{margin:8px 0 8px 22px}</style></head><body>${html}</body></html>`;
}

// ---------- main ----------
const csvText = readFileSync(args.in, "utf8");
const bomLines = extractBomLines(csvText);
if (!bomLines.length) { console.error("No part numbers found in that CSV — check the MPN column."); process.exit(2); }

let sourceName = args.source;
if (args.mock) sourceName = "mock";
if (!sourceName) {
  sourceName = process.env.NEXAR_CLIENT_ID ? "nexar" : process.env.MOUSER_API_KEY ? "mouser" : "mock";
}
const lookup = { mock: mockLookup, nexar: nexarLookup, mouser: mouserLookup }[sourceName];
if (!lookup) { console.error(`Unknown source "${sourceName}".`); process.exit(1); }
if (sourceName === "nexar" && !process.env.NEXAR_CLIENT_ID) { console.error("Set NEXAR_CLIENT_ID / NEXAR_CLIENT_SECRET."); process.exit(1); }
if (sourceName === "mouser" && !process.env.MOUSER_API_KEY) { console.error("Set MOUSER_API_KEY."); process.exit(1); }

console.log(`BOM Sentinel: ${bomLines.length} unique parts · source: ${sourceName}`);
const cache = loadCache();
const results = [];
let apiCalls = 0;

for (const line of bomLines) {
  const key = `${sourceName}:${line.mpn}`;
  let d = cache[key] && Date.now() - cache[key].at < CACHE_TTL_MS ? cache[key].d : null;
  if (!d) {
    try {
      d = await lookup(line.mpn);
      apiCalls++;
      cache[key] = { at: Date.now(), d };
      if (sourceName !== "mock") await new Promise(s => setTimeout(s, 350)); // be polite to free tiers
    } catch (e) {
      d = { found: false, source: sourceName, note: `lookup error: ${e.message}` };
    }
  }
  const { tier, notes } = classify(line, d);
  if (d.note) notes.push(d.note);
  results.push({
    ...line,
    lifecycle: d.found ? d.lifecycle : "no match",
    mfr: line.mfr || d.mfr || "",
    stockStr: d.totalStock === null || d.totalStock === undefined ? "" : d.totalStock.toLocaleString(),
    tier, notes,
  });
  const mark = { CRITICAL: "🔴", HIGH: "🟠", MEDIUM: "🟡", UNKNOWN: "⚪", OK: "🟢" }[tier];
  console.log(`  ${mark} ${line.mpn} — ${d.found ? d.lifecycle : "no match"}`);
}
saveCache(cache);

const meta = {
  project: PROJECT,
  date: new Date().toISOString().slice(0, 10),
  source: sourceName === "mock" ? "MOCK DEMO DATA (not real part status)" : sourceName,
  reviewed: false,
};
const { md, riskIndex, grade: g, counts } = renderMarkdown(results, meta);
const outBase = args.out || `report-${PROJECT.replace(/[^\w.-]+/g, "_")}`;
writeFileSync(`${outBase}.md`, md);
writeFileSync(`${outBase}.html`, renderHtml(md, meta));
console.log(`\nGrade ${g} (risk index ${riskIndex}/100) — critical:${counts.CRITICAL} high:${counts.HIGH} medium:${counts.MEDIUM} unknown:${counts.UNKNOWN} ok:${counts.OK}`);
console.log(`API calls used: ${apiCalls} · Wrote ${outBase}.md and ${outBase}.html`);
