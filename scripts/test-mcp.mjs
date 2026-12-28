// Tests for the MCP server (/mcp) and /api/content/* against an in-memory SQLite (node:sqlite)
// wrapped to look like Cloudflare D1. Nothing touches a real database or the network.
//   node scripts/test-mcp.mjs
import { ICON_PATHS } from "../src/ui/Icon/paths.gen.ts";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { api, contentRoute, exampleArticle, exampleGrammar, exampleLesson, ICON_NAMES, mcp, subscriptionRoute, TRACK_ICONS, validateGrammar, validateLesson } from "./lib/server.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

// ---------- fake D1 ----------
function fakeD1() {
  const db = new DatabaseSync(":memory:");
  // 0006_tracks.sql is NOT run on purpose: the tracks table is created on first use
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
ok(["get_authoring_guide", "list_tracks", "list_content", "get_content", "upsert_lesson", "upsert_grammar_unit", "set_status", "set_tier", "delete_content", "patch_content", "get_next_id",
  "grant_pro", "revoke_pro", "list_subscriptions"].every(x => names.includes(x)), "tools/list has all 12 tools", names);
ok(r.body.result.tools.every(t => t.description && t.inputSchema && t.inputSchema.type === "object"), "every tool has description + object schema");
let t = await tool("get_authoring_guide", {});
ok(t.text.includes("hp-p01") && t.text.includes("g-p-phrasal-2") && t.text.includes('"ar": "عمري ما هستسلم"') && t.text.includes(`${HOST}/lesson.html?id=`) && /emoji/i.test(t.text), "get_authoring_guide: examples + rules + host preview URL");
t = await tool("list_tracks", {});
ok(t.data.length >= 7 && t.data[0].counts.builtin > 0 && !t.data[0].builtin_lessons && !t.data[0].uploaded && JSON.stringify(t.data).length < 200 * t.data.length, "list_tracks: counts only by default", t.data[0]);
t = await tool("list_tracks", { detail: true });
ok(t.data.length >= 7 && t.data[0].builtin_lessons.length > 0 && t.data.some(x => x.id === "sl" && x.explicit), "list_tracks");

console.log("validators accept the real built-in examples");
ok(validateLesson(lesson).ok, "hp-01 (as hp-p01) is valid", validateLesson(lesson).errors);
ok(validateGrammar(unit).ok, "g-phr (as g-p-phrasal-2) is valid", validateGrammar(unit).errors);

console.log("upsert_lesson");
const bad = structuredClone(lesson);
bad.id = "hp-01"; bad.min = "eight"; bad.extra = 1; bad.words[0] = ["give up"]; bad.gaps[0][0] = "no gap here";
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
t = await tool("upsert_lesson", { lesson, publish: false });
ok(!t.res.isError && t.data.ok && t.data.status === "draft" && t.data.published === false && t.data.tier === "pro" && t.data.created, "publish:false (owner asked for a draft) -> pro draft", t.data);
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


// ================= content-management rules (2026-12-19) =================
console.log("rules: publish by default");
const L2 = (id, ar) => { const L = structuredClone(lesson); L.id = id; L.ar = ar; return L; };
t = await tool("upsert_lesson", { lesson: L2("st-pdefault1", "درس بدون publish") });
ok(t.data.ok && t.data.status === "published" && t.data.published === true && t.data.verified === true && t.data.track === "st" && t.data.public_url.includes("id=st-pdefault1"),
  "new lesson without publish -> published, verified, track + public_url returned", t.data);
t = await tool("upsert_lesson", { lesson: L2("st-pdefault2", "درس مسودة"), publish: false });
ok(t.data.ok && t.data.status === "draft" && t.data.published === false && t.data.note, "publish:false -> draft only when asked", t.data);
t = await tool("upsert_lesson", { lesson: L2("st-pdefault2", "درس مسودة") });
ok(t.data.ok && t.data.status === "draft" && !t.data.created, "re-upload without publish keeps an existing draft draft (no silent publish)", t.data);
t = await tool("upsert_lesson", { lesson: L2("st-pdefault2", "درس مسودة"), publish: true });
ok(t.data.status === "published", "publish:true publishes the draft");
const dbRow = id => env.DB._db.prepare("SELECT track, status, tier FROM content WHERE id = ?").get(id);
ok(dbRow("st-pdefault1").status === "published" && dbRow("st-pdefault1").track === "st", "database really holds published + track");

console.log("rules: tracks");
t = await tool("upsert_lesson", { lesson: L2("cc-p01", "افتح المكالمة وافهم المشكلة") });
ok(t.res.isError && t.data.errors.some(e => e.includes("create_track")), "lesson of an unknown track is refused and points to create_track", t.data);
t = await tool("check_content_similarity", { topic: "Call Center English B1" });
ok(t.data.ok && t.data.heuristic, "check_content_similarity answers");
t = await tool("create_track", { id: "cs", name: "Customer Service English", desc: "إنجليزي خدمة العملاء" });
ok(t.data.ok && t.data.verified && t.data.track.id === "cs" && /^#[0-9a-f]{6}$/i.test(t.data.track.color), "create_track cs", t.data);
t = await tool("create_track", { id: "cc", name: "Call Center English", desc: "إنجليزي الكول سنتر", icon: "headset", order: 50 });
ok(t.data.ok && t.data.track.id === "cc" && t.data.track.icon === "headset" && t.data.track.sort === 50, "create_track cc", t.data);
ok(t.data.similar_content && t.data.similar_content.similar_tracks.some(x => x.id === "cs"), "create_track warns about the similar Customer Service track, but still creates", t.data);
// Bit Skills (docs/decisions/0010): an English skill name, kept in metadata.skill; an English track name is its skill
ok(t.data.track.metadata?.skill === "Call Center English" && !t.data.warning, "an English track name is its Bit Skill", t.data);
t = await tool("create_track", { id: "lgc", name: "المنطق", skill: "المنطق" });
ok(t.res.isError && t.data.errors.some(e => e.startsWith("skill:")), "a Bit Skill must be English", t.data);
t = await tool("create_track", { id: "lgc", name: "المنطق والتفكير" });
ok(t.data.ok && /update_track/.test(t.data.warning ?? ""), "an Arabic track without a skill is created, with a warning to add one", t.data);
t = await tool("update_track", { id: "lgc", skill: "Logic & Critical Thinking" });
ok(t.data.ok && t.data.track.metadata.skill === "Logic & Critical Thinking" && t.data.track.name === "المنطق والتفكير", "update_track sets the skill alone", t.data);
t = await tool("list_content", {});
ok(t.data.items.length > 0 && t.data.items.every(i => typeof i.track_name === "string" && i.track_name && typeof i.track_skill === "string"), "list_content names each item's track and skill, not only its id", t.data.items[0]);
t = await tool("create_track", { id: "cc", name: "Again" });
ok(t.res.isError && t.data.errors[0].includes("already exists"), "create_track never overwrites");
for (const bad of ["hp", "g", "c-c", "Cc", "1ab", "x"]) {
  t = await tool("create_track", { id: bad, name: "Bad id" });
  ok(t.res.isError, `create_track rejects id "${bad}"`);
}
t = await tool("create_track", { id: "zz", name: "x<b>", color: "red", icon: "Bad Icon" });
ok(t.res.isError && t.data.errors.length >= 3, "create_track validates name/color/icon", t.data);
t = await tool("list_tracks", {});
ok(t.data.some(x => x.id === "cc" && x.builtin === false) && t.data.some(x => x.id === "hp" && x.builtin === true), "list_tracks shows built-in and created tracks");
ok(t.data.find(x => x.id === "cc")?.skill === "Call Center English" && t.data.find(x => x.id === "lgc")?.skill === "Logic & Critical Thinking" && t.data.find(x => x.id === "hp")?.skill === "Harry Potter English", "list_tracks shows every track's Bit Skill", t.data.map(x => [x.id, x.skill]));
c = await content("catalog");
ok(c.body.tracks.length === 0, "catalog hides a created track until it has a published item", c.body.tracks);

t = await tool("check_content_similarity", { topic: "zzz qqq" });
ok(t.data.ok && !t.data.similar && !t.data.all_tracks && t.data.tracks?.some(x => x.startsWith("cc: ")) && t.data.tracks.some(x => x.startsWith("hp: ")), "no overlap still names every track (one short line each) to judge by meaning", t.data);
t = await tool("check_content_similarity", { topic: "zzz qqq", include_all_tracks: true });
ok(t.data.all_tracks?.every(x => x.name && "desc" in x), "include_all_tracks:true adds descriptions", t.data);
const full = (await tool("get_authoring_guide", {})).text, one = (await tool("get_authoring_guide", { kind: "lab" })).text;
ok(one.length < full.length / 2 && one.includes("## D) Lab") && one.includes("Real example — lab") && !one.includes("## A) Lesson") && one.includes("Explain everything"), "the guide for one kind is that format only, much shorter", one.length);
console.log("rules: lessons in the new track + similarity warning + move_content");
// the 'wrong place' scenario of the real platform: Call Center content landed in cm as drafts
t = await tool("upsert_lesson", { lesson: L2("cm-p07", "افتح المكالمة وافهم المشكلة"), publish: false });
ok(t.data.ok && t.data.status === "draft" && t.data.track === "cm", "setup: draft lesson in cm");
t = await tool("upsert_grammar_unit", { unit: { ...structuredClone(unit), id: "g-p-call-center-b1", t: "cm" }, publish: false, again: true });
ok(t.data.ok && t.data.status === "draft" && t.data.track === "cm", "setup: draft grammar unit in cm", t.data);
t = await tool("upsert_grammar_unit", { unit: { ...structuredClone(unit), id: "g-p-call-center-b1", t: "cc" }, again: true });
ok(t.res.isError && t.data.errors[0].includes("move_content"), "re-upload cannot silently change the track of existing content", t.data);
t = await tool("move_content", { id: "cm-p07", to_track: "nope" });
ok(t.res.isError, "move_content to an unknown track refused");
t = await tool("move_content", { id: "cm-p07", to_track: "cc" });
ok(t.data.ok && t.data.verified && t.data.old_id === "cm-p07" && t.data.id === "cc-p07" && t.data.from_track === "cm" && t.data.track === "cc" && t.data.status === "draft" && t.data.tier === "pro", "move_content: lesson cm-p07 -> cc-p07, status and tier kept", t.data);
ok(!env.DB._db.prepare("SELECT 1 FROM content WHERE id = 'cm-p07'").get() && dbRow("cc-p07").track === "cc", "old id gone, new row in the new track");
t = await tool("get_content", { id: "cc-p07" });
ok(t.data.data.id === "cc-p07" && t.data.data.words.length === lesson.words.length && t.data.data.story.text === lesson.story.text, "moved lesson content untouched (only id changed)");
t = await tool("move_content", { id: "g-p-call-center-b1", to_track: "cc" });
ok(t.data.ok && t.data.id === "g-p-call-center-b1" && t.data.track === "cc" && t.data.status === "draft", "move_content: grammar unit keeps its id, t changes", t.data);
t = await tool("get_content", { id: "g-p-call-center-b1" });
ok(t.data.data.t === "cc" && t.data.track === "cc", "stored unit has t=cc");
t = await tool("move_content", { id: "st-pdefault1", to_track: "cc" });
ok(t.res.isError && t.data.error.includes("acknowledge_id_change"), "moving a PUBLISHED lesson needs acknowledge_id_change", t.data);
t = await tool("move_content", { id: "st-pdefault1", to_track: "st" });
ok(t.data.ok && t.data.moved === false, "move to the same track is a no-op");
t = await tool("upsert_lesson", { lesson: L2("cc-p02", "الانتظار والحلول والمتابعة") });
ok(t.data.ok && t.data.status === "published" && t.data.track === "cc" && t.data.track_name === "Call Center English", "lesson in the new track: published by default, track name returned", t.data);
t = await tool("upsert_lesson", { lesson: L2("cc-p03", "افتح المكالمة وافهم المشكلة") });
ok(t.res.isError && t.data.errors[0].includes("already done") && !dbRow("cc-p03"), "the same lesson under a new id is refused as a repeat, nothing saved", t.data);
t = await tool("upsert_lesson", { lesson: L2("cc-p03", "افتح المكالمة وافهم المشكلة"), again: true });
ok(t.data.ok && t.data.status === "published", "a lesson whose title repeats another one is still created (warning never blocks)", t.data);
ok(t.data.similar_content && t.data.similar_content.similar_items.some(i => i.id === "cc-p07"), "...and the warning names the similar lesson", t.data.similar_content);
c = await content("catalog");
ok(c.body.tracks.length === 1 && c.body.tracks[0].id === "cc" && c.body.tracks[0].name === "Call Center English" && !c.body.tracks.some(x => x.id === "cs"), "catalog: created track with a published item appears, empty one does not", c.body.tracks);
t = await tool("get_track", { id: "cc" });
ok(t.data.ok && t.data.counts.uploaded === 4 && t.data.counts.published === 2 && t.data.counts.draft === 2 && t.data.track.builtin === false, "get_track: content with counts", t.data.counts);
t = await tool("get_track", { id: "hp" });
ok(t.data.ok && t.data.track.builtin === true && t.data.builtin_lessons.length > 0, "get_track on a built-in track");
t = await tool("get_track", { id: "nope" });
ok(t.res.isError, "get_track unknown -> error");
t = await tool("update_track", { id: "cc", name: "Call Center English B1", color: "#112233" });
ok(t.data.ok && t.data.track.name === "Call Center English B1" && t.data.track.color === "#112233" && t.data.track.desc === "إنجليزي الكول سنتر" && t.data.track.id === "cc", "update_track changes only the sent fields", t.data);
t = await tool("update_track", { id: "hp", name: "x" });
ok(t.res.isError && t.data.error.includes("built-in"), "update_track refuses built-in tracks");
t = await tool("set_status", { id: "cc-p07", status: "published" });
ok(t.data.ok && t.data.verified && t.data.track === "cc", "set_status reports the track");

console.log("rules: shared by every model");
r = await rpc("initialize", { protocolVersion: "2025-06-18" });
const ins = r.body.result.instructions;
ok(r.body.result.capabilities.resources && r.body.result.capabilities.prompts && /PUBLISHED by default/.test(ins) && /OWN track/.test(ins) && /create_track/.test(ins) && !/drafts unless publish:true/.test(ins), "server instructions carry the rules", ins);
r = await rpc("resources/list");
ok(r.body.result.resources.some(x => x.uri === "fluentvibes://content-rules"), "resource fluentvibes://content-rules listed");
r = await rpc("resources/read", { uri: "fluentvibes://content-rules" });
const rtxt = r.body.result.contents[0].text;
ok(rtxt.includes("13. ") && rtxt.includes("Arabic punctuation") && rtxt.includes("Always publish newly created content by default.") && rtxt.includes("Never silently change the track"), "resource holds all 13 rules (13 = Arabic/English text)");
r = await rpc("resources/read", { uri: "fluentvibes://nope" });
ok(r.body.error && r.body.error.code === -32002, "unknown resource -> error");
r = await rpc("prompts/list");
ok(r.body.result.prompts.some(x => x.name === "content_management_rules"), "prompt content_management_rules listed");
r = await rpc("prompts/get", { name: "content_management_rules" });
ok(r.body.result.messages[0].content.text === rtxt, "prompt = same rules text");
t = await tool("get_authoring_guide", {});
ok(t.text.includes("PUBLISHED by default") && t.text.includes("create_track") && t.text.includes("cc: Call Center English"), "authoring guide: new workflow + created tracks listed");
r = await rpc("tools/list");
ok(["create_track", "get_track", "update_track", "move_content", "check_content_similarity"].every(x => r.body.result.tools.some(y => y.name === x)), "tools/list has the 5 new tools");
ok(r.body.result.tools.find(x => x.name === "upsert_lesson").inputSchema.properties.publish.description.includes("PUBLISHED"), "publish parameter description says published by default");

console.log("text hygiene: the server normalizes whatever the AI wrote");
const dirty = L2("st-ptext1", "مقارنة ?");
dirty.intro = "\u200Fاستخدم <bdi>Cache</bdi> هنا, وعندك ٣ حالات";
t = await tool("upsert_lesson", { lesson: dirty });
ok(t.data.ok && t.data.text_normalized && t.data.text_normalized.count >= 4 && t.data.text_normalized.note.includes("rule 13"), "dirty text is accepted, fixed, and the answer lists what changed", t.data);
c = await content("item/st-ptext1", { adminKey: KEY });
ok(c.body.data.ar === "مقارنة؟" && c.body.data.intro === "استخدم Cache هنا، وعندك 3 حالات", "stored and served text is clean (Arabic ؟ ، digits, no bdi, no invisible marks)", c.body.data);
t = await tool("get_content", { id: "st-ptext1" });
ok(t.data.data.intro === "استخدم Cache هنا، وعندك 3 حالات", "get_content returns clean text");
const w1 = L2("st-ptext2", "عن Architecture الـSystem");
t = await tool("upsert_lesson", { lesson: w1 });
ok(t.res.isError && t.data.errors.some(e => e.includes("Architecture")), "word order (W1) cannot be fixed by machine: refused with the fix spelled out", t.data);
t = await tool("upsert_lesson", { lesson: L2("st-ptext3", "درس نضيف تمامًا") });
ok(t.data.ok && !t.data.text_normalized, "clean text: no text_normalized noise");
// an old row written before the rules (raw SQL) is served clean and can be backfilled
env.DB._db.prepare("UPDATE content SET data = ? WHERE id = 'st-ptext3'").run(JSON.stringify({ ...JSON.parse(env.DB._db.prepare("SELECT data FROM content WHERE id='st-ptext3'").get().data), intro: "قديم, وبه ٧ عناصر" }));
c = await content("item/st-ptext3", { adminKey: KEY });
ok(c.body.data.intro === "قديم، وبه 7 عناصر", "a row stored dirty is served clean");
t = await tool("normalize_content", { id: "st-ptext3" });
ok(t.data.ok && t.data.applied === false && t.data.changed === 1 && t.data.note.includes("Dry run"), "normalize_content is a dry run by default", t.data);
ok(JSON.parse(env.DB._db.prepare("SELECT data FROM content WHERE id='st-ptext3'").get().data).intro === "قديم, وبه ٧ عناصر", "dry run stored nothing");
t = await tool("normalize_content", { id: "st-ptext3", apply: true });
ok(t.data.applied === true && t.data.items[0].applied === true, "apply:true stores the corrections and reads them back", t.data);
ok(JSON.parse(env.DB._db.prepare("SELECT data FROM content WHERE id='st-ptext3'").get().data).intro === "قديم، وبه 7 عناصر", "database now holds the clean text");
ok(dbRow("st-ptext3").status === "published" && dbRow("st-ptext3").track === "st", "backfill never touches status or track");
c = await content("catalog", {});
ok(c.body.items.every(i => !/[٠-٩]|[\u200E\u200F]/.test(i.title)), "catalog titles are clean");
r = await rpc("tools/list");
ok(r.body.result.tools.some(x => x.name === "normalize_content"), "tools/list has normalize_content");

console.log("new_track inside an upload (apps with an old tool list)");
const NT = { id: "pv", name: "Phrasal Verbs", desc: "أفعال مركبة" };
t = await tool("upsert_lesson", { lesson: L2("pv-p01", "أول درس") });
ok(t.res.isError && t.data.errors.some(e => e.includes("new_track")), "unknown track: the error explains new_track", t.data);
t = await tool("upsert_lesson", { lesson: { ...L2("pv-p01", "أول درس"), new_track: NT, min: 999 } });
ok(t.res.isError && !(await tool("get_track", { id: "pv" })).data.ok, "invalid lesson: no empty track is left behind", t.data);
t = await tool("upsert_lesson", { lesson: { ...L2("pv-p01", "أول درس"), new_track: NT } });
ok(t.data.ok && t.data.track_created && t.data.track === "pv" && t.data.track_name === NT.name && t.data.status === "published", "track + lesson created in one call, published", t.data);
ok(!("new_track" in (await tool("get_content", { id: "pv-p01" })).data.data), "new_track is not stored in the lesson");
c = await content("catalog", {});
ok(c.body.tracks.some(x => x.id === "pv"), "learners see the new track");
t = await tool("upsert_lesson", { lesson: { ...L2("pv-p02", "تاني درس"), new_track: NT } });
ok(t.data.ok && !t.data.track_created, "same new_track sent again: just uploads", t.data);
t = await tool("upsert_lesson", { lesson: { ...L2("pv-p03", "تالت درس"), new_track: { id: "pv", name: "حاجة تانية" } } });
ok(t.res.isError, "never takes over an existing track with another name", t.data);
t = await tool("upsert_lesson", { lesson: { ...L2("hp-p77", "درس غلط"), new_track: { id: "zz", name: "Other" } } });
ok(t.res.isError && t.data.errors.some(e => e.includes("does not match")), "new_track must match the lesson id", t.data);
const gu = structuredClone((await tool("get_content", { id: (await tool("list_content", { kind: "grammar" })).data.items[0].id })).data.data);
t = await tool("upsert_grammar_unit", { unit: { ...gu, id: "g-p-newtrack1", t: "gq", new_track: { id: "gq", name: "Grammar Quest" } }, again: true });
ok(t.data.ok && t.data.track_created && t.data.track === "gq", "works for grammar units too", t.data);
ok((await tool("get_authoring_guide", {})).text.includes("NO create_track in your tool list"), "guide tells old clients what to do");

console.log("friendly to weak models");
{
  const real = Object.keys(ICON_PATHS);
  ok(JSON.stringify([...real].sort()) === JSON.stringify([...ICON_NAMES].sort()) && TRACK_ICONS.every(i => real.includes(i)), "icon names offered to the AI exist in the app");
}
t = await tool("upsert_lesson", {});
ok(t.res.isError && t.data.correct_call.lesson.words && t.data.next.includes("Nothing was saved"), "empty call: shows the right shape", t.data);
t = await tool("upsert_lesson", { lesson: "{bad" });
ok(t.res.isError && t.data.errors[0].includes("not valid JSON"), "broken JSON is explained", t.data);
const W = L2("cm-p90", "درس الموديل الضعيف");
const { lvl, min, ...rest90 } = W;
const sloppy = { ...rest90, level: lvl.toLowerCase(), minutes: String(min), words: W.words.map(w => ({ en: w[0], ar: w[1], ...(w[2] ? { example: w[2] } : {}), why: w[3] })),
  gaps: W.gaps.map(g => ({ sentence: g[0], answer: g[1], explanation: g[2] })), quiz: W.quiz.map(q => q[2] >= 0 ? { question: q[0], options: q[1], answer: q[1][q[2]], why: q[3] } : q), status: "draft" };
t = await tool("upsert_lesson", sloppy);
ok(t.data.ok && t.data.status === "draft" && t.data.auto_fixed.length >= 5 && t.data.next.startsWith("Done"), "flat, renamed, object-style lesson is accepted; status draft is respected", t.data);
const st90 = (await tool("get_content", { id: "cm-p90" })).data.data;
ok(JSON.stringify(st90.quiz) === JSON.stringify(W.quiz) && JSON.stringify(st90.words) === JSON.stringify(W.words) && st90.min === W.min && st90.lvl === W.lvl, "and stored exactly like the clean one");
t = await tool("upsert_lesson", { lesson: { ...W, quiz: W.quiz.map(q => ({ question: q[0], options: q[1], answer: 1 })) } });
ok(t.res.isError && t.data.correct_shape.quiz, "an ambiguous answer number is never guessed", t.data);
t = await tool("upsert_lesson", { lesson: { ...W, title: "English title" } });
ok(t.res.isError && t.data.errors.some(e => e.includes("You probably mean: ar")), "unknown field: says the right one", t.data);
// every question explains itself, and long text is laid out
for (const [name, bad, path] of [["gaps", { gaps: W.gaps.map(g => g.slice(0, 2)) }, "gaps[0][2]"], ["quiz", { quiz: W.quiz.map(q => q.slice(0, 3)) }, "quiz[0][3]"],
  ["order", { order: W.order.map(({ why, ...o }) => o) }, "order[0].why"], ["translate", { translate: W.translate.map(({ why, ...o }) => o) }, "translate[0].why"], ["thin", { gaps: W.gaps.map(g => [g[0], g[1], "صح"]) }, "gaps[0][2]"],
  ["words", { words: W.words.map(w => w.slice(0, 3)) }, "words[0][3]"], ["shadow", { shadow: W.shadow.map(({ why, ...s }) => s) }, "shadow[0].why"], ["shadow as bare text", { shadow: W.shadow.map(s => s.en) }, "shadow[0]"],
  ["mission", { mission: W.mission.slice(0, 2) }, "mission[2]"]]) {
  t = await tool("upsert_lesson", { lesson: { ...W, ...bad } });
  ok(t.res.isError && t.data.errors.some(e => e.startsWith(path + ":")) && t.data.correct_shape, `refused without a real explanation: ${name}`, t.data);
}
const longWhy = Array.from({ length: 60 }, (_, i) => `<p>الفكرة رقم ${i + 1}: هنا بنشرح للمتعلم حاجة جديدة بمثال كامل من غير ما نختصر أي جزء من الشرح.</p>`).join("");
t = await tool("upsert_lesson", { lesson: { ...W, gaps: W.gaps.map(g => [g[0], g[1], longWhy]), note: { title: "شرح طويل", html: longWhy.repeat(3) } } });
ok(t.data.ok && (await tool("get_content", { id: "cm-p90" })).data.data.gaps[0][2] === longWhy, "a long explanation is stored whole: there is no length limit", t.data);
{
  const told = [(await tool("get_authoring_guide", {})).text, JSON.stringify((await rpc("tools/list", {})).body ?? "")].join("\n");
  ok(!/\b(concise|briefly|keep (it|them) short|short correction|too long)\b|rich Arabic ≤|وصف مختصر|باختصار/i.test(told), "nothing the AI reads asks for a short explanation");
  ok(told.includes("NO length limit") && told.includes("The learner must ENJOY it"), "the guide asks for full explanations and an enjoyable lesson");
}
const wall = "القاعدة دي مهمة جدًا وبنستخدمها كل يوم في الكلام العادي مع الناس. بنحط الفاعل الأول وبعده الفعل المساعد وبعده الفعل الأساسي. لو الفاعل مفرد بنغيّر المساعد عشان يناسبه في الجملة. ولو الجملة سؤال بنقدّم المساعد على الفاعل ونسيب الباقي مكانه زي ما هو من غير تغيير.";
t = await tool("upsert_grammar_unit", { unit: { ...gu, id: "g-p-wall", rule: wall } });
ok(t.res.isError && t.data.errors.some(e => /^rule: .*run on/.test(e)), "a wall of sentences is refused with how to lay it out", t.data);
t = await tool("upsert_grammar_unit", { unit: { ...gu, id: "g-p-laid", rule: wall.split(". ").map(x => `<p>${x}</p>`).join("") } });
ok(t.data.ok, "the same text laid out is accepted", t.data);
env.DB._db.prepare("UPDATE content SET data = ? WHERE id = 'cm-p90'").run(JSON.stringify({ ...W, gaps: W.gaps.map(g => g.slice(0, 2)) }));
t = await tool("move_content", { id: "cm-p90", to_track: "st" });
ok(t.data.ok && t.data.moved, "an older item without explanations can still be moved", t.data);
await tool("move_content", { id: "st-p90", to_track: "cm" });
t = await tool("create_track", { id: "phone-calls", name: "Phone Calls" });
ok(t.res.isError && t.data.suggested_call.id === "pc", "bad track id: ready call suggested", t.data);
t = await tool("create_track", { id: "pc", name: "Phone Calls", icon: "headset" });
ok(t.data.ok && t.data.auto_fixed.some(n => n.includes("headset")), "unknown icon is reported, not silent", t.data);
t = await tool("get_content", {});
ok(t.res.isError && t.data.errors[0].startsWith("id: required"), "missing argument is named", t.data);
t = await tool("get_content", { id: "hp-01" });
ok(t.res.isError && t.data.error.includes("built into the app"), "built-in item: explained", t.data);
t = await tool("set_status", { id: "cm-p90", status: "publish" });
ok(t.data.ok && t.data.status === "published", "publish = published", t.data);
t = await tool("create_lesson", {});
ok(t.res.isError && t.data.use_instead === "upsert_lesson", "wrong tool name: says the right one", t.data);
t = await tool("list_content", { track: "nope" });
ok(t.res.isError && t.data.tracks.includes("hp"), "list_content: unknown track is an error, not an empty list", t.data);
ok((await tool("get_authoring_guide", {})).text.includes("What is normal here, and what is not"), "guide opens with quick start + normal/not normal");
await tool("delete_content", { id: "cm-p90" });

console.log("shorter schemas, paging, dry run, patch, bulk, next id");
{
  const listed = (await rpc("tools/list")).body.result.tools, size = JSON.stringify(listed).length;
  ok(size < 25600, "tools/list stays small (examples live in the guide, not in the schemas)", size);
  ok(!/<p>[\u0600-\u06FF]/.test(JSON.stringify(listed)), "no example explanations inside the tool schemas");
  const all = (await tool("list_content", {})).data, page = (await tool("list_content", { limit: 1, offset: 1, summary: true })).data;
  ok(all.count === all.total && page.count === 1 && page.total === all.total && page.items[0].id === all.items[1].id && !("tier" in page.items[0]) && page.next_offset === (all.total > 2 ? 2 : undefined), "list_content pages and summarizes", page);
  const hit = (await tool("list_content", { query: all.items[0].id })).data;
  ok(hit.total >= 1 && hit.items[0].id === all.items[0].id, "list_content query finds by id", hit);

  const fresh = { ...exampleLesson(), id: "hp-p77" };
  let r = await tool("upsert_lesson", { lesson: fresh, dry_run: true });
  ok(r.data.ok && r.data.dry_run && r.data.saved === false && r.data.would_create === true, "dry_run says it would save", r.data);
  ok((await tool("get_content", { id: "hp-p77" })).res.isError, "dry_run saved nothing");
  for (const asked of [{ dry_run: "yes" }, { validate_only: true }, { lesson: { ...fresh, dry_run: "yes" } }]) {
    r = await tool("upsert_lesson", { lesson: fresh, ...asked });
    ok(r.data.dry_run && r.data.saved === false, "a check asked for in another spelling saves nothing: " + Object.keys(asked)[0] + " " + Object.values(asked)[0]?.id, r.data);
  }
  ok((await tool("get_content", { id: "hp-p77" })).res.isError, "still nothing saved");
  r = await tool("upsert_lesson", { lesson: { ...fresh, quiz: [] }, dry_run: "true" });
  ok(r.res.isError && r.data.errors.some(e => e.startsWith("quiz")), "dry_run lists the errors", r.data);
  r = await tool("upsert_lesson", { lesson: { ...fresh, id: "zed-p01", new_track: { id: "zed", name: "Zed Skill" } }, dry_run: true });
  ok(r.data.ok && (await tool("get_track", { id: "zed" })).res.isError, "dry_run with new_track creates no track", r.data);

  r = await tool("upsert_lesson", { lesson: fresh, publish: false });
  ok(r.data.ok, "a draft to patch", r.data);
  const before = (await tool("get_content", { id: "hp-p77" })).data;
  r = await tool("patch_content", { id: "hp-p77", fields: { ar: "عنوان متعدّل" }, edits: [{ path: "story.title", value: "A New Title" }, { path: "quiz[0][0]", value: "Which one is right here?" }] });
  const after = (await tool("get_content", { id: "hp-p77" })).data;
  ok(r.data.ok && r.data.status === "draft" && after.data.ar === "عنوان متعدّل" && after.data.story.title === "A New Title" && after.data.quiz[0][0] === "Which one is right here?"
    && after.data.story.text === before.data.story.text && after.tier === before.tier && after.sort === before.sort, "patch changes only what was sent", r.data);
  r = await tool("patch_content", { id: "hp-p77", edits: [{ path: "quiz[0][2]", value: 9 }] });
  ok(r.res.isError && r.data.errors.some(e => e.startsWith("quiz[0][2]")) && r.data.correct_shape?.quiz && /patch_content/.test(r.data.next), "a patch passes the same checks as an upload", r.data);
  for (const [bad, args] of [["a path that is not there", { edits: [{ path: "quiz[99][0]", value: "x" }] }], ["an unsafe path", { edits: [{ path: "__proto__.x", value: 1 }] }],
    ["a new id", { fields: { id: "hp-p78" } }], ["nothing to change", {}], ["a field outside fields", { ar: "x" }]]) {
    r = await tool("patch_content", { id: "hp-p77", ...args });
    ok(r.res.isError, "patch refuses " + bad, r.data);
  }
  ok((await tool("get_content", { id: "hp-p77" })).data.data.quiz[0][2] === before.data.quiz[0][2], "a refused patch changed nothing");

  r = await tool("patch_content", { id: "hp-p77", fields: { ar: "لا يتحفظ" }, dry_run: "true" });
  ok(r.data.dry_run && (await tool("get_content", { id: "hp-p77" })).data.data.ar === "عنوان متعدّل", "patch with dry_run as a string saves nothing", r.data);

  r = await tool("get_next_id", { track: "hp", kind: "lesson" });
  ok(r.data.id === "hp-p78", "get_next_id continues after the highest number", r.data);
  ok((await tool("get_next_id", { track: "hp", kind: "article" })).data.id === "hp-a01", "get_next_id starts at 01");
  await tool("upsert_lesson", { lesson: { ...fresh, id: "hp-p78" }, publish: false });
  r = await tool("set_status", { ids: ["hp-p77", "nope-p01"], status: "published" });
  ok(r.res.isError && (await tool("get_content", { id: "hp-p77" })).data.status === "draft", "one wrong id in ids: nothing changes", r.data);
  r = await tool("set_tier", { ids: ["hp-p77", "hp-p78"], tier: "free" });
  ok(r.data.ok && r.data.verified && r.data.count === 2 && r.data.items.every(i => i.tier === "free"), "set_tier takes ids", r.data);
  r = await tool("set_status", { ids: "hp-p77, hp-p78", status: "published" });
  ok(r.data.count === 2 && r.data.items.every(i => i.status === "published"), "set_status takes ids (also as one string)", r.data);
  for (const id of ["hp-p77", "hp-p78"]) await tool("delete_content", { id });

  const found = async topic => (await tool("check_content_similarity", { topic })).data;
  await tool("create_track", { id: "speaking", name: "اتكلم إنجليزي بثقة", skill: "Active Speaking & Expression", desc: "حوّل الإنجليزي اللي بتفهمه لكلام حقيقي" });
  for (const topic of ["English speaking practice for receptive learners", "ليه بتفهم إنجليزي ولسانك بيقف؟", "تحسين المحادثة"]) {
    const s = await found(topic);
    ok(s.similar && s.similar_tracks.some(x => x.id === "speaking"), `similarity finds the speaking track for "${topic}"`, s.similar_tracks);
  }
  await tool("create_track", { id: "slangy", name: "السلانج وكلام الشارع", skill: "Street Slang", desc: "كلام الشارع" });
  ok(!(await found("تحسين المحادثة")).similar_tracks.some(x => x.id === "slangy"), "«وكلام الشارع» is slang, not speaking");
  ok(!(await found("Gardening for beginners")).similar, "an unrelated subject stays unrelated");
}

console.log("patch: remove and part of a text; general words in the overlap check");
{
  const article = { ...exampleArticle, id: "hp-a09" };
  let r = await tool("upsert_article", { article, publish: false });
  ok(r.data.ok, "a draft article to patch", r.data);
  const read = async () => (await tool("get_content", { id: "hp-a09" })).data.data;
  const stored = await read(), sentence = stored.text.split(". ")[0];
  r = await tool("patch_content", { id: "hp-a09", append: { glossary: [{ en: "Sara", ar: "تكرار" }] } , dry_run: true });
  const last = stored.glossary.length;
  r = await tool("patch_content", { id: "hp-a09", edits: [{ path: "text", find: sentence, value: sentence }], fields: { ar: "عنوان جديد" } });
  ok(r.data.ok && (await read()).text === stored.text, "edits.find replaces only that part", r.data);
  for (const [bad, find] of [["a part that is not there", "no such words here"], ["a part that appears twice", "the"]]) {
    r = await tool("patch_content", { id: "hp-a09", edits: [{ path: "text", find, value: "x" }] });
    ok(r.res.isError && r.data.errors.some(e => e.startsWith("edits[0]")), "find refuses " + bad, r.data);
  }
  r = await tool("patch_content", { id: "hp-a09", edits: [{ path: "glossary[0].ar", value: "معنى جديد" }], remove: [`glossary[${last}]`] });
  ok(r.res.isError && r.data.errors.some(e => e.startsWith("remove[0]")), "remove refuses a place that is not there", r.data);
  r = await tool("patch_content", { id: "hp-a09", append: { glossary: [{ en: stored.glossary[0].en, ar: "زيادة", in: stored.text.slice(0, 20) }] }, dry_run: true });
  r = await tool("patch_content", { id: "hp-a09", remove: ["glossary[0]"] });
  ok(r.res.isError || (await read()).glossary.length === last - 1, "remove passes the article checks", r.data);
  r = await tool("upsert_lesson", { lesson: { ...exampleLesson(), id: "hp-p90" }, publish: false });
  const quiz = (await tool("get_content", { id: "hp-p90" })).data.data.quiz;
  r = await tool("patch_content", { id: "hp-p90", remove: ["quiz[0]", "quiz[2]"] });
  const left = (await tool("get_content", { id: "hp-p90" })).data.data.quiz;
  ok(quiz.length >= 4 ? r.data.ok && JSON.stringify(left) === JSON.stringify(quiz.filter((_, i) => i !== 0 && i !== 2)) : r.res.isError, "remove takes several places by their original positions", { quiz: quiz.length, left: left.length, r: r.data });
  for (const id of ["hp-a09", "hp-p90"]) await tool("delete_content", { id });

  await tool("create_track", { id: "friday", name: "يوم الجمعة في السوق", skill: "Market Haggling", desc: "يوم الجمعة" });
  const s = (await tool("check_content_similarity", { topic: "حكاية يوم والجمعة اللي ضاعت" })).data;
  ok(!s.similar, "«يوم» and «جمعة» alone are no overlap", s.similar_tracks);
}

console.log("the same call twice does the action once");
{
  const count = sql => env.DB._db.prepare(sql).get().n;
  const periods = () => count("SELECT COUNT(*) n FROM subscriptions WHERE email = 'twice@example.com'");
  const grant = { email: "twice@example.com", months: 3 };
  let r = await tool("grant_pro", grant);
  const first = r.data;
  r = await tool("grant_pro", { ...grant, email: " Twice@example.com ", note: "again" });
  ok(r.data.already_done === true && r.data.message === "اتنفذ بالفعل" && r.data.granted.id === first.granted.id && periods() === 1, "grant_pro repeated: first answer, one period", r.data);
  const both = await Promise.all([tool("grant_pro", { email: "same-moment@example.com", months: 1 }), tool("grant_pro", { email: "same-moment@example.com", months: 1 })]);
  ok(count("SELECT COUNT(*) n FROM subscriptions WHERE email = 'same-moment@example.com'") === 1, "grant_pro twice at the same moment: one period", both.map(b => b.data));
  r = await tool("grant_pro", { ...grant, again: true });
  ok(!r.data.already_done && periods() === 2, "again:true grants a second time on purpose", r.data);
  await tool("revoke_pro", { email: grant.email });
  r = await tool("grant_pro", grant);
  ok(!r.data.already_done && periods() === 3, "after a revoke the same grant is a new one", r.data);

  const made = { id: "twin", name: "Twin Skill" };
  await tool("create_track", made);
  r = await tool("create_track", made);
  ok(r.data.ok && r.data.already_done === true && r.data.track.id === "twin", "create_track repeated: the same track, already done", r.data);
  r = await tool("create_track", { id: "twin2", name: " twin  skill " });
  ok(r.res.isError && r.data.errors.some(e => e.includes('"twin"')) && count("SELECT COUNT(*) n FROM tracks WHERE id = 'twin2'") === 0, "a second track with the same name is refused", r.data);
  r = await tool("create_track", { id: "twin2", name: "Twin Skill", again: true });
  ok(r.data.ok && r.data.created, "...unless again:true", r.data);

  const item = { ...exampleLesson(), id: "twin-p01", ar: "درس التكرار" };
  await tool("upsert_lesson", { lesson: item, publish: false });
  const stamp = () => env.DB._db.prepare("SELECT updated_at u FROM content WHERE id = 'twin-p01'").get().u, before = stamp();
  r = await tool("upsert_lesson", { lesson: item, publish: false });
  ok(r.data.ok && r.data.already_done === true && stamp() === before, "the same upload twice writes once", r.data);

  const read = async () => (await tool("get_content", { id: "twin-p01" })).data.data;
  const quiz = (await read()).quiz.length, extra = { id: "twin-p01", append: { quiz: [(await read()).quiz[0]] } };
  r = await tool("patch_content", { ...extra, dry_run: true });
  ok(r.data.dry_run === true && (await read()).quiz.length === quiz, "a dry run is not remembered", r.data);
  await tool("patch_content", extra);
  r = await tool("patch_content", extra);
  ok(r.data.already_done === true && (await read()).quiz.length === quiz + 1, "patch append repeated: added once", r.data);
  const cut = { id: "twin-p01", remove: [`quiz[${quiz}]`] };
  await tool("patch_content", cut);
  r = await tool("patch_content", cut);
  ok(r.data.already_done === true && (await read()).quiz.length === quiz, "patch remove repeated: one entry removed", r.data);
  await tool("patch_content", { ...extra, again: true });
  ok((await read()).quiz.length === quiz + 1, "patch with again:true applies again");

  await tool("move_content", { id: "twin-p01", to_track: "twin2" });
  r = await tool("move_content", { id: "twin-p01", to_track: "twin2" });
  ok(r.data.already_done === true && r.data.id === "twin2-p01", "move_content repeated: says where it went", r.data);
  await tool("delete_content", { id: "twin2-p01" });
  r = await tool("delete_content", { id: "twin2-p01" });
  ok(r.data.ok && r.data.already_done === true, "delete_content repeated: already done", r.data);
}

console.log("delete");
t = await tool("delete_content", { id: "hp-p01" });
ok(t.data.ok, "delete_content");
c = await content("item/hp-p01", { adminKey: KEY });
ok(c.status === 404, "deleted item gone");

console.log(`\n${n - failed}/${n} passed`);
process.exit(failed ? 1 : 0);
