// Tests for the shared permanent store (functions/_lib/store.js) and how /api/tts and /api/check use it:
// the first user's request pays the AI, every later user (any data center, empty edge cache) gets the saved copy.
// Run: node scripts/test-store.mjs   (Node 20+, no deps)
import assert from "node:assert/strict";
import { storeGet, storePut, storeGetJson, storePutJson } from "../functions/_lib/store.js";
import { handleTts } from "../functions/_lib/tts.js";
import { handleCheck } from "../functions/_lib/check.js";

let passed = 0;
const test = async (name, fn) => { try { await fn(); passed++; console.log("ok  ", name); } catch (e) { console.error("FAIL", name, "\n", e); process.exitCode = 1; } };

// minimal D1 fake: table missing at first; BLOBs come back as number[] (as D1 has returned them)
function fakeD1({ blobAs = "array" } = {}) {
  let table = null; const log = [];
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    async run() {
      log.push(sql.trim().split(/\s+/)[0]);
      if (/^CREATE TABLE/i.test(sql.trim())) { table = table || new Map(); return {}; }
      if (!table) throw new Error("D1_ERROR: no such table: store: SQLITE_ERROR");
      if (/^INSERT/i.test(sql.trim())) { if (!table.has(args[0])) table.set(args[0], { kind: args[1], body: new Uint8Array(args[2]) }); return {}; }
      throw new Error("unexpected " + sql);
    },
    async first() {
      log.push("SELECT");
      if (!table) throw new Error("D1_ERROR: no such table: store: SQLITE_ERROR");
      const r = table.get(args[0]); if (!r) return null;
      return { body: blobAs === "array" ? [...r.body] : r.body.buffer.slice(0) };
    },
  });
  return { log, get rows() { return table ? table.size : 0; }, prepare: sql => stmt(sql) };
}
function fakeCache() { const m = new Map(); return { m, async match(k) { const r = m.get(k); return r ? r.clone() : undefined; }, async put(k, r) { m.set(k, new Response(await r.arrayBuffer(), r)); } }; }
const MP3 = new Uint8Array(3000).fill(9);
function ttsAI() { const calls = []; return { calls, async run() { calls.push(1); return MP3; } }; }
async function go(fn, req, env, cache) { const w = []; const r = await fn(req, env, { cache, waitUntil: p => w.push(p) }); await Promise.all(w); return r; }

await test("store: creates its table on first use, round-trips bytes and JSON", async () => {
  const DB = fakeD1(); const env = { DB };
  assert.equal(await storeGet(env, "x"), null);
  assert.ok(await storePut(env, "a", "tts", new Uint8Array([1, 2, 3])));
  assert.deepEqual([...await storeGet(env, "a")], [1, 2, 3]);
  await storePutJson(env, "j", "check", { status: "close", note: "تمام" });
  assert.deepEqual(await storeGetJson(env, "j"), { status: "close", note: "تمام" });
});
await test("store: ArrayBuffer BLOBs too; first writer wins; no DB → null, never throws", async () => {
  const env = { DB: fakeD1({ blobAs: "buffer" }) };
  await storePut(env, "k", "tts", new Uint8Array([5])); await storePut(env, "k", "tts", new Uint8Array([6]));
  assert.deepEqual([...await storeGet(env, "k")], [5]);
  assert.equal(await storeGet({}, "k"), null); assert.equal(await storePut({}, "k", "tts", new Uint8Array([1])), false);
  const broken = { DB: { prepare() { throw new Error("db down"); } } };
  assert.equal(await storeGet(broken, "k"), null);
});

const ttsReq = t => new Request("https://fv.example/api/tts?text=" + encodeURIComponent(t));
await test("tts: first user makes the clip once; other data centers get it from D1, no AI", async () => {
  const DB = fakeD1(); const AI = ttsAI();
  const r1 = await go(handleTts, ttsReq("Hello there."), { AI, DB }, fakeCache());
  assert.equal(r1.headers.get("x-tts"), "ai"); assert.equal(DB.rows, 1);
  const cairo = fakeCache();
  const r2 = await go(handleTts, ttsReq("Hello there."), { AI, DB }, cairo);
  assert.equal(r2.headers.get("x-tts"), "db"); assert.equal(AI.calls.length, 1);
  assert.equal((await r2.arrayBuffer()).byteLength, MP3.byteLength);
  const r3 = await go(handleTts, ttsReq("Hello there."), { AI, DB }, cairo);       // edge copy refilled from D1
  assert.equal(r3.headers.get("x-tts"), "hit"); assert.equal(AI.calls.length, 1);
});
await test("tts: D1 down → still works through the AI", async () => {
  const AI = ttsAI(); const r = await go(handleTts, ttsReq("Hi."), { AI, DB: { prepare() { throw new Error("x"); } } }, null);
  assert.equal(r.status, 200); assert.equal(r.headers.get("x-tts"), "ai");
});

const chkReq = b => new Request("https://x.dev/api/check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
const T = { mode: "translate", ar: "أنا طالب خمسين ألف دولار", ref: "I'm asking for fifty thousand dollars.", answer: "I want 50 thousand dollar", lvl: "A2" };
await test("check: one AI call for everyone; same answer in other case/punctuation shares it", async () => {
  const DB = fakeD1(); const calls = [];
  const AI = { async run() { calls.push(1); return { response: '{"status":"close","fixed":"I want fifty thousand dollars.","note":"dollars جمع.","wrong":"dollar","right":"dollars"}' }; } };
  const j1 = await (await go(handleCheck, chkReq(T), { AI, DB }, fakeCache())).json();
  assert.equal(j1.src, "ai"); assert.equal(DB.rows, 1);
  const j2 = await (await go(handleCheck, chkReq({ ...T, answer: "i want 50 thousand dollar." }), { AI, DB }, fakeCache())).json();
  assert.equal(j2.src, "db"); assert.equal(j2.status, "close"); assert.equal(j2.right, "dollars"); assert.equal(calls.length, 1);
});

console.log(`\n${passed} passed${process.exitCode ? ", SOME FAILED" : ""}`);
