// The learner's spoken English → text (Whisper). Nothing is stored: every recording is unique and private.
import { isQuota, type Ai } from "../../core/ai/ai.ts";
import { base64 } from "../../core/crypto/encoding.ts";
import { HttpError } from "../../core/http/errors.ts";

export const STT_MODELS = ["@cf/openai/whisper-large-v3-turbo", "@cf/openai/whisper"];
export const MAX_BYTES = 3_000_000;        // ~3 min of opus, far above the 60 s the client allows
const MIN_BYTES = 800;                     // smaller than this is a header with no sound
/** Whisper's well-known inventions on silence or noise: never shown as the learner's words */
const PHANTOM = /^(?:thank you(?: very much)?|thanks(?: for watching)?|you|bye|okay|\.+|subtitles? by .*|please subscribe.*)[.!]?$/i;

export function cleanText(raw: unknown): string {
  const t = String(raw ?? "").replace(/\s+/g, " ").trim();
  return PHANTOM.test(t) ? "" : t;
}
const inputFor = (model: string, audio: Uint8Array): Record<string, unknown> => model.includes("turbo")
  ? { audio: base64(audio), language: "en", task: "transcribe", vad_filter: true } : { audio: [...audio] };

export const sttService = (ai: Ai) => ({
  available: (): boolean => ai.enabled && !!ai.run,
  assertAvailable(): void {
    if (!ai.enabled) throw new HttpError(503, "ai_off");
    if (!ai.run) throw new HttpError(503, "no_ai");
  },
  async transcribe(audio: Uint8Array): Promise<{ text: string; model?: string }> {
    if (audio.byteLength > MAX_BYTES) throw new HttpError(413, "too_long");
    if (audio.byteLength < MIN_BYTES || !ai.run) return { text: "" };
    const detail: string[] = [], errors: unknown[] = [];
    for (const model of STT_MODELS) {
      try {
        const r = await ai.run(model, inputFor(model, audio)) as { text?: unknown } | null;
        if (typeof r?.text === "string") return { text: cleanText(r.text), model };
        detail.push(`${model}: no text`);
      } catch (e) { errors.push(e); detail.push(`${model}: ${String((e as Error | null)?.message ?? e).slice(0, 120)}`); }
    }
    if (errors.length === STT_MODELS.length && errors.every(isQuota)) throw new HttpError(503, "ai_quota", { detail });
    throw new HttpError(502, "stt_failed", { detail });
  },
});
export type SttService = ReturnType<typeof sttService>;
