// Tests for the error log: server storage + grouping (functions/_lib/errlog.js), the /api and /mcp middleware,
// POST /api/log, the MCP tools error_report / error_events, and the browser logger (js/errlog.js) in a fake page.
// In-memory SQLite (node:sqlite) wrapped as D1; no network.   node scripts/test-errlog.mjs
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { logEvents, withErrorLog, errorReport, errorEvents, fingerprint, cleanPage } from "../functions/_lib/errlog.js";
import { onRequestPost as logApi } from "../functions/api/log.js";
import { onRequest as mcp } from "../functions/_lib/mcp.js";

const root = fileURLToPath(new URL("..", import.meta.url));
let n = 0, failed = 0;
const ok = (c, name, extra) => { n++; if (c) console.log("  ok   " + name); else { failed++; console.log("  FAIL " + name + (extra !== undefined ? "\n       " + JSON.stringify(extra).slice(0, 500) : "")); } };

function fakeD1() {
  const db = new DatabaseSync(":memory:");
  for (const m of ["0001_init.sql", "0003_content.sql"]) db.exec(readFileSync(root + "migrations/" + m, "utf8"));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a.map(v => (v === undefined ? null : v))),
    first: async col => { const r = db.prepare(sql).get(...args); return r ? (col ? r[col] : { ...r }) : null; },
    all: async () => ({ results: db.prepare(sql).all(...args).map(r => ({ ...r })) }),
    run: async () => { const r = db.prepare(sql).run(...args); return { success: true, meta: { changes: Number(r.changes) } }; },
  });
  return { prepare: sql => stmt(sql), batch: async list => { const out = []; for (const s of list) out.push(await s.run()); return out; }, _db: db };
}
const rows = env => { try { return env.DB._db.prepare("SELECT * FROM errors ORDER BY id").all().map(r => ({ ...r })); } catch { return []; } };

// ---------- storage ----------
{
  const env = { DB: fakeD1() };
  const saved = await logEvents(env, [
    { code: "js_error", msg: "x is not defined", page: "/lesson.html?id=hp-01&key=SECRET&preview=1", n: 3, dev: "d1", ver: "20261210q" },
    { code: "bad code with spaces", msg: "dropped" },
    { code: "mic_ai_quota", msg: "m".repeat(5000), stack: "s".repeat(9000) },
  ], { uid: "u1" });
  const r = rows(env);
  ok(saved === 2 && r.length === 2, "creates the table on first use and saves only valid events", r);
  ok(r[0].page === "/lesson.html?id=hp-01&preview=1", "admin key removed from the page", r[0].page);
  ok(r[0].n === 3 && r[0].uid === "u1" && r[0].source === "client", "keeps repeats, uid and source");
  ok(r[1].msg.length === 300 && r[1].stack.length === 1500, "long message and stack are cut");
  ok(await logEvents(env, Array.from({ length: 60 }, () => ({ code: "x" }))) === 25, "at most 25 events per report");
  ok(await logEvents({}, [{ code: "x" }]) === 0, "no database: does nothing, never throws");
  ok(cleanPage("/a?token=1&b=2") === "/a?b=2", "token-like params removed too");
}
{
  const a = await fingerprint("client", "js_error", "Cannot read 'x' of undefined at 12:40", "/lesson.html?id=1");
  const b = await fingerprint("client", "js_error", "Cannot read 'x' of undefined at 98:7", "/lesson.html?id=2");
  const c = await fingerprint("client", "js_error", "Cannot read 'x' of undefined", "/review.html");
  ok(a === b && a !== c, "same problem on the same page groups together; numbers and query do not split it");
}

// ---------- middleware ----------
{
  const env = { DB: fakeD1() };
  const run = async (handler, path = "/api/x") => { const w = []; const res = await withErrorLog(handler)({ request: new Request("https://h.test" + path, { headers: { "user-agent": "UA" } }), env, waitUntil: p => w.push(p) }); await Promise.all(w); return res; };
  const J = (o, s) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
  let res = await run(() => { throw new Error("boom 42"); });
  let r = rows(env);
  ok(res.status === 500 && (await res.json()).error === "server_error", "a crash becomes a clean 500");
  ok(r.length === 1 && r[0].code === "server_server_exception".replace("server_server", "server") && r[0].source === "server" && /boom/.test(r[0].msg) && r[0].stack, "the crash is logged with its stack", r);
  await run(() => J({ error: "ai_quota", detail: [{ model: "w", err: "4006" }] }, 503), "/api/stt");
  await run(() => J({ error: "unauthorized" }, 401), "/api/progress");
  await run(() => J({ error: "not_found" }, 404), "/api/content/item/zz");
  await run(() => J({ error: "pro_required" }, 403), "/api/content/item/hp-p01");
  await run(() => J({ error: "sign_in" }, 401), "/api/me/subscription");
  await run(() => J({ ok: true }, 200));
  r = rows(env).map(x => x.code);
  ok(r.includes("server_ai_quota") && r.includes("server_unauthorized") && r.includes("server_not_found"), "AI, auth and not-found answers are logged", r);
  ok(!r.includes("server_pro_required") && !r.includes("server_sign_in") && r.length === 4, "normal answers (Pro needed, guest) and successes are not", r);
  ok(rows(env).find(x => x.code === "server_ai_quota").msg.includes("4006"), "the AI's own error detail is kept");
  ok(rows(env).find(x => x.code === "server_ai_quota").page === "GET /api/stt", "server errors name the method and path as is");
}

// ---------- POST /api/log ----------
{
  const env = { DB: fakeD1() };
  const post = async (body, headers = {}) => { const w = []; const res = await logApi({ request: new Request("https://h.test/api/log", { method: "POST", body, headers: { "user-agent": "Phone UA", ...headers } }), env, waitUntil: p => w.push(p) }); await Promise.all(w); return res; };
  let res = await post(JSON.stringify({ events: [{ code: "mic_network", msg: "recording upload", page: "/lesson.html?id=hp-01", dev: "abc" }] }), { authorization: "Bearer not-a-real-token" });
  const r = rows(env);
  ok(res.status === 204 && r.length === 1 && r[0].ua === "Phone UA" && r[0].dev === "abc", "browser report saved with the browser's user agent");
  ok(r[0].uid === null, "an invalid sign-in token never sets a uid");
  res = await post("not json");
  ok(res.status === 204 && rows(env).length === 1, "garbage is ignored quietly");
}

// ---------- reading: report + events + MCP ----------
{
  const env = { DB: fakeD1() };
  const KEY = "test-admin-key-0123456789abcdefghijklmnop";
  env.DB._db.prepare("INSERT INTO admin_keys (key_hash, label, created_at) VALUES (?, 'test', ?)").run(createHash("sha256").update(KEY).digest("hex"), new Date().toISOString());
  for (const d of ["a", "b", "c"]) await logEvents(env, [{ code: "mic_ai_quota", msg: "recording upload", page: "/lesson.html", dev: d }]);
  await logEvents(env, [{ code: "js_error", msg: "boom", page: "/index.html", dev: "a", n: 50 }], { uid: "u9" });
  await logEvents(env, [{ code: "check_timeout", msg: "translate", page: "/lesson.html", dev: "a", at: new Date(Date.now() - 5 * 864e5).toISOString() }]);
  const rep = await errorReport(env, { days: 3 });
  ok(rep.groups.length === 2 && rep.groups[0].code === "mic_ai_quota" && rep.groups[0].devices === 3, "groups sorted by devices affected", rep.groups);
  ok(rep.groups[1].events === 50 && rep.groups[1].users === 1, "events count repeats; users count signed-in learners");
  ok(rep.totals.events === 53 && rep.by_day.length >= 1, "totals and a per-day trend");
  ok((await errorReport(env, { days: 30 })).groups.length === 3, "a longer window includes older problems");
  ok((await errorReport(env, { code: "mic_*" })).groups.length === 1, "code wildcard filter");
  const ev = await errorEvents(env, { fp: rep.groups[0].fp });
  ok(ev.length === 3 && ev.every(e => e.code === "mic_ai_quota"), "events of one group");

  const call = async (name, args, key = KEY) => {
    const res = await mcp({ request: new Request("https://h.test/mcp", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + key },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }) }), env, params: {} });
    return res.status === 200 ? JSON.parse((await res.json()).result.content[0].text) : { status: res.status };
  };
  const m = await call("error_report", { days: 7, code: "js_*" });
  ok(m.groups && m.groups.length === 1 && m.groups[0].code === "js_error", "MCP error_report works", m);
  const e = await call("error_events", { fp: m.groups[0].fp });
  ok(e.count === 1 && e.items[0].uid === "u9", "MCP error_events works");
  ok((await call("error_report", {}, "wrong-key")).status === 401, "MCP refuses without the admin key");
  const list = await mcp({ request: new Request("https://h.test/mcp", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + KEY },
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }) }), env, params: {} });
  const names = (await list.json()).result.tools.map(t => t.name);
  ok(names.includes("error_report") && names.includes("error_events"), "tools are listed");
}

// ---------- browser logger (js/errlog.js) in a fake page ----------
async function page(path, { online = true, fetchOk = true } = {}) {
  const store = new Map(), listeners = {}, sent = [], timers = [];
  const ctx = {
    console, URL, JSON, Math, Date, Map, Set, Promise, String, Array, Object,
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    location: { href: "https://h.test" + path, pathname: path.split("?")[0], origin: "https://h.test" },
    navigator: { onLine: online }, document: { currentScript: { src: "https://h.test/js/errlog.js?v=TESTV" }, referrer: "https://h.test/index.html?x=1" },
    setTimeout: (f, ms) => { timers.push(f); return timers.length; }, clearTimeout: () => {},
    addEventListener: (t, f) => { (listeners[t] = listeners[t] || []).push(f); },
    fetch: async (url, o) => { sent.push(JSON.parse(o.body)); return { ok: fetchOk, status: fetchOk ? 204 : 500 }; },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(root + "js/errlog.js", "utf8"), ctx);
  const fire = (t, e) => (listeners[t] || []).forEach(f => f(e));
  const flushAll = async (max = 6) => { for (let i = 0; i < max && timers.length; i++) await timers.shift()(); };
  const queue = () => JSON.parse(store.get("fv-errq") || "[]");
  return { ctx, fire, flushAll, queue, sent, store };
}
{
  const p = await page("/lesson.html?id=hp-01&key=SECRET");
  p.fire("error", { message: "x is not defined", error: { stack: "ReferenceError at lesson.js:10" } });
  p.fire("error", { message: "x is not defined", error: { stack: "ReferenceError at lesson.js:10" } });
  p.fire("error", { message: "ResizeObserver loop completed with undelivered notifications." });
  p.fire("error", { message: "Script error." });
  p.fire("unhandledrejection", { reason: { name: "AbortError", message: "aborted" } });
  p.ctx.logErr("mic_network", "recording upload");
  const q = p.queue();
  ok(q.length === 2 && q[0].n === 2, "same error on the same view folds (n=2); noise and cancelled requests are skipped", q);
  ok(q[0].page === "/lesson.html?id=hp-01" && q[0].ver === "TESTV" && q[0].dev, "page without the admin key, site version and device id");
  await p.flushAll();
  ok(p.sent.length === 1 && p.sent[0].events.length === 2 && !("k" in p.sent[0].events[0]) && p.queue().length === 0, "sent in one batch, then the queue is empty", p.sent);
}
{
  const p = await page("/lesson.html", { online: false });
  p.ctx.logErr("sync_push_failed", "offline");
  await p.flushAll();
  ok(p.sent.length === 0 && p.queue().length === 1, "offline: kept on the device for later");
  const p2 = await page("/lesson.html", { fetchOk: false });
  p2.ctx.logErr("x_y", "1");
  await p2.flushAll();
  ok(p2.sent.length >= 1 && p2.queue().length === 1, "server error: kept and retried later");
}
{
  const p = await page("/lessons/old-link");
  ok(p.queue().some(e => e.code === "page_not_found" && e.msg === "/lessons/old-link" && /from \/index\.html$/.test(e.stack)), "unknown page is reported with where the learner came from", p.queue());
  const p2 = await page("/lesson");
  ok(!p2.queue().length, "real pages (with or without .html) are not reported");
  for (let i = 0; i < 40; i++) p2.ctx.logErr("loop_" + i, "x");
  ok(p2.queue().length === 25, "an error loop on one page stops at 25");
}

console.log(`\n${n - failed}/${n} passed`);
if (failed) process.exitCode = 1;
