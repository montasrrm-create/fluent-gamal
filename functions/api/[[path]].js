// /api/* — Cloudflare Pages Function (a Worker deployed with the site on every push).
import { verifyFirebaseToken } from "../_lib/auth.js";
import { db } from "../_lib/db.js";
import { FIREBASE_PROJECT_ID } from "../_lib/config.js";

const json = (o, status = 200) => new Response(JSON.stringify(o), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const MAX_BODY = 512 * 1024;

export async function onRequest({ request, env, params }) {
  const path = (params.path || []).join("/");
  const method = request.method;

  if (path === "health") return json({ ok: true, db: !!env.DB, auth: !!FIREBASE_PROJECT_ID });
  if (!env.DB || !FIREBASE_PROJECT_ID) return json({ error: "not_configured" }, 503);

  let user;
  try {
    const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    user = await verifyFirebaseToken(token, FIREBASE_PROJECT_ID);
  } catch (e) {
    return json({ error: "unauthorized" }, 401);
  }
  const d = db(env);

  // GET /api/progress — called once per session after sign-in (also records the user)
  if (path === "progress" && method === "GET") {
    await d.upsertUser(user);
    const row = await d.getProgress(user.uid);
    return json({ data: row ? JSON.parse(row.data) : null, updated_at: row ? row.updated_at : null });
  }
  // PUT /api/progress — batched sync from the client (every ~30s while dirty, and on page hide)
  if (path === "progress" && method === "PUT") {
    const body = await request.text();
    if (body.length > MAX_BODY) return json({ error: "too_large" }, 413);
    let o; try { o = JSON.parse(body); } catch { return json({ error: "bad_json" }, 400); }
    if (!o || typeof o.data !== "object" || o.data === null || Array.isArray(o.data)) return json({ error: "bad_body" }, 400);
    await d.putProgress(user.uid, JSON.stringify(o.data));
    return json({ ok: true });
  }
  return json({ error: "not_found" }, 404);
}
