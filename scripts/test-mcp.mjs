// Tests for the MCP server (/mcp) and /api/content/* against an in-memory SQLite (node:sqlite)
// wrapped to look like Cloudflare D1. Nothing touches a real database or the network.
//   node scripts/test-mcp.mjs
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { onRequest as mcp } from "../functions/_lib/mcp.js";
import { contentRoute } from "../functions/_lib/content-api.js";
import { contentRoute as _cr, subscriptionRoute } from "../functions/_lib/content-api.js";
import { onRequest as api } from "../functions/api/[[path]].js";
import { validateLesson, validateGrammar, exampleLesson, exampleGrammar } from "../functions/_lib/content.js";

const root = fileURLToPath(new URL("..", import.meta.url));

// ---------- fake D1 ----------
function fakeD1() {
  const db = new DatabaseSync(":memory:");
  for (const m of ["0001_init.sql", "0003_content.sql"]) db.exec(readFileSync(root + "migrations/" + m, "utf8"));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a.map(v => (v === undefined ? null : v))),
    first: async col => { const r = db.prepare(sql).get(...args); return r ? (col ? r[col] : { ...r }) : null; },
    all: async () => ({ results: db.prepare(sql).all(...args).map(r => ({ ...r })) }),
    run: async () => { const r = db.prepare(sql).run(...args); return { success: true, meta: { changes: Number(r.changes) } }; },
  });
  return { prepare: sql => stmt(sql), _db: db };
}

const env = { DB: fakeD1() };
const KEY = "test-admin-key-0123456789abcdefghijklmnop";
env.DB._db.prepare("INSERT INTO admin_keys (key_hash, label, created_at) VALUES (?, 'test', ?)")
  .run(createHash("sha256").update(KEY).digest("hex"), new Date().toISOString());
const t0 = new Date().toISOString();
// u-pro becomes Pro only through grant_pro below (users.plan is just a mirror, never the source of truth)
env.DB._db.prepare("INSERT INTO users (id, email, name, plan, created_at, last_seen) VALUES ('u-free', 'free@example.com', null, 'free', ?, ?), ('u-pro', 'Pro@Example.com', null, 'pro', ?, ?)").run(t0, t0, t0, t0);
const TOKENS = {
  "free-token": { uid: "u-free", email: "free@example.com", emailVerified: true },
  "pro-token": { uid: "u-pro", email: "Pro@Example.com", emailVerified: true },
  "later-token": { uid: "u-later", email: "later@example.com", emailVerified: true },          // signs up after the grant
  "unverified-token": { uid: "u-fake", email: "later@example.com", emailVerified: false },     // same email, not verified
};
const verify = async t => { if (TOKENS[t]) return TOKENS[t]; throw new Error("bad token"); };

// ---------- helpers ----------
const HOST = "https://dev.example.test";
let n = 0, failed = 0;
function ok(cond, name, extra) {
  n++;
  if (cond) console.log("  ok   " + name);
  else { failed++; console.log("  FAIL " + name + (extra !== undefined ? "\n       " + JSON.stringify(extra).slice(0, 600) : "")); }
}
let rid = 0;
async function rpc(method, params, { path = [], query = "", auth = `Bearer ${KEY}`, raw } = {}) {
  const headers = { "content-type": "application/json", accept: "application/json, text/event-stream" };
  if (auth) headers.authorization = auth;
  const body = raw !== undefined ? raw : JSON.stringify({ jsonrpc: "2.0", id: ++rid, method, ...(params ? { params } : {}) });
  const res = await mcp({ request: new Request(`${HOST}/mcp${path.length ? "/" + path.join("/") : ""}${query}`, { method: "POST", headers, body }), env, params: { path } });
  const txt = await res.text();
  return { status: res.status, body: txt ? JSON.parse(txt) : null, headers: res.headers };
}
const tool = async (name, args, opts) => {
  const r = await rpc("tools/call", { name, arguments: args }, opts);
  const res = r.body.result;
  return { ...r, res, data: res && JSON.parse(res.content[0].text.startsWith("#") ? '"guide"' : res.content[0].text), text: res && res.content[0].text };
};
async function content(sub, { token, adminKey } = {}) {
  const headers = {};
  if (token) headers.authorization = "Bearer " + token;
  if (adminKey) headers["x-admin-key"] = adminKey;
  const res = await contentRoute(sub, new Request(`${HOST}/api/content/${sub}`, { headers }), env, verify);
  return { status: res.status, body: await res.json(), cache: res.headers.get("cache-control") };
}

async function mySub(token) {
  const res = await subscriptionRoute(new Request(`${HOST}/api/me/subscription`, { headers: token ? { authorization: "Bearer " + token } : {} }), env, verify);
  return { status: res.status, body: await res.json() };
}
const lesson = exampleLesson();      // built-in hp-01 in upload format (id hp-p01, lvl, order {en, ar})
const unit = exampleGrammar();       // built-in g-phr as g-p-phrasal-2

// ---------- protocol ----------
console.log("protocol");
let r = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } });
ok(r.status === 200 && r.body.result.protocolVersion === "2025-06-18" && r.body.result.capabilities.tools, "initialize 2025-06-18", r.body);
r = await rpc("initialize", { protocolVersion: "2025-03-26" });
ok(r.body.result.protocolVersion === "2025-03-26", "initialize 2025-03-26 negotiated");
r = await rpc("initialize", { protocolVersion: "1999-01-01" });
ok(r.body.result.protocolVersion === "2025-06-18", "unknown version -> latest");
r = await rpc(null, null, { raw: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) });
ok(r.status === 202 && r.body === null, "notifications/initialized -> 202");
r = await rpc("ping");
ok(r.status === 200 && r.body.result && Object.keys(r.body.result).length === 0, "ping");
r = await rpc("nope/method");
ok(r.body.error && r.body.error.code === -32601, "unknown method -> -32601");
r = await rpc(null, null, { raw: "{not json" });
ok(r.body.error && r.body.error.code === -32700, "parse error -> -32700");
r = await rpc(null, null, { raw: JSON.stringify([{ jsonrpc: "2.0", id: 1, method: "ping" }, { jsonrpc: "2.0", method: "notifications/initialized" }]) });
ok(Array.isArray(r.body) && r.body.length === 1 && r.body[0].id === 1, "batch (2025-03-26 style)");
const getRes = await mcp({ request: new Request(`${HOST}/mcp`, { method: "GET" }), env, params: {} });
ok(getRes.status === 405, "GET -> 405");
const optRes = await mcp({ request: new Request(`${HOST}/mcp`, { method: "OPTIONS" }), env, params: {} });
ok(optRes.status === 204 && optRes.headers.get("access-control-allow-origin") === "*", "OPTIONS CORS preflight");
ok(r.headers.get("access-control-allow-origin") === "*", "CORS header on POST");

console.log("auth");
r = await rpc("ping", null, { auth: "Bearer wrong-key-wrong-key-wrong-key" });
ok(r.status === 401 && r.body.error, "bad key -> 401");
r = await rpc("ping", null, { auth: null });
ok(r.status === 401, "no key -> 401");
r = await rpc("ping", null, { auth: null, path: [KEY] });
ok(r.status === 200 && r.body.result, "key as last path segment /mcp/<key>");
r = await rpc("ping", null, { auth: null, query: "?key=" + KEY });
ok(r.status === 200 && r.body.result, "key as ?key=");
r = await rpc("ping", null, { auth: "Bearer some-oauth-token-from-client", path: [KEY] });
ok(r.status === 200, "path key wins over an unrelated Authorization header");
ok(!!env.DB._db.prepare("SELECT last_used_at FROM admin_keys").get().last_used_at, "last_used_at updated");

console.log("tools");
r = await rpc("tools/list");
const names = r.body.result.tools.map(t => t.name);
ok(["get_authoring_guide", "list_tracks", "list_content", "get_content", "upsert_lesson", "upsert_grammar_unit", "set_status", "set_tier", "delete_content",
  "grant_pro", "revoke_pro", "list_subscriptions"].every(x => names.includes(x)), "tools/list has all 12 tools", names);
ok(r.body.result.tools.every(t => t.description && t.inputSchema && t.inputSchema.type === "object"), "every tool has description + object schema");
let t = await tool("get_authoring_guide", {});
ok(t.text.includes("hp-p01") && t.text.includes("g-p-phrasal-2") && t.text.includes('"ar": "عمري ما هستسلم"') && t.text.includes(`${HOST}/lesson.html?id=`) && /emoji/i.test(t.text), "get_authoring_guide: examples + rules + host preview URL");
t = await tool("list_tracks", {});
ok(t.data.length >= 7 && t.data[0].builtin_lessons.length > 0 && t.data.some(x => x.id === "sl" && x.explicit), "list_tracks");

console.log("validators accept the real built-in examples");
ok(validateLesson(lesson).ok, "hp-01 (as hp-p01) is valid", validateLesson(lesson).errors);
ok(validateGrammar(unit).ok, "g-phr (as g-p-phrasal-2) is valid", validateGrammar(unit).errors);

console.log("upsert_lesson");
const bad = structuredClone(lesson);
bad.id = "hp-01"; bad.min = "8"; bad.extra = 1; bad.words[0] = ["give up"]; bad.gaps[0][0] = "no gap here";
bad.quiz[0][2] = 9; bad.story.text = bad.story.text.replace("[clumsy]", "[clumsyy]"); bad.ar += " 🎉"; bad.note = { title: "x", html: "<a href='x'>y</a>" };
t = await tool("upsert_lesson", { lesson: bad });
const errs = (t.data && t.data.errors) || [];
ok(t.res.isError === true && errs.length >= 8, "invalid lesson -> isError with a list of errors", errs);
for (const [frag, what] of [["id:", "bad id"], ["unknown field \"extra\"", "unknown field"], ["min:", "min type"], ["words[0]", "word tuple"],
  ["gaps[0][0]", "missing ___"], ["quiz[0][2]", "answer index"], ["[clumsyy]", "story link to unknown word"], ["ar: no emoji", "emoji"], ["<a>", "html tag"]])
  ok(errs.some(e => e.includes(frag)), "  reports " + what, errs);
console.log("level + word-order translation rules");
for (const [mut, frag, what] of [
  [L => { delete L.lvl; }, "lvl: required", "lesson without lvl"],
  [L => { L.lvl = "B1+"; }, "lvl: required", "lesson lvl B1+ (not CEFR A1-B2)"],
  [L => { L.order = ["I will never give up"]; }, "order[0]: must be {", "order item as bare string (no Arabic)"],
  [L => { L.order = [{ en: "I will never give up" }]; }, "order[0].ar", "order item without ar"],
  [L => { L.order = [{ en: "I will never give up", ar: "never ever" }]; }, "order[0].ar: must be the Arabic", "order ar not Arabic"],
  [L => { L.order = [{ en: "I will never give up", ar: "عمري ما هستسلم", x: 1 }]; }, "unknown field \"x\"", "order item extra field"],
]) {
  const L = structuredClone(lesson); mut(L);
  const res = await tool("upsert_lesson", { lesson: L });
  ok(res.res.isError && res.data.errors.some(e => e.includes(frag)), "rejects " + what, res.data);
}
const uNoLvl = structuredClone(unit); delete uNoLvl.lvl;
ok(!validateGrammar(uNoLvl).ok && validateGrammar({ ...unit, lvl: "A1" }).ok, "grammar unit: lvl required, A1 accepted");
t = await tool("upsert_lesson", { lesson: { ...lesson, drill: "g-p-missing" } });
ok(t.res.isError && t.data.errors.some(e => e.startsWith("drill:")), "drill to a non-existent uploaded unit is refused");
t = await tool("upsert_lesson", { lesson });
ok(!t.res.isError && t.data.ok && t.data.status === "draft" && t.data.tier === "pro" && t.data.created, "valid lesson saved as pro draft", t.data);
ok(t.data.preview_url === `${HOST}/lesson.html?id=hp-p01&preview=1`, "preview URL");
t = await tool("upsert_lesson", { lesson: JSON.stringify(lesson) });
ok(t.data.ok && !t.data.created && t.data.status === "draft", "lesson sent as JSON string also accepted (update)");

console.log("upsert_grammar_unit");
const badU = structuredClone(unit); badU.items[0] = ["No braces here.", ["a", "b"], ""]; badU.lvl = "C2";
t = await tool("upsert_grammar_unit", { unit: badU });
ok(t.res.isError && t.data.errors.some(e => e.startsWith("items[0][0]")) && t.data.errors.some(e => e.startsWith("lvl")), "invalid unit -> errors", t.data);
t = await tool("upsert_grammar_unit", { unit, publish: true, tier: "free" });
ok(t.data.ok && t.data.status === "published" && t.data.tier === "free" && t.data.preview_url.includes("grammar.html?u=g-p-phrasal-2"), "valid unit published free", t.data);
t = await tool("upsert_lesson", { lesson: { ...lesson, id: "hp-p01", drill: "g-p-phrasal-2" } });
ok(t.data.ok && t.data.status === "draft", "lesson with uploaded drill unit accepted, status kept");

console.log("list / get / status / tier");
t = await tool("list_content", { kind: "lesson" });
ok(t.data.count === 1 && t.data.items[0].id === "hp-p01" && t.data.items[0].status === "draft", "list_content kind=lesson", t.data);
t = await tool("list_content", { status: "published" });
ok(t.data.count === 1 && t.data.items[0].id === "g-p-phrasal-2", "list_content status=published");
t = await tool("get_content", { id: "hp-p01" });
ok(t.data.data && t.data.data.story && t.data.title === lesson.ar, "get_content returns full data");

let c = await content("catalog");
ok(c.status === 200 && c.body.items.length === 1 && c.body.items[0].id === "g-p-phrasal-2" && !("data" in c.body.items[0]), "catalog: published only, metadata only", c.body);
ok(c.body.items[0].level === "B1", "catalog includes the CEFR level");
ok(/public/.test(c.cache), "catalog is publicly cacheable");
c = await content("item/hp-p01");
ok(c.status === 404, "draft hidden from anonymous (404)");
c = await content("item/hp-p01", { adminKey: KEY });
ok(c.status === 200 && c.body.status === "draft" && c.body.data.id === "hp-p01", "draft visible with x-admin-key");
c = await content("item/hp-p01", { adminKey: "wrong-key-wrong-key-wrong-key" });
ok(c.status === 404, "wrong admin key does not reveal draft");

t = await tool("set_status", { id: "hp-p01", status: "published" });
ok(t.data.ok, "set_status published");
c = await content("catalog");
ok(c.body.items.some(i => i.id === "hp-p01" && i.tier === "pro" && i.kind === "lesson" && i.track === "hp"), "catalog lists the published lesson");
c = await content("item/hp-p01");
ok(c.status === 401 && c.body.error === "sign_in" && !c.body.data, "pro item, anonymous -> 401 without body", c.body);
c = await content("item/hp-p01", { token: "garbage" });
ok(c.status === 401 && !c.body.data, "pro item, invalid token -> 401");
c = await content("item/hp-p01", { token: "free-token" });
ok(c.status === 402 && c.body.error === "pro_required" && !c.body.data, "pro item, free user -> 402 without body", c.body);
console.log("subscriptions");
let s = await mySub("pro-token");
ok(s.status === 200 && s.body.plan === "free" && s.body.history.length === 0, "before grant: free, users.plan='pro' alone does not count", s.body);
t = await tool("grant_pro", { email: "pro@example.com", months: 1, note: "paid 1 month (WhatsApp)" });
ok(t.data.ok && t.data.signed_up && t.data.granted.user_id === "u-pro" && t.data.granted.email === "pro@example.com", "grant_pro to an existing user (email matched case-insensitively)", t.data);
const firstEnd = t.data.granted.ends_at;
t = await tool("grant_pro", { email: " PRO@example.com ", months: 2 });
ok(t.data.ok && t.data.granted.starts_at === firstEnd && t.data.pro_until === t.data.granted.ends_at, "extension stacks: starts at the current ends_at", t.data);
const mDiff = (a, b) => (new Date(b).getUTCFullYear() - new Date(a).getUTCFullYear()) * 12 + new Date(b).getUTCMonth() - new Date(a).getUTCMonth();
ok(mDiff(t0, t.data.pro_until) === 3, "1 + 2 months = Pro for 3 months");
t = await tool("grant_pro", { email: "not-an-email", months: 13 });
ok(t.res.isError && t.data.errors.length === 2, "bad email and months 13 rejected", t.data);
s = await mySub("pro-token");
ok(s.body.plan === "pro" && s.body.ends_at === s.body.history[0].ends_at && s.body.history.length === 2, "/api/me/subscription: pro, ends_at, history", s.body);
ok(s.body.history.some(h => h.status === "active") && s.body.history.some(h => h.status === "upcoming") && s.body.history.every(h => !("note" in h)), "history statuses active/upcoming, owner note hidden");
ok((await mySub()).status === 401, "/api/me/subscription needs sign-in");

c = await content("item/hp-p01", { token: "pro-token" });
ok(c.status === 200 && c.body.data && c.body.data.words.length === lesson.words.length && /no-store/.test(c.cache), "pro item, pro user -> 200 full data, not cached");
c = await content("item/g-p-phrasal-2");
ok(c.status === 200 && c.body.data.items.length === unit.items.length, "free item, anonymous -> 200");
c = await content("me", { token: "pro-token" });
ok(c.status === 200 && c.body.plan === "pro" && c.body.ends_at, "me -> plan + ends_at");

t = await tool("grant_pro", { email: "later@example.com", months: 1 });
ok(t.data.ok && !t.data.signed_up && t.data.granted.user_id === null, "grant_pro to an email that has not signed up yet");
c = await content("item/hp-p01", { token: "unverified-token" });
ok(c.status === 402, "unverified token with that email is NOT Pro");
c = await content("item/hp-p01", { token: "later-token" });
ok(c.status === 200, "first sign-in with that verified email -> Pro");
ok(env.DB._db.prepare("SELECT user_id FROM subscriptions WHERE email = 'later@example.com'").get().user_id === "u-later", "subscription linked to the uid on first sign-in");
t = await tool("list_subscriptions", { email: "PRO@example.com" });
ok(t.data.count === 2 && t.data.items.filter(x => x.active).length === 1, "list_subscriptions by email (1 active + 1 upcoming)", t.data);
t = await tool("list_subscriptions", { active: true });
ok(t.data.count === 2 && t.data.items.every(x => x.active), "list_subscriptions active=true");
t = await tool("revoke_pro", { email: "pro@example.com", note: "refund" });
ok(t.data.ok && t.data.revoked_periods === 2, "revoke_pro ends current + upcoming periods", t.data);
c = await content("item/hp-p01", { token: "pro-token" });
ok(c.status === 402, "after revoke: pro item -> 402");
s = await mySub("pro-token");
ok(s.body.plan === "free" && s.body.history.length === 2 && s.body.history.every(h => h.status === "revoked"), "history kept as revoked", s.body);
ok(env.DB._db.prepare("SELECT plan FROM users WHERE id = 'u-pro'").get().plan === "free", "users.plan mirror synced on revoke");
c = await content("me");
ok(c.status === 401, "me anonymous -> 401");

t = await tool("set_tier", { id: "hp-p01", tier: "free" });
ok(t.data.ok, "set_tier free");
c = await content("item/hp-p01");
ok(c.status === 200, "now free -> anonymous 200");
t = await tool("set_tier", { id: "nope-x", tier: "free" });
ok(t.res.isError, "set_tier unknown id -> error");

console.log("router wiring");
const sr = await api({ request: new Request(`${HOST}/api/me/subscription`), env, params: { path: ["me", "subscription"] } });
ok(sr.status === 401, "/api/me/subscription routed (401 without token)");
const ar = await api({ request: new Request(`${HOST}/api/content/catalog`), env, params: { path: ["content", "catalog"] } });
ok(ar.status === 200 && (await ar.json()).items.length === 2, "/api/content/catalog through the main router");
const hr = await api({ request: new Request(`${HOST}/api/health`), env, params: { path: ["health"] } });
ok(hr.status === 200, "/api/health still works");

console.log("delete");
t = await tool("delete_content", { id: "hp-p01" });
ok(t.data.ok, "delete_content");
c = await content("item/hp-p01", { adminKey: KEY });
ok(c.status === 404, "deleted item gone");

console.log(`\n${n - failed}/${n} passed`);
process.exit(failed ? 1 : 0);
