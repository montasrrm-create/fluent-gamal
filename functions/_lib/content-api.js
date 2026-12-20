// /api/content/* — AI-authored content for the client.
//   GET /api/content/catalog   published items (metadata only) + created tracks that have one (public, short cache)
//   GET /api/content/me        {plan, ends_at} of the signed-in user (Bearer Firebase token)
//   GET /api/me/subscription   {plan, ends_at, email, history[]} for the profile page (see subscriptionRoute)
//   GET /api/content/item/:id  full data if published AND (tier free OR caller is Pro); admin key (x-admin-key) also sees drafts
// Pro bodies never leave the server for free users or guests.
import { normalizeContent, normalizeText } from "./bidi-text.js";
import { contentDb, subsDb, trackDb } from "./db.js";

export const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });

export async function sha256hex(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
}
/** true when `key` matches a row in admin_keys (also stamps last_used_at) */
export async function checkAdminKey(env, key) {
  if (typeof key !== "string" || key.length < 20 || key.length > 200) return false;
  const C = contentDb(env), h = await sha256hex(key);
  const row = await C.keyByHash(h);
  if (!row) return false;
  await C.touchKey(h);
  return true;
}

/**
 * Pro = a non-revoked subscription with ends_at > now for this uid or this user's VERIFIED email.
 * Also links rows granted to the email before the user signed up.
 * @returns {{plan:"pro"|"free", ends_at:string|null, email:string|null}}
 */
export async function planOf(env, u) {
  const S = subsDb(env);
  const email = u.emailVerified && u.email ? u.email.trim().toLowerCase() : null;
  if (email) await S.link(u.uid, email);
  const act = await S.active(u.uid, email);
  return { plan: act.length ? "pro" : "free", ends_at: act.length ? act[act.length - 1].ends_at : null, email };
}

/** GET /api/me/subscription — current plan + full history (owner notes are not exposed) */
export async function subscriptionRoute(request, env, verify) {
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  let u;
  try { u = await verify((request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "")); }
  catch { return json({ error: "unauthorized" }, 401); }
  const p = await planOf(env, u), t = new Date().toISOString();
  const rows = await subsDb(env).history(u.uid, p.email);
  const history = rows.map(r => ({ id: r.id, plan: r.plan, months: r.months, starts_at: r.starts_at, ends_at: r.ends_at,
    created_at: r.created_at, revoked_at: r.revoked_at,
    status: r.revoked_at ? "revoked" : r.ends_at <= t ? "ended" : r.starts_at > t ? "upcoming" : "active" }));
  return json({ plan: p.plan, ends_at: p.ends_at, email: p.email, history });
}

/**
 * @param sub    path after "content/"
 * @param verify async (token) => {uid,...} — throws when invalid (verifyFirebaseToken in production)
 */
export async function contentRoute(sub, request, env, verify) {
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  const C = contentDb(env);
  const bearer = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const userOf = async () => { if (!bearer) return null; try { return await verify(bearer); } catch { return null; } };

  if (sub === "catalog") {
    const items = (await C.catalog()).map(i => ({ ...i, title: normalizeText(i.title).text }));
    // tracks the owner created (create_track) that already have a published item; built-in tracks live in the client (data/tracks.js)
    const tracks = (await trackDb(env).listPublic()).map(t => ({ id: t.id, name: t.name, desc: t.desc, icon: t.icon, color: t.color, sort: t.sort }));
    return json({ items, tracks }, 200, { "cache-control": "public, max-age=60" });
  }
  if (sub === "me") {
    const u = await userOf();
    if (!u) return json({ error: "sign_in", reason: "Sign in to see your plan." }, 401);
    const p = await planOf(env, u);
    return json({ plan: p.plan, ends_at: p.ends_at });
  }
  const m = /^item\/([a-z0-9-]{3,80})$/.exec(sub);
  if (m) {
    const row = await C.get(m[1]);
    const admin = request.headers.get("x-admin-key") ? await checkAdminKey(env, request.headers.get("x-admin-key")) : false;
    if (!row || (row.status !== "published" && !admin)) return json({ error: "not_found", reason: "No published item with this id." }, 404);
    const out = { id: row.id, kind: row.kind, tier: row.tier, status: row.status, data: normalizeContent(JSON.parse(row.data)).data };
    if (admin) return json(out);
    if (row.tier === "free") return json(out, 200, { "cache-control": "public, max-age=60" });
    const u = await userOf();
    if (!u) return json({ error: "sign_in", tier: "pro", reason: "This item is on the Pro plan. Sign in first." }, 401);
    if ((await planOf(env, u)).plan !== "pro") return json({ error: "pro_required", tier: "pro", reason: "This item is on the Pro plan." }, 402);
    return json(out);
  }
  return json({ error: "not_found" }, 404);
}
