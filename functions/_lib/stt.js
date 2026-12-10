import { isQuota } from "./ai-errors.js";
// Speech-to-text for /api/stt: the learner's spoken English -> text, with Workers AI Whisper.
// The mic button (js/common.js micButton) records with MediaRecorder and sends the audio here when the browser has no
// working speech engine (Android phones without Google's speech service, Firefox, some iPhones), and every few seconds
// while recording, so the learner sees their words appear even then.
// No caching: every recording is unique. Size is capped; the model is told the language is English.
export const STT_MODELS = ["@cf/openai/whisper-large-v3-turbo", "@cf/openai/whisper"];
export const MAX_BYTES = 3_000_000;        // ~3 min of opus, far above the 60 s the client allows
export const MIN_BYTES = 800;              // smaller than this is a header with no sound
const TYPES = /^audio\/(webm|ogg|mp4|mpeg|mp3|wav|x-wav|wave|aac|x-m4a|m4a|3gpp)\b/;

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

function b64(buf) {
  const u = new Uint8Array(buf); let s = "";
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}
/** Whisper's well-known inventions on silence / noise: never shown as the learner's words */
export const PHANTOM = /^(?:thank you(?: very much)?|thanks(?: for watching)?|you|bye|okay|\.+|subtitles? by .*|please subscribe.*)[.!]?$/i;
export function cleanText(t) {
  t = String(t ?? "").replace(/\s+/g, " ").trim();
  return PHANTOM.test(t) ? "" : t;
}

export async function handleStt(request, env) {
  // AI off for learners until there is revenue (Gamal 2026-12-10): the app uses the browser's own speech engine
  if (env.AI_FEATURES !== "on") return json({ error: "ai_off" }, 503);
  if (!env.AI) return json({ error: "no_ai" }, 503);
  const type = (request.headers.get("content-type") || "").toLowerCase();
  if (!TYPES.test(type)) return json({ error: "bad_type" }, 415);
  if (+request.headers.get("content-length") > MAX_BYTES) return json({ error: "too_long" }, 413);
  const buf = await request.arrayBuffer();
  if (buf.byteLength > MAX_BYTES) return json({ error: "too_long" }, 413);
  if (buf.byteLength < MIN_BYTES) return json({ text: "" });
  const tries = [], errs = [];
  for (const model of STT_MODELS) {
    try {
      const input = model.includes("turbo") ? { audio: b64(buf), language: "en", task: "transcribe", vad_filter: true }
                                            : { audio: [...new Uint8Array(buf)] };
      const r = await env.AI.run(model, input);
      if (r && typeof r.text === "string") return json({ text: cleanText(r.text), model });
      tries.push(model + ": no text");
    } catch (e) { errs.push(e); tries.push(model + ": " + String(e && e.message || e).slice(0, 120)); }
  }
  if (errs.length === STT_MODELS.length && errs.every(isQuota)) return json({ error: "ai_quota", detail: tries }, 503);
  return json({ error: "stt_failed", detail: tries }, 502);
}
