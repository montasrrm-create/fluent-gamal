// The learner's spoken English → text. Nothing is stored: every recording is unique and private.
import { AiFailure, isQuota, type SpeechToText } from "../../core/ai/ports.ts";
import { HttpError } from "../../core/http/errors.ts";

export const MAX_BYTES = 3_000_000;        // ~3 min of opus, far above the 60 s the client allows
const MIN_BYTES = 800;                     // smaller than this is a header with no sound
/** Whisper's well-known inventions on silence or noise: never shown as the learner's words */
const PHANTOM = /^(?:thank you(?: very much)?|thanks(?: for watching)?|you|bye|okay|\.+|subtitles? by .*|please subscribe.*)[.!]?$/i;

export function cleanText(raw: unknown): string {
  const t = String(raw ?? "").replace(/\s+/g, " ").trim();
  return PHANTOM.test(t) ? "" : t;
}
const failure = (e: unknown): HttpError => {
  const detail = e instanceof AiFailure ? e.detail : [String((e as Error | null)?.message ?? e).slice(0, 120)];
  return isQuota(e) ? new HttpError(503, "ai_quota", { detail }) : new HttpError(502, "stt_failed", { detail });
};

/** `enabled` = the owner's AI switch; `speech` = null when no company is connected */
export const sttService = (enabled: boolean, speech: SpeechToText | null) => ({
  available: (): boolean => enabled && !!speech,
  assertAvailable(): void {
    if (!enabled) throw new HttpError(503, "ai_off");
    if (!speech) throw new HttpError(503, "no_ai");
  },
  async transcribe(audio: Uint8Array): Promise<{ text: string; model?: string }> {
    if (audio.byteLength > MAX_BYTES) throw new HttpError(413, "too_long");
    if (audio.byteLength < MIN_BYTES || !speech) return { text: "" };
    const heard = await speech.transcribe(audio).catch(e => { throw failure(e); });
    return { text: cleanText(heard.text), model: heard.model };
  },
});
export type SttService = ReturnType<typeof sttService>;
