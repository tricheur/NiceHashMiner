// POST /api/event — minimal funnel telemetry (e.g. checkout_click) into D1.
// Deliberately tiny: no cookies, no user IDs, just event type + plan + coarse context.

const ALLOWED = new Set(["checkout_click", "pricing_view"]);

export async function onRequestPost({ request, env }) {
  let data = {};
  try { data = await request.json(); } catch { /* sendBeacon sends text sometimes */
    try { data = JSON.parse(await request.text()); } catch { return new Response("bad body", { status: 400 }); }
  }
  const type = String(data.type || "");
  if (!ALLOWED.has(type)) return new Response("unknown event", { status: 400 });

  try {
    await env.DB.prepare(
      `INSERT INTO events (ts, type, plan, referer) VALUES (?1, ?2, ?3, ?4)`
    ).bind(
      new Date().toISOString(),
      type,
      String(data.plan || "").slice(0, 40),
      (request.headers.get("referer") || "").slice(0, 300)
    ).run();
  } catch {
    return new Response("storage error", { status: 500 });
  }
  return Response.json({ ok: true });
}
