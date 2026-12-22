// First our own recording of the sentence (recordings.service.ts), then the AI company's clip.
// Lookup order for each: edge cache (per data center) → bucket (optional) → permanent store; last, the AI makes it. A clip made by AI is written to
// every layer, so the next user anywhere never costs the AI allowance again.
import { isQuota, type TextToSpeech } from "../../core/ai/ports.ts";
import type { BucketBinding } from "../../core/env.ts";
import type { Later } from "../../core/http/context.ts";
import type { EdgeCache } from "../../core/http/edgeCache.ts";
import { HttpError } from "../../core/http/errors.ts";
import type { GeneratedService } from "../generated/index.ts";
import { recordedKeys } from "./recordings.service.ts";
import { clipKeys, type ClipKeys } from "./tts.text.ts";

const MIN_BYTES = 200;                                       // smaller than this is a broken clip
const YEAR = 31536000;
export interface TtsDeps { speech: TextToSpeech; bucket: BucketBinding | null; store: GeneratedService; voice: string }
export interface TtsCall { origin: string; text: string; cache: EdgeCache | null; readCache: boolean; later: Later }

const clip = (bytes: Uint8Array, source: string) => new Response(bytes as Uint8Array<ArrayBuffer>, { headers: {
  "content-type": "audio/mpeg", "cache-control": `public, max-age=${YEAR}, immutable`, "x-tts": source } });

export const ttsService = ({ speech, bucket, store, voice }: TtsDeps) => {
  async function generate(text: string): Promise<Uint8Array> {
    if (!speech.synthesize) throw new HttpError(503, "tts_unavailable");
    let bytes: Uint8Array;
    try { bytes = await speech.synthesize(text, voice); }
    catch (e) { throw isQuota(e) ? new HttpError(503, "ai_quota") : new HttpError(502, "tts_failed"); }
    if (bytes.byteLength < MIN_BYTES) throw new HttpError(502, "tts_empty");
    return bytes;
  }
  async function saved(key: ClipKeys): Promise<{ bytes: Uint8Array; source: string } | null> {
    const object = bucket ? await bucket.get(key.bucket).catch(() => null) : null;
    if (object) return { bytes: new Uint8Array(await object.arrayBuffer()), source: "r2" };
    const stored = await store.get(key.store);
    return stored && stored.byteLength >= MIN_BYTES ? { bytes: stored, source: "db" } : null;
  }
  return {
    /** can a clip that is not stored yet be made? */
    available: (): boolean => !!speech.synthesize,
    async speak({ origin, text, cache, readCache, later }: TtsCall): Promise<Response> {
      const key = await clipKeys(origin, speech.model, voice, text);
      const toEdge = (k: ClipKeys, bytes: Uint8Array) => { if (cache) later(cache.put(k.edge, clip(bytes, "edge"))); };
      for (const k of [await recordedKeys(origin, text), key]) {
        const hit = cache && readCache ? await cache.match(k.edge).catch(() => undefined) : undefined;
        if (hit) { const res = new Response(hit.body, hit); res.headers.set("x-tts", "hit"); return res; }
        const known = await saved(k);
        if (known) { toEdge(k, known.bytes); return clip(known.bytes, known.source); }
      }
      const bytes = await generate(text);
      toEdge(key, bytes);
      if (bucket) later(bucket.put(key.bucket, bytes, { httpMetadata: { contentType: "audio/mpeg" } }));
      later(store.put(key.store, "tts", bytes));
      return clip(bytes, "ai");
    },
  };
};
export type TtsService = ReturnType<typeof ttsService>;
