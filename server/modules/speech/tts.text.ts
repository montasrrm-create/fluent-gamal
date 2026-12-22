// The text of a clip: cleaned, checked and turned into a cache key. The browser cleans the same way (src/services/audio/text.ts).
import { sha256hex } from "../../core/crypto/encoding.ts";
import { badRequest, HttpError } from "../../core/http/errors.ts";

export const TTS_VERSION = "v1";                 // bump to regenerate every clip (new voice, model or settings)
export const TTS_MODEL = "@cf/deepgram/aura-2-en";
export const TTS_VOICE = "harmonia";             // en-US, "empathetic, clear, calm, confident"
const VOICES = ["harmonia", "hera", "thalia", "asteria", "luna", "athena", "cora", "vesta", "callista", "helena", "apollo", "arcas", "aries", "orion"];
export const MAX_CHARS = 400;
const ALLOWED = /^[A-Za-z0-9À-ÿ .,!?;:'"()&%$#+=/-]+$/;

export const voiceOf = (wanted?: string): string => wanted && VOICES.includes(wanted) ? wanted : TTS_VOICE;

export function normalizeText(raw: unknown): string {
  return String(raw ?? "")
    .replace(/[[\]]|\|[^\]]*/g, "")               // lesson markup: [word|key]
    .replace(/[‘’ʼ`´]/g, "'").replace(/[“”«»]/g, '"')
    .replace(/[–—]/g, " - ").replace(/…/g, "...")
    .replace(/\s+/g, " ").trim();
}
/** the speakable text, or a refusal the browser answers with its own voice */
export function speakable(raw: string | null | undefined): string {
  const text = normalizeText(raw);
  if (!text) throw badRequest("missing_text");
  if (text.length > MAX_CHARS) throw new HttpError(413, "too_long");
  if (!/[A-Za-z]/.test(text) || !ALLOWED.test(text)) throw badRequest("not_english");
  return text;
}
export interface ClipKeys { edge: string; bucket: string; store: string }
/** the model has no speed setting, so "slow" is done by the player on the same clip: the speed part is always "1" */
export async function clipKeys(origin: string, voice: string, text: string): Promise<ClipKeys> {
  const hex = await sha256hex([TTS_VERSION, TTS_MODEL, voice, "1", text].join("|"));
  return { edge: `${origin}/api/tts/__cache/${TTS_VERSION}/${hex}.mp3`, bucket: `tts/${TTS_VERSION}/${voice}/1/${hex}.mp3`, store: `tts/${TTS_VERSION}/${hex}` };
}
