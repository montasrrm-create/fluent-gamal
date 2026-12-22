// Tests for the recorded voices (server/modules/speech/recordings.*) and for who may upload them. In-memory SQLite, no network.
//   node scripts/test-recordings.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { createApp } from "../server/app.ts";
import { d1Database } from "../server/core/db/d1.ts";
import { firebaseVerifier, githubJobVerifier } from "../server/modules/identity/index.ts";
import { hideSecrets } from "../server/modules/errorlog/event.ts";
import { ttsSplit } from "../src/services/audio/text.ts";
import { loadBuiltins } from "./lib/builtins.mjs";

let n = 0;
const test = async (name, fn) => { try { await fn(); n++; console.log("ok  ", name); } catch (e) { console.error("FAIL", name, "\n", e); process.exitCode = 1; } };
const root = new URL("../", import.meta.url), sql = f => readFileSync(new URL(`migrations/${f}`, root), "utf8");
function memory() {
  const db = new DatabaseSync(":memory:"); for (const m of ["0001_init.sql", "0003_content.sql"]) db.exec(sql(m));
  const stmt = (q, a = []) => ({ bind: (...x) => stmt(q, x), first: async () => { const r = db.prepare(q).get(...a); return r ? { ...r } : null; }, all: async () => ({ results: db.prepare(q).all(...a).map(r => ({ ...r })) }), run: async () => ({ meta: { changes: Number(db.prepare(q).run(...a).changes) } }) });
  return { raw: db, d1: { prepare: q => stmt(q), batch: async l => { for (const s of l) await s.run(); } } };
}
const KEY = "test-key-" + "k".repeat(30), mem = memory(), aiCalls = [];
mem.raw.prepare("INSERT INTO admin_keys (key_hash, label, created_at) VALUES (?, 'test', '2026-01-01')").run(createHash("sha256").update(KEY).digest("hex"));
const lesson = loadBuiltins().LESSONS[0];
const add = (id, status) => mem.raw.prepare("INSERT INTO content (id, kind, track, title, level, minutes, tier, status, sort, data, created_at, updated_at) VALUES (?, 'lesson', 'hp', 't', 'B1', 5, 'pro', ?, 1, ?, 'x', 'x')").run(id, status, JSON.stringify(lesson));
add("hp-p01", "published"); add("hp-p02", "draft");
const ai = { stt: null, text: null, tts: { model: "company", voiceOf: () => "v", synthesize: async t => { aiCalls.push(t); return new Uint8Array(4000).fill(7); } } };
const app = createApp({ db: d1Database(mem.d1), ai, verifyJob: async t => t === "job" });
const call = async (path, o = {}, who = { "x-admin-key": KEY }) => { const w = []; const r = await app.fetch(new Request("https://x.test/api" + path, { ...o, headers: { ...who, ...o.headers } }), {}, { waitUntil: p => w.push(p), passThroughOnException() {} }); await Promise.all(w); return r; };
const missing = async (clips, own) => (await (await call("/recordings/missing", { method: "POST", body: JSON.stringify({ clips, own }) })).json()).missing;
const mp3 = Uint8Array.from({ length: 2000 }, (_, i) => [0xff, 0xf3, 0x64, 0xc4][i] ?? 1);
const put = (text, body = mp3, who) => call("/recordings/clip?text=" + encodeURIComponent(text), { method: "PUT", body }, who);

await test("guests, wrong keys and other jobs are refused on every route", async () => {
  for (const who of [{}, { "x-admin-key": "z".repeat(40) }, { authorization: "Bearer nope" }]) {
    assert.equal((await call("/recordings/texts/hp-p01", {}, who)).status, 401);
    assert.equal((await call("/recordings/missing", { method: "POST", body: "{}" }, who)).status, 401);
    assert.equal((await put("Hi there.", mp3, who)).status, 401);
  }
  assert.equal((await call("/recordings/texts/hp-p01", {}, { authorization: "Bearer job" })).status, 200);
});
await test("texts of a published Pro item, never of a draft", async () => {
  const { texts } = await (await call("/recordings/texts/hp-p01")).json();
  assert.ok(texts.includes(lesson.story.title) && texts.includes(lesson.words[0][0]));
  assert.ok(texts.every(t => !/___|[{}]/.test(t)));
  assert.equal((await call("/recordings/texts/hp-p02")).status, 404);
});
await test("missing → recorded → served before the company's voice, and not missing any more", async () => {
  const S = "I look up to my parents.";
  assert.equal((await call("/tts?text=" + encodeURIComponent(S))).headers.get("x-tts"), "ai");
  assert.deepEqual(await missing([S, "New one."], false), ["New one."]);          // any voice will do
  assert.deepEqual(await missing([S, "New one."], true), [S, "New one."]);        // our own voice only
  assert.equal((await put(S)).status, 200);
  assert.deepEqual(await missing([S], true), []);
  const r = await call("/tts?text=" + encodeURIComponent(S));
  assert.equal(r.headers.get("x-tts"), "db"); assert.deepEqual(new Uint8Array(await r.arrayBuffer()), mp3); assert.equal(aiCalls.length, 1);
});
await test("more sentences than one database query takes", async () => {
  const many = Array.from({ length: 250 }, (_, i) => `Sentence number ${i}.`); await put(many[200]);
  assert.equal((await missing(many, true)).length, 249);
});
await test("not an MP3, too big, Arabic: refused", async () => {
  assert.equal((await put("Hello.", new Uint8Array(2000))).status, 400);
  assert.equal((await put("Hello.", new Uint8Array(700_000).fill(255))).status, 413);
  assert.equal((await put("مرحبا")).status, 400);
});
await test("every built-in sentence is one the server accepts", async () => {
  const clips = ttsSplit(lesson.story.text); assert.equal((await missing(clips, true)).length, new Set(clips).size);
});

// ---- the GitHub job's token ----
const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const jwk = { ...await crypto.subtle.exportKey("jwk", pair.publicKey), kid: "k1" }, b64 = v => Buffer.from(v).toString("base64url");
const good = { iss: "https://token.actions.githubusercontent.com", aud: "fluentvibes", sub: "repo:o/r:ref:refs/heads/main", iat: Date.now() / 1000 | 0, exp: (Date.now() / 1000 | 0) + 300, repository: "o/r", ref: "refs/heads/main", workflow_ref: "o/r/.github/workflows/voice.yml@refs/heads/main" };
const sign = async (claims, head = { alg: "RS256", kid: "k1" }) => { const t = `${b64(JSON.stringify(head))}.${b64(JSON.stringify(claims))}`; return `${t}.${b64(new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(t))))}`; };
await test("only our workflow, repository and branch; never another, expired, altered or unsigned", async () => {
  const real = globalThis.fetch; globalThis.fetch = async () => Response.json({ keys: [jwk] });
  try {
    const verify = githubJobVerifier({ repository: "o/r", workflow: "voice.yml", branch: "main", audience: "fluentvibes" });
    assert.equal(await verify(await sign(good)), true);
    for (const bad of [{ repository: "evil/r" }, { ref: "refs/pull/3/merge" }, { workflow_ref: "o/r/.github/workflows/other.yml@refs/heads/main" }, { aud: "x" }, { iss: "https://evil" }, { exp: 1 }]) assert.equal(await verify(await sign({ ...good, ...bad })), false, JSON.stringify(bad));
    const [h, , s] = (await sign(good)).split("."); assert.equal(await verify(`${h}.${b64(JSON.stringify({ ...good, sub: "changed" }))}.${s}`), false);
    assert.equal(await verify(await sign(good, { alg: "none", kid: "k1" })), false); assert.equal(await verify("junk"), false);
  } finally { globalThis.fetch = real; }
});
await test("a learner's sign-in: right project only, with the details Google confirmed", async () => {
  const real = globalThis.fetch; globalThis.fetch = async () => Response.json({ keys: [jwk] });
  try {
    const verify = firebaseVerifier("proj"), claims = { ...good, iss: "https://securetoken.google.com/proj", aud: "proj", sub: "u1", email: "a@b.c", name: "N", email_verified: true };
    assert.deepEqual(await verify(await sign(claims)), { uid: "u1", email: "a@b.c", name: "N", emailVerified: true });
    assert.deepEqual(await verify(await sign({ ...claims, email: undefined, name: undefined, email_verified: undefined })), { uid: "u1", email: null, name: null, emailVerified: false });
    await assert.rejects(verify(await sign({ ...claims, aud: "other" }))); await assert.rejects(verify(await sign({ ...claims, exp: 5 }))); await assert.rejects(verify(await sign(good)));
  } finally { globalThis.fetch = real; }
});
await test("a key never reaches the log, wherever it appears", () => {
  const K = "aB3_" + "x".repeat(40);
  for (const t of [`GET /mcp/${K}`, `GET /mcp/${K}/.well-known/x`, `failed: https://h.dev/mcp?key=${K}&a=1`, `at https://h.dev/lesson?id=1&key=${K}`, `Authorization: Bearer ${K}`]) assert.ok(!hideSecrets(t).includes(K), hideSecrets(t));
  assert.equal(hideSecrets(`GET /mcp/${K}/.well-known/x`), "GET /mcp/*/.well-known/x"); assert.equal(hideSecrets("GET /api/tts?text=a"), "GET /api/tts?text=a");
});
for (const tool of ["error_report", "error_events"]) await test(`keys logged in the past are rewritten before the owner reads ${tool}`, async () => {
  const K = "oldKey" + "y".repeat(37); await call("/nothing");
  mem.raw.prepare("INSERT INTO errors (at, source, code, page, fp, n) VALUES (?, 'server', 'server_http_405', ?, 'f', 1)").run(new Date().toISOString(), `GET /mcp/${K}/.well-known/x`);
  const r = await app.fetch(new Request("https://x.test/mcp", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + KEY }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: tool, arguments: {} } }) }), {});
  assert.ok(!(await r.text()).includes(K)); assert.ok(!JSON.stringify(mem.raw.prepare("SELECT * FROM errors").all()).includes(K));
});
console.log(`${n} passed`);
