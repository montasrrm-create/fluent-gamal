// Tests for /api/check (server/modules/feedback) with a fake env.AI and cache. Run: node scripts/test-check.mjs
import assert from "node:assert/strict";
import { handleCheck, loose, messages, MODELS, parseReply, validateAnswer as validate } from "./lib/server.mjs";

let passed = 0;
const test = async (name, fn) => { try { await fn(); passed++; console.log("ok  ", name); } catch (e) { console.error("FAIL", name, "\n", e); process.exitCode = 1; } };
const req = (body, h = {}) => new Request("https://x.dev/api/check", { method: "POST", headers: { "content-type": "application/json", ...h }, body: typeof body === "string" ? body : JSON.stringify(body) });
function fakeCache() { const m = new Map(); return { m, async match(k) { const r = m.get(k); return r ? r.clone() : undefined; }, async put(k, r) { m.set(k, new Response(await r.text(), r)); } }; }
function fakeAI(replies) { const calls = []; return { calls, async run(model, input) { calls.push({ model, input }); const r = replies.shift(); if (r instanceof Error) throw r; return r; } }; }
const T = { mode: "translate", ar: "أنا طالب خمسين ألف دولار", ref: "I'm asking for fifty thousand dollars.", answer: "I want 50 thousand dollar", lvl: "A2" };
const M = { mode: "mission", q: "Pitch your product in 3 sentences.", hint: "اتكلم كأنك قدام الـ Sharks", answer: "My product is a smart bottle. It remind you to drink water. I asking for 10,000 dollars.", lvl: "B1" };

await test("validate rejects bad input", () => {
  assert.equal(validate({ mode: "x", answer: "hi" }).error, "bad_mode");
  assert.equal(validate({ ...T, answer: "" }).error, "empty");
  assert.equal(validate({ ...T, answer: "مرحبا" }).error, "not_english");
  assert.equal(validate({ ...T, ar: "hello" }).error, "bad_ar");
  assert.equal(validate({ ...T, answer: "a".repeat(800) }).error, "too_long");
  assert.equal(validate({ ...M, q: "" }).error, "bad_q");
  assert.ok(validate(T).input && validate(M).input);
});
await test("loose() ignores case, punctuation, contractions", () => {
  assert.equal(loose("I'm asking for fifty thousand dollars."), loose("i am asking for Fifty thousand dollars"));
  assert.notEqual(loose("I asking for money"), loose("I am asking for money"));
});
await test("parseReply: string with fences, object, junk", () => {
  assert.deepEqual(parseReply({ response: '```json\n{"status":"close","fixed":"I want fifty thousand dollars.","note":"قريب، بس dollars جمع."}\n```' }),
    { status: "close", fixed: "I want fifty thousand dollars.", note: "قريب، بس dollars جمع.", wrong: "", right: "" });
  const w = parseReply({ response: '{"status":"close","fixed":"It reminds you.","note":"خلي بالك من s","wrong":"it remind","right":"it reminds"}' });
  assert.equal(w.wrong, "it remind"); assert.equal(w.right, "it reminds");
  assert.equal(parseReply({ response: '{"status":"close","fixed":"x","note":"تمام","wrong":"same","right":"same"}' }).wrong, "");
  assert.equal(parseReply({ response: { status: "correct", fixed: "x", note: "برافو" } }).fixed, "");
  assert.equal(parseReply({ response: "no json" }), null);
  assert.equal(parseReply({ response: '{"status":"great","note":"x"}' }), null);
  assert.equal(parseReply({ response: '{"status":"wrong","fixed":"","note":""}' }), null);
  assert.equal(parseReply({ response: '{"status":"close","fixed":"x","note":"subject-verb agreement"}' }), null);
});
await test("messages carry the inputs", () => {
  const m = messages(validate(T).input); assert.equal(m.length, 2); assert.match(m[1].content, /خمسين/); assert.match(m[1].content, /50 thousand/);
  assert.match(messages(validate(M).input)[1].content, /smart bottle/);
});
await test("exact reference answer: no AI call", async () => {
  const AI = fakeAI([]); const r = await handleCheck(req({ ...T, answer: "i am asking for fifty thousand dollars" }), { AI, AI_FEATURES: "on" }, { cache: fakeCache() });
  const j = await r.json(); assert.equal(r.status, 200); assert.equal(j.status, "correct"); assert.equal(AI.calls.length, 0);
});
await test("AI reply is returned, then served from cache", async () => {
  const AI = fakeAI([{ response: '{"status":"close","fixed":"I want fifty thousand dollars.","note":"dollar هنا جمع: dollars."}' }]); const cache = fakeCache();
  const r1 = await handleCheck(req(T), { AI, AI_FEATURES: "on" }, { cache }); const j1 = await r1.json();
  assert.equal(j1.status, "close"); assert.equal(j1.src, "ai"); assert.equal(AI.calls[0].model, MODELS[0]);
  const r2 = await handleCheck(req(T), { AI, AI_FEATURES: "on" }, { cache }); const j2 = await r2.json();
  assert.equal(j2.src, "cache"); assert.equal(AI.calls.length, 1);
});
await test("falls through to the next model on error / bad JSON; CHECK_MODEL first", async () => {
  const AI = fakeAI([new Error("down"), { response: "sorry" }, { response: '{"status":"close","fixed":"It reminds you.","note":"تمام"}' }]);
  const r = await handleCheck(req(M), { AI, AI_FEATURES: "on", CHECK_MODEL: "@cf/x/custom" }, { cache: null });
  assert.equal(r.status, 200); assert.deepEqual(AI.calls.map(c => c.model).slice(0, 2), ["@cf/x/custom", MODELS[0]]);
});
await test("all models fail → 502; no AI binding → 503; cross-site → 403; bad json → 400", async () => {
  assert.equal((await handleCheck(req(M), { AI_FEATURES: "on", AI: fakeAI([new Error(), new Error(), new Error()]) }, { cache: null })).status, 502);
  assert.equal((await handleCheck(req(M), {}, { cache: null })).status, 503);
  assert.equal((await handleCheck(req(M, { "sec-fetch-site": "cross-site" }), {}, { cache: null })).status, 403);
  assert.equal((await handleCheck(req("{oops"), {}, { cache: null })).status, 400);
});
await test("AI allowance used up on every model → 503 ai_quota; mixed failures stay 502", async () => {
  const q = () => new Error("4006: you have used up your daily free allocation of 10,000 neurons, please upgrade to Cloudflare's Workers Paid plan");
  const r = await handleCheck(req(M), { AI_FEATURES: "on", AI: fakeAI([q(), q(), q()]) }, { cache: null });
  assert.equal(r.status, 503); assert.equal((await r.json()).error, "ai_quota");
  assert.equal((await handleCheck(req(M), { AI_FEATURES: "on", AI: fakeAI([q(), new Error("boom"), q()]) }, { cache: null })).status, 502);
});
console.log(`\n${passed} passed`);
