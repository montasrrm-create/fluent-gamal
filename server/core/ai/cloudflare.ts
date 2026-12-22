// Cloudflare Workers AI: every model name and every input and output shape of this company is here and nowhere else.
import { base64, fromBase64 } from "../crypto/encoding.ts";
import type { AiBinding } from "../env.ts";
import { AiFailure, isQuota, type AiProvider, type SpeechToText, type TextModel, type TextToSpeech } from "./ports.ts";

export const STT_MODELS = ["@cf/openai/whisper-large-v3-turbo", "@cf/openai/whisper"];
export const TTS_MODEL = "@cf/deepgram/aura-2-en";          // stored clips are keyed by it: changing it regenerates them all
export const TTS_VOICE = "harmonia";                        // en-US, "empathetic, clear, calm, confident"
const VOICES = ["harmonia", "hera", "thalia", "asteria", "luna", "athena", "cora", "vesta", "callista", "helena", "apollo", "arcas", "aries", "orion"];
// Compared 2026-12-10: llama-3.3-70b states the rules most accurately.
export const TEXT_MODELS = ["@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/mistralai/mistral-small-3.1-24b-instruct", "@cf/meta/llama-3.1-8b-instruct-fast"];

const sttInput = (model: string, audio: Uint8Array): Record<string, unknown> => model.includes("turbo")
  ? { audio: base64(audio), language: "en", task: "transcribe", vad_filter: true } : { audio: [...audio] };

const speechToText = (ai: AiBinding): SpeechToText => ({
  async transcribe(audio) {
    const detail: string[] = [], errors: unknown[] = [];
    for (const model of STT_MODELS) {
      try {
        const r = await ai.run(model, sttInput(model, audio)) as { text?: unknown } | null;
        if (typeof r?.text === "string") return { text: r.text, model };
        detail.push(`${model}: no text`);
      } catch (e) { errors.push(e); detail.push(`${model}: ${String((e as Error | null)?.message ?? e).slice(0, 120)}`); }
    }
    throw new AiFailure("speech to text failed", errors.length === STT_MODELS.length && errors.every(isQuota), detail);
  },
});

/** Aura returns a stream; accept the other shapes too */
async function audioBytes(out: unknown): Promise<Uint8Array> {
  if (out instanceof Response) { if (!out.ok) throw new Error("ai_http_" + out.status); return new Uint8Array(await out.arrayBuffer()); }
  if (out instanceof ReadableStream) return new Uint8Array(await new Response(out).arrayBuffer());
  if (out instanceof ArrayBuffer) return new Uint8Array(out);
  if (ArrayBuffer.isView(out)) return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
  const audio = (out as { audio?: unknown } | null)?.audio;
  if (typeof audio === "string") return fromBase64(audio);
  throw new Error("ai_bad_output");
}
const textToSpeech = (ai: AiBinding | null): TextToSpeech => ({
  model: TTS_MODEL,
  voiceOf: wanted => wanted && VOICES.includes(wanted) ? wanted : TTS_VOICE,
  synthesize: ai && (async (text, voice) => audioBytes(await ai.run(TTS_MODEL, { text, speaker: voice, encoding: "mp3" }))),
});

const textModel = (ai: AiBinding, preferred?: string): TextModel => ({
  models: [...new Set([preferred, ...TEXT_MODELS].filter(m => !!m))] as string[],
  accepts: model => /^@cf\/[\w./-]+$/.test(model),
  complete: (model, messages, { maxTokens, temperature }) => ai.run(model, { messages, max_tokens: maxTokens, temperature }),
});

/** `ai` is null where there is no Workers AI binding: nothing new is generated */
export const cloudflareAi = (ai: AiBinding | null, settings: { textModel?: string } = {}): AiProvider => ({
  stt: ai && speechToText(ai), tts: textToSpeech(ai), text: ai && textModel(ai, settings.textModel),
});
