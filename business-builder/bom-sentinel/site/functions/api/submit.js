// POST /api/submit — store a free-report request (lead + BOM) in D1, notify operator.
// Accepts application/json (from the page JS) or form-encoded (no-JS fallback).

const MAX_BOM_BYTES = 400 * 1024;
const MAX_FIELD = 300;

function bad(msg, status = 400) {
  return new Response(msg, { status, headers: { "content-type": "text/plain" } });
}

async function sha256hex(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export async function onRequestPost({ request, env }) {
  let data;
  const ctype = request.headers.get("content-type") || "";
  try {
    if (ctype.includes("application/json")) {
      data = await request.json();
    } else {
      const form = await request.formData();
      data = Object.fromEntries(form.entries());
    }
  } catch {
    return bad("Could not parse request body.");
  }

  // Honeypot: bots fill the hidden "website" field. Pretend success.
  if ((data.website || "").trim() !== "") {
    return Response.json({ ok: true });
  }

  const email = String(data.email || "").trim().slice(0, MAX_FIELD);
  const bom = String(data.bom || "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad("Valid email required.");
  if (!bom.trim()) return bad("BOM content required.");
  if (bom.length > MAX_BOM_BYTES) return bad("BOM too large (400 KB max).");

  const bomLines = bom.split(/\r?\n/).filter(l => l.trim()).length;
  const ip = request.headers.get("cf-connecting-ip") || "";
  const ipHash = ip ? (await sha256hex(ip + "|bom-sentinel")).slice(0, 16) : "";

  try {
    await env.DB.prepare(
      `INSERT INTO leads (ts, email, name, company, context, bom_text, bom_lines, source, ip_hash)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`
    ).bind(
      new Date().toISOString(),
      email,
      String(data.name || "").slice(0, MAX_FIELD),
      String(data.company || "").slice(0, MAX_FIELD),
      String(data.context || "").slice(0, 2000),
      bom,
      bomLines,
      request.headers.get("referer") || "",
      ipHash
    ).run();
  } catch (e) {
    return bad("Storage error — please email us your BOM instead.", 500);
  }

  // Best-effort operator notification via Resend (optional: works once RESEND_API_KEY + NOTIFY_EMAIL are set).
  if (env.RESEND_API_KEY && env.NOTIFY_EMAIL) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({
          from: "BOM Sentinel <onboarding@resend.dev>",
          to: [env.NOTIFY_EMAIL],
          subject: `New BOM audit request: ${email} (${bomLines} lines)`,
          text: `Email: ${email}\nName: ${data.name || "-"}\nCompany: ${data.company || "-"}\nLines: ${bomLines}\nContext: ${data.context || "-"}\n\nFetch the BOM from D1 (leads table) and run the pipeline. 48h SLA started ${new Date().toISOString()}.`
        })
      });
    } catch { /* notification is best-effort; lead is already stored */ }
  }

  if (ctype.includes("application/json")) return Response.json({ ok: true });
  return Response.redirect(new URL("/thanks.html", request.url).toString(), 303);
}
