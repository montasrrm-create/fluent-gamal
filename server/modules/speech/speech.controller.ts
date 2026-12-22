// GET /tts?text=…  → audio/mpeg   ·   POST /stt (recorded audio) → {text}
// Any refusal tells the client to fall back to the device's own voice or recogniser.
import { Hono } from "#hono";
import { laterOf, type AppEnv } from "../../core/http/context.ts";
import { platformCache, skipsEdge } from "../../core/http/edgeCache.ts";
import { HttpError } from "../../core/http/errors.ts";
import { refuseCrossSite } from "../../core/http/request.ts";
import { json } from "../../core/http/respond.ts";
import { MAX_BYTES } from "./stt.service.ts";
import { speakable } from "./tts.text.ts";

const AUDIO = /^audio\/(webm|ogg|mp4|mpeg|mp3|wav|x-wav|wave|aac|x-m4a|m4a|3gpp)\b/;

export const ttsRoutes = () => new Hono<AppEnv>().get("/", c => {
  const request = c.req.raw;
  refuseCrossSite(request);
  return c.var.services.tts.speak({ origin: new URL(request.url).origin, text: speakable(c.req.query("text")),
    cache: platformCache(), readCache: !skipsEdge(request), later: laterOf(c) });
});

/** GET: may a recording be sent now? (asked before the learner speaks, so nobody talks for nothing) */
export const sttRoutes = () => new Hono<AppEnv>().get("/", c => json({ available: c.var.services.stt.available() })).post("/", async c => {
  const { stt } = c.var.services;
  stt.assertAvailable();
  if (!AUDIO.test((c.req.header("content-type") ?? "").toLowerCase())) throw new HttpError(415, "bad_type");
  if (Number(c.req.header("content-length")) > MAX_BYTES) throw new HttpError(413, "too_long");
  return json(await stt.transcribe(new Uint8Array(await c.req.arrayBuffer())));
});
