// Tests for /api/tts (server/modules/speech) with a fake env.AI / cache / R2, plus the client text helpers in js/common.js.
// Run: node scripts/test-tts.mjs   (Node 20+, no deps, no Cloudflare account)
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { cacheKey, handleTts, MAX_CHARS, normalizeText, TTS_VERSION, TTS_VOICE, validateText as validate } from "./lib/server.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
let passed = 0;
const test = async (name, fn) => { try { await fn(); passed++; console.log("ok  ", name); } catch (e) { console.error("FAIL", name, "\n", e); process.exitCode = 1; } };

const MP3 = new Uint8Array(4000).fill(7);
function fakeEnv({ fail = false, out = "stream", bucket = null, voice } = {}) {
  const calls = [];
  const AI = { async run(model, input) {
    calls.push({ model, input });
    if (fail) throw new Error("boom");
    if (out === "stream") return new Response(MP3).body;
    if (out === "base64") return { audio: Buffer.from(MP3).toString("base64") };
    if (out === "empty") return new Uint8Array(0);
    return MP3;
  } };
  return { env: { AI, ...(bucket ? { TTS_BUCKET: bucket } : {}), ...(voice ? { TTS_VOICE: voice } : {}) }, calls };
}
function fakeCache() {
  const m = new Map();
  return { m, async match(k) { const r = m.get(k); return r ? r.clone() : undefined; }, async put(k, r) { m.set(k, new Response(await r.arrayBuffer(), r)); } };
}
function fakeR2() {
  const m = new Map();
  return { m, async get(k) { const b = m.get(k); return b ? { arrayBuffer: async () => b.buffer } : null; }, async put(k, b) { m.set(k, new Uint8Array(b)); } };
}
const req = (text, extra = "", headers = {}) => new Request("https://fv.example/api/tts?text=" + encodeURIComponent(text) + extra, { headers });
async function run(r, env, cache) { const w = []; const res = await handleTts(r, env, { cache, waitUntil: p => w.push(p) }); await Promise.all(w); return res; }

// ----- validation / normalisation -----
await test("validate: ok sentence", () => assert.equal(validate("Hello, world!").text, "Hello, world!"));
await test("validate: missing / blank", () => { assert.equal(validate(null).status, 400); assert.equal(validate("   ").error, "missing_text"); });
await test("validate: too long", () => assert.equal(validate("a".repeat(MAX_CHARS + 1)).status, 413));
await test("validate: exactly max is fine", () => assert.ok(validate("a".repeat(MAX_CHARS)).text));
await test("validate: Arabic / emoji / html refused", () => {
  assert.equal(validate("مرحبا").error, "not_english");
  assert.equal(validate("Hi 😀").error, "not_english");
  assert.equal(validate("<script>").error, "not_english");
  assert.equal(validate("12345").error, "not_english");
});
await test("normalize: lesson markup, quotes, dashes, spaces", () => {
  assert.equal(normalizeText("It was [trained|train] on a  [dataset]."), "It was trained on a dataset.");
  assert.equal(normalizeText("“Don’t” — stop…"), "\"Don't\" - stop...");
});

// ----- cache key -----
await test("cacheKey: stable, versioned, voice-specific", async () => {
  const a = await cacheKey("https://x", { voice: "harmonia", speed: "1", text: "Hi there." });
  const b = await cacheKey("https://x", { voice: "harmonia", speed: "1", text: "Hi there." });
  const c = await cacheKey("https://x", { voice: "hera", speed: "1", text: "Hi there." });
  const d = await cacheKey("https://x", { voice: "harmonia", speed: "1", text: "Hi there!" });
  assert.equal(a.url, b.url);
  assert.notEqual(a.url, c.url); assert.notEqual(a.url, d.url);
  assert.match(a.url, new RegExp(`/api/tts/__cache/${TTS_VERSION}/[0-9a-f]{64}\\.mp3$`));
  assert.match(a.r2, new RegExp(`^tts/${TTS_VERSION}/harmonia/1/`));
});

// ----- handler -----
await test("miss -> AI (model, voice, mp3) -> cached; second call is a hit", async () => {
  const { env, calls } = fakeEnv(), cache = fakeCache();
  const r1 = await run(req("Good morning."), env, cache);
  assert.equal(r1.status, 200); assert.equal(r1.headers.get("content-type"), "audio/mpeg");
  assert.equal(r1.headers.get("x-tts"), "ai"); assert.match(r1.headers.get("cache-control"), /max-age=31536000/);
  assert.equal((await r1.arrayBuffer()).byteLength, MP3.length);
  assert.deepEqual(calls[0], { model: "@cf/deepgram/aura-2-en", input: { text: "Good morning.", speaker: TTS_VOICE, encoding: "mp3" } });
  const r2 = await run(req("Good  morning."), env, cache);         // same text after normalising
  assert.equal(r2.headers.get("x-tts"), "hit"); assert.equal(calls.length, 1);
  assert.equal((await r2.arrayBuffer()).byteLength, MP3.length);
});
await test("slow=1 reuses the same clip (speed is done in the browser)", async () => {
  const { env, calls } = fakeEnv(), cache = fakeCache();
  await run(req("See you later."), env, cache);
  const r = await run(req("See you later.", "&slow=1"), env, cache);
  assert.equal(r.headers.get("x-tts"), "hit"); assert.equal(calls.length, 1);
});
await test("AI output shapes: base64 object and raw bytes", async () => {
  for (const out of ["base64", "bytes"]) {
    const r = await run(req("Shape test " + out + "."), fakeEnv({ out }).env, fakeCache());
    assert.equal(r.status, 200); assert.equal((await r.arrayBuffer()).byteLength, MP3.length);
  }
});
await test("fallback signals: AI throws -> 502, nothing cached", async () => {
  const cache = fakeCache();
  const r = await run(req("Will fail."), fakeEnv({ fail: true }).env, cache);
  assert.equal(r.status, 502); assert.equal(r.headers.get("cache-control"), "no-store"); assert.equal(cache.m.size, 0);
});
await test("fallback signals: empty audio -> 502, no binding -> 503", async () => {
  assert.equal((await run(req("Empty."), fakeEnv({ out: "empty" }).env, fakeCache())).status, 502);
  assert.equal((await run(req("No binding."), {}, fakeCache())).status, 503);
});
await test("bad text never reaches the AI", async () => {
  const { env, calls } = fakeEnv();
  assert.equal((await run(req("مرحبا"), env, fakeCache())).status, 400);
  assert.equal((await run(req("a ".repeat(300)), env, fakeCache())).status, 413);
  assert.equal(calls.length, 0);
});
await test("cross-site requests refused", async () => {
  const { env, calls } = fakeEnv();
  assert.equal((await run(req("Hello.", "", { "sec-fetch-site": "cross-site" }), env, fakeCache())).status, 403);
  assert.equal((await run(req("Hello.", "", { "sec-fetch-site": "same-origin" }), env, fakeCache())).status, 200);
  assert.equal(calls.length, 1);
});
await test("works with no Cache API (cache: null)", async () => {
  assert.equal((await run(req("No cache."), fakeEnv().env, null)).status, 200);
});
await test("optional R2: stored on miss, served (and re-warmed to edge) when edge cache is cold", async () => {
  const bucket = fakeR2(), { env, calls } = fakeEnv({ bucket });
  await run(req("Stored in R2."), env, fakeCache());
  assert.equal(bucket.m.size, 1);
  const cold = fakeCache();
  const r = await run(req("Stored in R2."), env, cold);
  assert.equal(r.headers.get("x-tts"), "r2"); assert.equal(calls.length, 1); assert.equal(cold.m.size, 1);
});
await test("TTS_VOICE env override (only known voices)", async () => {
  const a = fakeEnv({ voice: "hera" }); await run(req("Voice."), a.env, fakeCache()); assert.equal(a.calls[0].input.speaker, "hera");
  const b = fakeEnv({ voice: "evil" }); await run(req("Voice."), b.env, fakeCache()); assert.equal(b.calls[0].input.speaker, TTS_VOICE);
});

// ----- client helpers (js/common.js) and every sentence the app can say -----
const common = fs.readFileSync(root + "js/common.js", "utf8");
const grab = name => { const m = common.match(new RegExp(`function ${name}\\(.*?\\r?\\n}\\r?\\n`, "s")); assert.ok(m, name); return m[0]; };
const ctx = vm.createContext({ TTS_MAX: 380 });
vm.runInContext(`const TTS_MAX = 380;\n${grab("ttsClean")}\n${grab("ttsLively")}\n${grab("ttsSplit")}\nthis.ttsClean = ttsClean; this.ttsSplit = ttsSplit;`, ctx);
const { ttsClean, ttsSplit } = ctx;

await test("client split: sentences, abbreviations, decimals, long text", () => {
  assert.deepEqual([...ttsSplit("Hi there. How are you? I'm fine!")], ["Hi there.", "How are you?", "I'm fine!"]);
  assert.deepEqual([...ttsSplit("Mr. Smith paid 3.5 dollars.\n\nThe end.")], ["Mr. Smith paid 3.5 dollars.", "The end."]);
  assert.deepEqual([...ttsSplit("He said \"Stop.\" Then he left.")], ["He said \"Stop.\"", "Then he left."]);
  assert.ok(ttsSplit(("word ".repeat(30) + ", ").repeat(5)).every(s => s.length <= 400));
  assert.deepEqual([...ttsSplit("😀 مرحبا")], []);
  assert.deepEqual([...ttsSplit("profit")], ["Profit!"]);            // a lone word is said lively, not flat
  assert.deepEqual([...ttsSplit("clever rhymes")], ["Clever rhymes!"]);
  assert.deepEqual([...ttsSplit("Profit.")], ["Profit."]);
});
await test("client clean == server normalise (same cache entry), and server accepts it", () => {
  for (const s of ["“Don’t” — stop…", "It [was|be] fine 😀.", "Café au lait, please."]) {
    const c = ttsClean(s); assert.equal(normalizeText(c), c); assert.equal(validate(c).text, c);
  }
});
await test("every lesson/drill sentence splits into chunks the server accepts", () => {
  const box = vm.createContext({ LESSONS: [], console });
  const files = fs.readdirSync(root + "data").filter(f => f.endsWith(".js")).sort((a, b) => (b === "tracks.js") - (a === "tracks.js"));  // tracks.js declares LESSONS
  for (const f of files) {
    try { vm.runInContext(fs.readFileSync(root + "data/" + f, "utf8").replace(/^const (\w+)\s*=/gm, "var $1 ="), box); } catch (e) { console.log("      (skipped " + f + ": " + e.message + ")"); }
  }
  const texts = [];
  for (const L of box.LESSONS) {
    if (L.story) texts.push(L.story.title, L.story.text);
    if (L.note) texts.push(...(L.note.ex || []));
    for (const w of L.words || []) texts.push(w[0], w[2]);
    texts.push(...(L.shadow || []), ...(L.order || []), ...(L.gaps || []).map(g => g[0].replace("___", g[1])));
  }
  for (const U of box.GRAMMAR || []) for (const it of U.items || []) { const m = it[0].match(/^(.*?)\{([^}]+)\}(.*)$/); if (m) texts.push(m[1] + m[2] + m[3]); }
  const chunks = new Set(texts.filter(Boolean).flatMap(t => [...ttsSplit(t)]));
  const bad = [...chunks].filter(c => validate(c).error);
  assert.ok(box.LESSONS.length > 0, "lessons loaded");
  assert.deepEqual(bad, []);
  const chars = [...chunks].reduce((n, c) => n + c.length, 0);
  console.log(`      ${box.LESSONS.length} lessons, ${chunks.size} unique clips, ${chars} chars total (one full cache fill)`);
});

await test("client: every MP3 clip gets ~0.3 s of silent frames in its own format (end of words never clipped)", async () => {
  const src = fs.readFileSync(root + "js/common.js", "utf8");
  const consts = src.match(/^const MP3_KBPS[^\n]*\n^const MP3_HZ[^\n]*$/m)[0];
  const box = vm.createContext({ Blob, Uint8Array, Array });
  vm.runInContext(`${consts}\nasync ${grab("ttsPadTail")}\nthis.ttsPadTail = ttsPadTail;`, box);
  const aura = new Uint8Array(7344); aura.set([0xFF, 0xF3, 0x64, 0xC4]);           // the voice's real header: MPEG-2 L3, 48 kbps, 24 kHz, mono
  const out = new Uint8Array(await (await box.ttsPadTail(new Blob([aura], { type: "audio/mpeg" }))).arrayBuffer());
  assert.equal(out.length, 7344 + 13 * 144);                                        // 13 frames x 24 ms = 0.31 s
  assert.deepEqual([...out.slice(7344, 7348)], [0xFF, 0xF3, 0x64, 0xC4]);
  assert.ok(out.slice(7348, 7344 + 144).every(x => x === 0));
  const m1 = new Uint8Array(5000); m1.set([0xFF, 0xFB, 0x92, 0x64]);               // MPEG-1 L3 128 kbps 44.1 kHz stereo-ish header
  const o1 = new Uint8Array(await (await box.ttsPadTail(new Blob([m1]))).arrayBuffer());
  assert.equal((o1.length - 5000) % 417, 0); assert.ok(o1.length > 5000);
  for (const odd of [new Uint8Array([0x49, 0x44, 0x33, 3, 0]), new Uint8Array([0x4F, 0x67, 0x67, 0x53]), new Uint8Array(0)]) {
    const b = new Blob([odd]); assert.equal(await box.ttsPadTail(b), b);              // ID3 / Ogg / empty: untouched
  }
});

console.log(`\n${passed} passed${process.exitCode ? ", some FAILED" : ""}`);
