// /api/* — Cloudflare Pages Function (a Worker deployed with the site on every push).
import { verifyFirebaseToken } from "../_lib/auth.js";
import { db, pushDb } from "../_lib/db.js";
import { mergeState } from "../_lib/merge.js";
import { decide, pick, fill, isWin, learnTime, localNow, sendFCM, GOODBYE } from "../_lib/push.js";
import { FIREBASE_PROJECT_ID } from "../_lib/config.js";
import { contentRoute, subscriptionRoute } from "../_lib/content-api.js";

const json = (o, status = 200) => new Response(JSON.stringify(o), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const MAX_BODY = 512 * 1024;

export async function onRequest({ request, env, params }) {
  const path = (params.path || []).join("/");
  const method = request.method;

  if (path === "health") return json({ ok: true, db: !!env.DB, auth: !!FIREBASE_PROJECT_ID, tts: !!env.AI });
  if (!env.DB || !FIREBASE_PROJECT_ID) return json({ error: "not_configured" }, 503);

  if (path.startsWith("push/")) return pushRoute(path.slice(5), request, env);
  if (path === "me/subscription") return subscriptionRoute(request, env, t => verifyFirebaseToken(t, FIREBASE_PROJECT_ID));
  if (path.startsWith("content/")) return contentRoute(path.slice(8), request, env, t => verifyFirebaseToken(t, FIREBASE_PROJECT_ID));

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
    // merge with what the account already has (another device may have saved since this one pulled)
    const row = await d.getProgress(user.uid);
    let prev = null; try { prev = row ? JSON.parse(row.data) : null; } catch {}
    const merged = prev && typeof prev === "object" ? mergeState(o.data, prev) : o.data;
    const out = JSON.stringify(merged);
    if (out.length > MAX_BODY) return json({ error: "too_large" }, 413);
    await d.putProgress(user.uid, out);
    return json({ ok: true });
  }
  return json({ error: "not_found" }, 404);
}

// ----- daily reminders: /api/push/* (guests allowed: the FCM token is the device id) -----
const okTz = tz => { try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; } };
const okMin = m => Number.isInteger(m) && m >= 0 && m < 1440;
const okDay = d => d == null || /^\d{4}-\d{2}-\d{2}$/.test(d);

async function pushRoute(sub, request, env) {
  const P = pushDb(env);
  const origin = new URL(request.url).origin;

  // Called by the cron Worker every 15 min. Safe to call any time: it only sends what is due and never twice.
  if (sub === "run" && request.method === "POST") {
    if (!env.FCM_SERVICE_ACCOUNT) return json({ error: "no_fcm_key" }, 503);
    const devices = await P.enabled(), stats = await P.stats();
    const out = { checked: devices.length, sent: 0, gone: 0, errors: 0 };
    for (const dev of devices) {
      const due = decide(dev);
      if (!due) continue;
      const day = localNow(dev.tz).day;
      const sentToday = (dev.last_sent_day === day ? dev.sent_today : 0) + 1;
      let t, extra = {};
      if (due.kind === "goodbye") { t = GOODBYE; extra.enabled = 0; }
      else t = pick(due.kind, due.data, stats, dev.recent);
      const link = origin + (t.id.startsWith("daily-words") || t.id === "back-words" ? "/review.html" : t.id === "daily-brain" ? "/grammar.html" : "/index.html") + "?from=push";
      const res = await sendFCM(env, dev.token, { title: fill(t.title, due.data), body: fill(t.body, due.data), link, tag: due.kind });
      if (res === "gone") { out.gone++; await P.remove(dev.token); continue; }
      if (res !== "ok") { out.errors++; continue; }
      out.sent++;
      await P.countSent(t.id);
      const recent = [t.id, ...(dev.recent || "").split(",").filter(x => x && x !== t.id)].slice(0, 4).join(",");
      await P.update(dev.token, { last_sent_day: day, sent_today: sentToday, last_sent_at: new Date().toISOString(), last_template: t.id, recent, ...extra });
    }
    return json(out);
  }

  let o; try { o = await request.json(); } catch { return json({ error: "bad_json" }, 400); }
  if (!o || typeof o.token !== "string" || o.token.length < 20 || o.token.length > 4096) return json({ error: "bad_token" }, 400);

  if (sub === "subscribe" && request.method === "POST") {
    if (!okTz(o.tz) || !(o.remindMin == null || okMin(o.remindMin)) || !okDay(o.lastActiveDay)) return json({ error: "bad_body" }, 400);
    let uid = null;
    try { const tk = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (tk) uid = (await verifyFirebaseToken(tk, FIREBASE_PROJECT_ID)).uid; } catch {}
    const prev = await P.get(o.token);
    await P.upsert({ token: o.token, uid, tz: o.tz, autoTime: o.remindMin == null ? 1 : 0,
      remindMin: o.remindMin ?? prev?.remind_min ?? 1200, streak: Math.max(0, Math.min(10000, o.streak | 0)), lastActiveDay: o.lastActiveDay || null });
    return json({ ok: true });
  }
  const dev = await P.get(o.token);
  if (!dev) return json({ error: "unknown_device" }, 404);

  if (sub === "activity" && request.method === "POST") {           // first practice of the day
    if (!okDay(o.day) || !okMin(o.min)) return json({ error: "bad_body" }, 400);
    const f = { last_active_day: o.day, streak: Math.max(0, Math.min(10000, o.streak | 0)) };
    if (dev.auto_time && dev.last_active_day !== o.day) f.remind_min = learnTime(dev.remind_min, o.min);
    if (isWin(dev)) { await P.countWin(dev.last_template); f.last_sent_at = null; }
    if (!dev.enabled && dev.last_template === "goodbye") f.enabled = 1;  // they came back: resume
    await P.update(o.token, f);
    return json({ ok: true });
  }
  if (sub === "settings" && request.method === "POST") {
    if (!(o.remindMin == null || okMin(o.remindMin))) return json({ error: "bad_body" }, 400);
    await P.update(o.token, { enabled: o.enabled ? 1 : 0, auto_time: o.remindMin == null ? 1 : 0, ...(o.remindMin == null ? {} : { remind_min: o.remindMin }) });
    return json({ ok: true });
  }
  if (sub === "test" && request.method === "POST") {                // "send me one now" from the menu, max once a minute
    if (!env.FCM_SERVICE_ACCOUNT) return json({ error: "no_fcm_key" }, 503);
    if (dev.last_template === "test" && Date.now() - Date.parse(dev.last_sent_at) < 60000) return json({ error: "slow_down" }, 429);
    await P.update(o.token, { last_template: "test", last_sent_at: new Date().toISOString() });
    const res = await sendFCM(env, o.token, { title: "التذكير شغال", body: "كده هنفكّرك كل يوم في وقتك. تقدر تغيّره أو تقفله من المنيو.", link: origin + "/index.html?from=push", tag: "test" });
    if (res === "gone") await P.remove(o.token);
    return json({ ok: res === "ok", res });
  }
  if (sub === "unsubscribe" && request.method === "POST") { await P.remove(o.token); return json({ ok: true }); }
  return json({ error: "not_found" }, 404);
}
