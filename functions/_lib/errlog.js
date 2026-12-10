// Error log: every failure a learner meets (in the browser or on the server) lands in one D1 table, `errors`,
// so the owner can ask any AI over MCP "what breaks most?" and catch problems nobody reports.
//   client: js/errlog.js catches page errors + known failures (mic, AI check, voice, lessons, sync) and POSTs /api/log
//   server: functions/api/_middleware.js + functions/mcp/_middleware.js (withErrorLog) record exceptions and 4xx/5xx answers
//   read:   MCP tools error_report (grouped, most frequent first) and error_events (raw events of one group)
// Privacy: no learner text (answers, speech) is ever logged; the admin key is removed from page URLs; uid only when the
// request carried a valid sign-in token. Rows older than KEEP_DAYS are pruned; at most DAY_CAP rows a day (spam guard).
// The table creates itself on first use (same SQL as migrations/0005_errors.sql).
import { sha256hex } from "./store.js";

export const KEEP_DAYS = 90;
export const DAY_CAP = 20000;
export const MAX_EVENTS = 25;          // per POST
const CUT = { code: 60, msg: 300, stack: 1500, page: 200, ua: 200, ver: 40, dev: 40, where: 200 };

const CREATE = [
  `CREATE TABLE IF NOT EXISTS errors (
    id     INTEGER PRIMARY KEY AUTOINCREMENT,
    at     TEXT NOT NULL,
    source TEXT NOT NULL,
    code   TEXT NOT NULL,
    msg    TEXT,
    stack  TEXT,
    page   TEXT,
    fp     TEXT NOT NULL,
    n      INTEGER NOT NULL DEFAULT 1,
    uid    TEXT,
    dev    TEXT,
    ua     TEXT,
    ver    TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS errors_at ON errors (at)`,
  `CREATE INDEX IF NOT EXISTS errors_fp ON errors (fp, at)`,
];

async function withTable(D, fn) {
  try { return await fn(); }
  catch (e) {
    if (!/no such table/i.test(String(e && e.message))) throw e;
    for (const s of CREATE) await D.prepare(s).run();
    return fn();
  }
}

const str = (v, max) => v == null ? null : String(v).replace(/[\u0000-\u0008\u000b-\u001f]/g, " ").slice(0, max) || null;
/** page path without secrets: drops key= (admin key) and token-like params */
export function cleanPage(p) {
  if (!p) return null;
  try {
    const u = new URL(String(p), "https://x.invalid");
    for (const k of [...u.searchParams.keys()]) if (/^(key|token|auth|code)$/i.test(k)) u.searchParams.delete(k);
    return str(u.pathname + u.search, CUT.page);
  } catch { return null; }
}
/** same problem → same group: numbers, ids and long hex/urls in the message are blurred */
export async function fingerprint(source, code, msg, page) {
  const m = String(msg || "").toLowerCase()
    .replace(/https?:\/\/\S+/g, "<url>").replace(/\b[0-9a-f]{8,}\b/g, "<id>").replace(/\d+/g, "<n>").slice(0, 160);
  const path = String(page || "").split("?")[0];
  return (await sha256hex([source, code, m, path].join("|"))).slice(0, 16);
}

function normEvent(e, source) {
  if (!e || typeof e !== "object") return null;
  const code = str(e.code, CUT.code);
  if (!code || !/^[a-z0-9_.:-]+$/i.test(code)) return null;
  const n = Number.isInteger(e.n) && e.n > 0 ? Math.min(e.n, 1000) : 1;
  let at = typeof e.at === "string" && !isNaN(Date.parse(e.at)) ? new Date(e.at) : new Date();
  if (Math.abs(Date.now() - at) > 7 * 864e5) at = new Date();      // a device clock far off: use the server's
  return { source, code, msg: str(e.msg, CUT.msg), stack: str(e.stack, CUT.stack),
    page: source === "server" ? str(e.page, CUT.where) : cleanPage(e.page), n,
    dev: str(e.dev, CUT.dev), ua: str(e.ua, CUT.ua), ver: str(e.ver, CUT.ver), at: at.toISOString() };
}

/** store events; never throws (logging must not break anything). Returns how many were saved. */
export async function logEvents(env, events, { source = "client", uid = null } = {}) {
  const D = env && env.DB;
  if (!D || !Array.isArray(events) || !events.length) return 0;
  try {
    const rows = events.slice(0, MAX_EVENTS).map(e => normEvent(e, source)).filter(Boolean);
    if (!rows.length) return 0;
    const day = new Date().toISOString().slice(0, 10);
    const cnt = await withTable(D, () => D.prepare(`SELECT COUNT(*) AS c FROM errors WHERE at >= ?1`).bind(day).first());
    if (cnt && cnt.c >= DAY_CAP) return 0;
    const stmt = D.prepare(`INSERT INTO errors (at, source, code, msg, stack, page, fp, n, uid, dev, ua, ver)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)`);
    const batch = [];
    for (const r of rows) batch.push(stmt.bind(r.at, r.source, r.code, r.msg, r.stack, r.page,
      await fingerprint(r.source, r.code, r.msg, r.page), r.n, uid, r.dev, r.ua, r.ver));
    if (Math.random() < 0.02) batch.push(D.prepare(`DELETE FROM errors WHERE at < ?1`).bind(new Date(Date.now() - KEEP_DAYS * 864e5).toISOString()));
    await D.batch(batch);
    return rows.length;
  } catch { return 0; }
}

/** one server-side failure (exception or 5xx answer) */
export const logServer = (env, code, msg, where, extra = {}) =>
  logEvents(env, [{ code, msg, page: where, stack: extra.stack, ua: extra.ua, ver: "server" }], { source: "server", uid: extra.uid || null });

const json = (o, status) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

// ai_off: AI switched off on purpose; ai_quota on /api/tts: the free allowance ran out, the app speaks with the device
// voice (logged ONCE per learner by the client as tts_quota — the server copy was 500+ identical rows a day)
const NORMAL = new Set(["sign_in", "pro_required", "ai_off"]);
const NORMAL_AT = { "ai_quota": /^GET \/api\/tts$/ };
/** wrap a Pages Function handler: exceptions → 500 {error:"server_error"} + logged; every 4xx/5xx answer is logged with its
 *  error code (auth refused, not found, AI down, quota…) except the NORMAL ones */
export function withErrorLog(handler) {
  return async ctx => {
    const { request, env } = ctx;
    const url = new URL(request.url);
    const where = request.method + " " + url.pathname;
    const ua = request.headers.get("user-agent");
    const later = p => { try { ctx.waitUntil ? ctx.waitUntil(p) : null; } catch {} return p; };
    let res;
    try { res = await handler(ctx); }
    catch (e) {
      later(logServer(env, "server_exception", e && e.message || String(e), where, { stack: e && e.stack, ua }));
      return json({ error: "server_error" }, 500);
    }
    if (res && res.status >= 400 && !url.pathname.startsWith("/api/log")) {
      let code = "http_" + res.status, msg = null;
      try { const j = await res.clone().json();
        if (j && typeof j.error === "string") code = j.error;
        if (j && j.detail) msg = typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail); } catch {}
      // answers that are the product working as designed, not a failure: a guest asked for their plan, a free user opened a Pro item
      if (!NORMAL.has(code) && !(NORMAL_AT[code] && NORMAL_AT[code].test(where))) later(logServer(env, "server_" + code, (msg ? msg + " " : "") + "(HTTP " + res.status + ")", where, { ua }));
    }
    return res;
  };
}

// ---------- reading (MCP) ----------
const since = days => new Date(Date.now() - Math.min(Math.max(+days || 7, 1), KEEP_DAYS) * 864e5).toISOString();

/** groups of the same problem, most frequent first */
export async function errorReport(env, { days = 7, source = null, code = null, limit = 20 } = {}) {
  const D = env.DB;
  const lim = Math.min(Math.max(+limit || 20, 1), 100);
  const where = [`at >= ?1`], args = [since(days)];
  if (source) { where.push(`source = ?${args.length + 1}`); args.push(source); }
  if (code) { where.push(`code LIKE ?${args.length + 1}`); args.push(code.replace(/\*/g, "%")); }
  const W = where.join(" AND ");
  return withTable(D, async () => {
    const tot = await D.prepare(`SELECT COALESCE(SUM(n),0) AS events, COUNT(DISTINCT fp) AS groups,
      COUNT(DISTINCT uid) AS users, COUNT(DISTINCT dev) AS devices FROM errors WHERE ${W}`).bind(...args).first();
    const { results } = await D.prepare(`SELECT fp, source, code, MAX(msg) AS msg, MAX(page) AS page,
      SUM(n) AS events, COUNT(DISTINCT uid) AS users, COUNT(DISTINCT COALESCE(dev, uid)) AS devices,
      MIN(at) AS first_seen, MAX(at) AS last_seen, MAX(ver) AS last_version
      FROM errors WHERE ${W} GROUP BY fp ORDER BY devices DESC, events DESC LIMIT ${lim}`).bind(...args).all();
    const { results: daily } = await D.prepare(`SELECT substr(at,1,10) AS day, SUM(n) AS events, COUNT(DISTINCT COALESCE(dev, uid)) AS devices
      FROM errors WHERE ${W} GROUP BY day ORDER BY day`).bind(...args).all();
    return { days: +days || 7, totals: tot, by_day: daily, groups: results };
  });
}

/** raw events of one group (or the latest of everything), newest first */
export async function errorEvents(env, { fp = null, uid = null, days = 7, limit = 30 } = {}) {
  const D = env.DB;
  const lim = Math.min(Math.max(+limit || 30, 1), 200);
  const where = [`at >= ?1`], args = [since(days)];
  if (fp) { where.push(`fp = ?${args.length + 1}`); args.push(fp); }
  if (uid) { where.push(`uid = ?${args.length + 1}`); args.push(uid); }
  return withTable(D, async () => (await D.prepare(`SELECT id, at, source, code, msg, stack, page, n, uid, dev, ua, ver
    FROM errors WHERE ${where.join(" AND ")} ORDER BY at DESC LIMIT ${lim}`).bind(...args).all()).results);
}
