// POST /api/log — the browser's error reports (js/errlog.js): {events:[{code, msg, stack, page, n, at, dev, ua, ver}]}.
// Anyone may report (guests too); a valid sign-in token adds the uid. Never fails loudly: answers 204 either way.
import { logEvents } from "../_lib/errlog.js";
import { verifyFirebaseToken } from "../_lib/auth.js";
import { FIREBASE_PROJECT_ID } from "../_lib/config.js";

export async function onRequestPost({ request, env, waitUntil }) {
  const done = new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  try {
    const t = await request.text();
    if (t.length > 64 * 1024) return done;
    const o = JSON.parse(t);
    let uid = null;
    const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "") || (o && typeof o.token === "string" ? o.token : "");
    if (token && FIREBASE_PROJECT_ID) { try { uid = (await verifyFirebaseToken(token, FIREBASE_PROJECT_ID)).uid; } catch {} }
    const ua = (request.headers.get("user-agent") || "").slice(0, 200);
    const events = Array.isArray(o && o.events) ? o.events.map(e => ({ ...e, ua: ua })) : [];
    const p = logEvents(env, events, { source: "client", uid });
    if (waitUntil) waitUntil(p); else await p;
  } catch {}
  return done;
}
