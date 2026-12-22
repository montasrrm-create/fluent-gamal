// Swapping the AI company: a made-up provider behind the ports drives the real routes, with no Cloudflare binding.
//   node scripts/test-ai-providers.mjs
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createApp } from "../server/app.ts";
import { AiFailure } from "../server/core/ai/ports.ts";
import { aiProvider } from "../server/core/ai/providers.ts";
import { clipKeys } from "../server/modules/speech/tts.text.ts";
import { ENGINES } from "./lib/engines.mjs";

let passed = 0, failed = 0;
const test = async (name, fn) => {
  try { await fn(); passed++; console.log("ok  ", name); }
  catch (e) { failed++; process.exitCode = 1; console.log("FAIL", name, "\n", e); }
};
const calls = [];
const fake = (over = {}) => ({
  stt: { transcribe: async audio => { calls.push(["stt", audio.length]); return { text: "  I hear   you fine. ", model: "other-ears" }; } },
  tts: { model: "other-voice-1", voiceOf: wanted => wanted === "kim" ? "kim" : "sam", synthesize: async (text, voice) => { calls.push(["tts", text, voice]); return new Uint8Array(500).fill(3); } },
  text: { models: ["other-big", "other-small"], accepts: m => m.startsWith("other-"),
    complete: async (model, messages, options) => { calls.push(["text", model, messages.length, options]); return '{"status":"close","fixed":"I am here.","note":"قريب جدا."}'; } },
  ...over,
});
const audio = { method: "POST", headers: { "content-type": "audio/webm" }, body: new Uint8Array(2000) };
const answer = body => ({ method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ mode: "translate", ar: "أنا هنا", ref: "I am here.", answer: "I here", lvl: "A2", ...body }) });

await test("stored clip keys are byte-identical to the ones made before the ports existed", async () => {
  const hex = createHash("sha256").update("v1|@cf/deepgram/aura-2-en|harmonia|1|Hello there.").digest("hex");
  const { model, voiceOf } = aiProvider({}).tts;
  assert.deepEqual(await clipKeys("https://x", model, voiceOf(), "Hello there."),
    { edge: `https://x/api/tts/__cache/v1/${hex}.mp3`, bucket: `tts/v1/harmonia/1/${hex}.mp3`, store: `tts/v1/${hex}` });
});
await test("without a binding: no new audio, no recogniser, no teacher", async () => {
  const ai = aiProvider({});
  assert.deepEqual([ai.stt, ai.tts.synthesize, ai.text], [null, null, null]);
  const app = createApp();
  assert.equal((await (await app.request("/api/health", {}, {})).json()).tts, false);
  assert.equal((await app.request("/api/tts?text=Hi.", {}, {})).status, 503);
});
await test("an unknown AI_PROVIDER is refused by name", () => {
  assert.throws(() => aiProvider({ AI_PROVIDER: "acme" }), /Unknown AI_PROVIDER "acme".+cloudflare/);
});
const { db, close } = await ENGINES.postgres();
const app = createApp({ db, ai: fake() }), env = { AI_FEATURES: "on" };
await test("voice: the other company's audio is returned and stored under its own model name", async () => {
  const res = await app.request("/api/tts?text=Hello%20there.", {}, { TTS_VOICE: "kim" });
  assert.deepEqual([res.status, res.headers.get("x-tts"), (await res.arrayBuffer()).byteLength], [200, "ai", 500]);
  await new Promise(done => setTimeout(done, 50));
  const hex = createHash("sha256").update("v1|other-voice-1|kim|1|Hello there.").digest("hex");
  assert.equal((await db.first("SELECT k FROM store WHERE kind = 'tts'")).k, `tts/v1/${hex}`);
  assert.equal((await app.request("/api/tts?text=Hello%20there.", {}, { TTS_VOICE: "kim" })).headers.get("x-tts"), "db");
  assert.equal(calls.filter(c => c[0] === "tts").length, 1);
});
await test("recogniser: same answer shape, same cleaning, same availability check", async () => {
  assert.deepEqual(await (await app.request("/api/stt", {}, env)).json(), { available: true });
  assert.deepEqual(await (await app.request("/api/stt", {}, {})).json(), { available: false });
  assert.deepEqual(await (await app.request("/api/stt", audio, env)).json(), { text: "I hear you fine.", model: "other-ears" });
});
await test("teacher: the other company's models, in its order", async () => {
  const res = await (await app.request("/api/check", answer(), env)).json();
  assert.deepEqual([res.status, res.src, res.model], ["close", "ai", "other-big"]);
  assert.deepEqual(calls.at(-1), ["text", "other-big", 2, { maxTokens: 400, temperature: 0.2 }]);
});
await test("a dev host may name one of the provider's models, not another's", async () => {
  const ask = model => app.request("https://dev.x.test/api/check", answer({ answer: "I be here " + model.length, model }), env).then(r => r.json());
  assert.equal((await ask("other-small")).model, "other-small");
  assert.equal((await ask("@cf/meta/llama")).model, "other-big");
});
await test("the other company's failures keep the same answers to the client", async () => {
  const out = new AiFailure("empty wallet", true, ["x: no credit"]);
  const down = () => { throw new Error("down"); };
  const poor = createApp({ ai: fake({ stt: { transcribe: async () => { throw out; } }, tts: { model: "m", voiceOf: () => "v", synthesize: async () => { throw out; } } }) });
  const stt = await poor.request("/api/stt", audio, env);
  assert.deepEqual([stt.status, await stt.json()], [503, { error: "ai_quota", detail: ["x: no credit"] }]);
  assert.equal((await (await poor.request("/api/tts?text=No.", {}, {})).json()).error, "ai_quota");
  const broken = createApp({ ai: fake({ stt: { transcribe: async () => down() } }) });
  const failedStt = await broken.request("/api/stt", audio, env);
  assert.deepEqual([failedStt.status, (await failedStt.json()).error], [502, "stt_failed"]);
});
await close();
console.log(`\n${passed} passed, ${failed} failed`);
