import { isQuota } from "./ai-errors.js";
// Text-to-speech for /api/tts: Workers AI (Deepgram Aura-2) -> MP3, made ONCE per (version, model, voice, text) for all users:
// saved permanently in D1 (functions/_lib/store.js), with the edge cache as a fast per-data-center copy in front.
import { storeGet, storePut } from "./store.js";
// Aura-2 has no speed parameter, so "slow" is done in the browser (playbackRate + preservesPitch) on the SAME audio:
// one cached file serves both speeds. If a future model supports speed, set SERVER_SPEED and the key splits by speed.
export const TTS_VERSION = "v1";                 // bump to regenerate every cached clip (new voice/model/settings)
export const TTS_MODEL = "@cf/deepgram/aura-2-en";
export const TTS_VOICE = "harmonia";             // en-US, "empathetic, clear, calm, confident" (Deepgram voice list)
export const VOICES = ["harmonia", "hera", "thalia", "asteria", "luna", "athena", "cora", "vesta", "callista", "helena", "apollo", "arcas", "aries", "orion"];
export const SERVER_SPEED = false;               // Aura-2 can't slow down server-side
export const MAX_CHARS = 400;
const YEAR = 31536000;

// Same cleanup the client does (js/common.js ttsClean) so both sides agree on the text.
export function normalizeText(raw) {
  return String(raw ?? "")
    .replace(/[\[\]]|\|[^\]]*/g, "")               // lesson markup: [word|key]
    .replace(/[‘’ʼ`´]/g, "'").replace(/[“”«»]/g, '"')
    .replace(/[–—]/g, " - ").replace(/…/g, "...")
    .replace(/\s+/g, " ").trim();
}
const ALLOWED = /^[A-Za-z0-9À-ÿ .,!?;:'"()&%$#+=\/\-]+$/;

/** Returns {text} or {error, status}. */
export function validate(raw) {
  if (raw == null || raw === "") return { error: "missing_text", status: 400 };
  const text = normalizeText(raw);
  if (!text) return { error: "missing_text", status: 400 };
  if (text.length > MAX_CHARS) return { error: "too_long", status: 413 };
  if (!/[A-Za-z]/.test(text) || !ALLOWED.test(text)) return { error: "not_english", status: 400 };
  return { text };
}

export async function cacheKey(origin, { voice, speed, text }) {
  const data = new TextEncoder().encode([TTS_VERSION, TTS_MODEL, voice, speed, text].join("|"));
  const hex = [...new Uint8Array(await crypto.subtle.digest("SHA-256", data))].map(b => b.toString(16).padStart(2, "0")).join("");
  return { url: `${origin}/api/tts/__cache/${TTS_VERSION}/${hex}.mp3`, r2: `tts/${TTS_VERSION}/${voice}/${speed}/${hex}.mp3`, db: `tts/${TTS_VERSION}/${hex}` };
}

// Workers AI returns a ReadableStream for Aura; accept the other shapes too (Response, bytes, {audio: base64}).
async function toBytes(out) {
  if (out instanceof Response) { if (!out.ok) throw new Error("ai_http_" + out.status); return new Uint8Array(await out.arrayBuffer()); }
  if (out instanceof ReadableStream) return new Uint8Array(await new Response(out).arrayBuffer());
  if (out instanceof ArrayBuffer) return new Uint8Array(out);
  if (ArrayBuffer.isView(out)) return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
  if (out && typeof out.audio === "string") return Uint8Array.from(atob(out.audio), c => c.charCodeAt(0));
  throw new Error("ai_bad_output");
}

const audioRes = (body, src) => new Response(body, { headers: {
  "content-type": "audio/mpeg", "cache-control": `public, max-age=${YEAR}, immutable`, "x-tts": src } });
const err = (error, status) => new Response(JSON.stringify({ error }), { status, headers: {
  "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

/**
 * GET /api/tts?text=...&slow=1
 * opts: { cache (Cache API object, default caches.default), waitUntil }
 * Lookup order: edge cache (per data center) -> R2 (optional env.TTS_BUCKET) -> D1 store (global, permanent) -> Workers AI.
 * A clip made by Workers AI is written to every layer, so the next user anywhere never costs the AI quota again.
 * Any non-200 tells the client to fall back to the browser voice.
 */
export async function handleTts(request, env, opts = {}) {
  const u = new URL(request.url);
  // cheap abuse guard: browsers mark other sites' requests "cross-site"; our own <audio>/fetch are same-origin
  if (request.headers.get("sec-fetch-site") === "cross-site") return err("forbidden", 403);
  const v = validate(u.searchParams.get("text"));
  if (v.error) return err(v.error, v.status);
  const slow = u.searchParams.get("slow") === "1";
  const voice = VOICES.includes(env.TTS_VOICE) ? env.TTS_VOICE : TTS_VOICE;
  const speed = SERVER_SPEED && slow ? "slow" : "1";
  const key = await cacheKey(u.origin, { voice, speed, text: v.text });
  const cache = opts.cache !== undefined ? opts.cache : (globalThis.caches && globalThis.caches.default) || null;
  const later = p => { const q = Promise.resolve(p).catch(() => {}); if (opts.waitUntil) opts.waitUntil(q); return q; };

  // dev previews only: "x-skip-edge: 1" ignores the edge copy, to prove the permanent D1 copy serves other data centers
  const skipEdge = /^dev\./.test(u.hostname) && request.headers.get("x-skip-edge") === "1";
  if (cache && !skipEdge) {
    const hit = await cache.match(key.url).catch(() => null);
    if (hit) { const r = new Response(hit.body, hit); r.headers.set("x-tts", "hit"); return r; }
  }
  const bucket = env.TTS_BUCKET;
  if (bucket) {
    const obj = await bucket.get(key.r2).catch(() => null);
    if (obj) {
      const bytes = new Uint8Array(await obj.arrayBuffer());
      if (cache) later(cache.put(key.url, audioRes(bytes, "edge")));
      return audioRes(bytes, "r2");
    }
  }
  const saved = await storeGet(env, key.db);
  if (saved && saved.byteLength >= 200) {
    if (cache) later(cache.put(key.url, audioRes(saved, "edge")));
    return audioRes(saved, "db");
  }
  if (!env.AI) return err("tts_unavailable", 503);

  let bytes;
  try {
    bytes = await toBytes(await env.AI.run(TTS_MODEL, { text: v.text, speaker: voice, encoding: "mp3" }));
  } catch (e) {
    return isQuota(e) ? err("ai_quota", 503) : err("tts_failed", 502);
  }
  if (!bytes || bytes.byteLength < 200) return err("tts_empty", 502);   // never cache a broken clip
  if (cache) later(cache.put(key.url, audioRes(bytes, "edge")));
  if (bucket) later(bucket.put(key.r2, bytes, { httpMetadata: { contentType: "audio/mpeg" } }));
  later(storePut(env, key.db, "tts", bytes));
  return audioRes(bytes, "ai");
}
