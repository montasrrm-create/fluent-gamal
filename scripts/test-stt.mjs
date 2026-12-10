// Tests for /api/stt (functions/_lib/stt.js) with a fake Workers AI binding. Run: node scripts/test-stt.mjs
import assert from "node:assert/strict";
import { handleStt, cleanText, STT_MODELS, MAX_BYTES } from "../functions/_lib/stt.js";
let passed = 0;
const test = async (name, fn) => { try { await fn(); passed++; console.log("ok  ", name); } catch (e) { console.error("FAIL", name, "\n", e.message); process.exitCode = 1; } };
const req = (body, type = "audio/webm") => new Request("https://x/api/stt", { method: "POST", headers: { "content-type": type }, body });
const ai = (fn) => ({ AI_FEATURES: "on", AI: { calls: [], async run(m, i) { this.calls.push([m, i]); return fn(m, i); } } });
const audio = new Uint8Array(5000).fill(7);

await test("transcribes with the first model, English forced", async () => {
  const env = ai(() => ({ text: "  I would like   to invest. " }));
  const r = await (await handleStt(req(audio), env)).json();
  assert.equal(r.text, "I would like to invest.");
  assert.equal(env.AI.calls[0][0], STT_MODELS[0]);
  assert.equal(env.AI.calls[0][1].language, "en");
  assert.equal(typeof env.AI.calls[0][1].audio, "string");          // base64 for the turbo model
});
await test("falls back to the second model when the first fails", async () => {
  const env = ai(m => { if (m === STT_MODELS[0]) throw new Error("boom"); return { text: "hello" }; });
  const r = await (await handleStt(req(audio, "audio/mp4"), env)).json();
  assert.equal(r.text, "hello"); assert.equal(r.model, STT_MODELS[1]);
  assert.ok(Array.isArray(env.AI.calls[1][1].audio));
});
await test("refuses non-audio, too big, and answers empty for a header-only file", async () => {
  const env = ai(() => ({ text: "x" }));
  assert.equal((await handleStt(req(audio, "text/plain"), env)).status, 415);
  assert.equal((await handleStt(req(new Uint8Array(MAX_BYTES + 1)), env)).status, 413);
  assert.equal((await (await handleStt(req(new Uint8Array(100)), env)).json()).text, "");
  assert.equal(env.AI.calls.length, 0);
});
await test("Whisper's inventions on silence are dropped", async () => {
  for (const t of ["Thank you.", "you", "Thanks for watching!", " . "]) assert.equal(cleanText(t), "");
  assert.equal(cleanText("Thank you for the offer."), "Thank you for the offer.");
});
await test("both models failing gives 502", async () => {
  const env = ai(() => { throw new Error("down"); });
  assert.equal((await handleStt(req(audio), env)).status, 502);
});
await test("AI allowance used up gives 503 ai_quota (the app says so plainly, and switches engine)", async () => {
  const env = ai(() => { throw new Error("4006: you have used up your daily free allocation of 10,000 neurons, please upgrade to Cloudflare's Workers Paid plan"); });
  const r = await handleStt(req(audio), env);
  assert.equal(r.status, 503); assert.equal((await r.json()).error, "ai_quota");
});
console.log(`\n${passed} passed${process.exitCode ? ", SOME FAILED" : ""}`);

// AI switched off (Gamal 2026-12-10): the server answers ai_off and never calls the model
{
  const { handleStt: h } = await import("../functions/_lib/stt.js");
  let called = 0;
  const res = await h(new Request("https://x/api/stt", { method: "POST", headers: { "content-type": "audio/webm" }, body: new Uint8Array(2000) }), { AI: { run(){ called++; } } });
  if (res.status !== 503 || (await res.json()).error !== "ai_off" || called) { console.log("FAIL ai_off gate"); process.exitCode = 1; } else console.log("ok   AI off: /api/stt answers ai_off without calling the model");
}
