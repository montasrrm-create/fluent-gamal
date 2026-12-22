// Lookup order: edge cache (per data center) → bucket (optional) → permanent store → AI. A clip made by AI is written to
// every layer, so the next user anywhere never costs the AI allowance again.
import { isQuota, type RunModel } from "../../core/ai/ai.ts";
import { fromBase64 } from "../../core/crypto/encoding.ts";
import type { BucketBinding } from "../../core/env.ts";
import type { Later } from "../../core/http/context.ts";
import type { EdgeCache } from "../../core/http/edgeCache.ts";
import { HttpError } from "../../core/http/errors.ts";
import type { GeneratedService } from "../generated/index.ts";
import { clipKeys, TTS_MODEL, type ClipKeys } from "./tts.text.ts";

const MIN_BYTES = 200;                                       // smaller than this is a broken clip
const YEAR = 31536000;
export interface TtsDeps { run: RunModel | null; bucket: BucketBinding | null; store: GeneratedService; voice: string }
export interface TtsCall { origin: string; text: string; cache: EdgeCache | null; readCache: boolean; later: Later }

const clip = (bytes: Uint8Array, source: string) => new Response(bytes as Uint8Array<ArrayBuffer>, { headers: {
  "content-type": "audio/mpeg", "cache-control": `public, max-age=${YEAR}, immutable`, "x-tts": source } });

/** Workers AI returns a stream for Aura; accept the other shapes too */
async function toBytes(out: unknown): Promise<Uint8Array> {
  if (out instanceof Response) { if (!out.ok) throw new Error("ai_http_" + out.status); return new Uint8Array(await out.arrayBuffer()); }
  if (out instanceof ReadableStream) return new Uint8Array(await new Response(out).arrayBuffer());
  if (out instanceof ArrayBuffer) return new Uint8Array(out);
  if (ArrayBuffer.isView(out)) return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
  const audio = (out as { audio?: unknown } | null)?.audio;
  if (typeof audio === "string") return fromBase64(audio);
  throw new Error("ai_bad_output");
}

export const ttsService = ({ run, bucket, store, voice }: TtsDeps) => {
  async function generate(text: string): Promise<Uint8Array> {
    if (!run) throw new HttpError(503, "tts_unavailable");
    let bytes: Uint8Array;
    try { bytes = await toBytes(await run(TTS_MODEL, { text, speaker: voice, encoding: "mp3" })); }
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
    async speak({ origin, text, cache, readCache, later }: TtsCall): Promise<Response> {
      const key = await clipKeys(origin, voice, text);
      const hit = cache && readCache ? await cache.match(key.edge).catch(() => undefined) : undefined;
      if (hit) { const res = new Response(hit.body, hit); res.headers.set("x-tts", "hit"); return res; }
      const toEdge = (bytes: Uint8Array) => { if (cache) later(cache.put(key.edge, clip(bytes, "edge"))); };
      const known = await saved(key);
      if (known) { toEdge(known.bytes); return clip(known.bytes, known.source); }
      const bytes = await generate(text);
      toEdge(bytes);
      if (bucket) later(bucket.put(key.bucket, bytes, { httpMetadata: { contentType: "audio/mpeg" } }));
      later(store.put(key.store, "tts", bytes));
      return clip(bytes, "ai");
    },
  };
};
export type TtsService = ReturnType<typeof ttsService>;
