// GET /api/tts?text=...&slow=1 — natural voice for lesson audio (more specific than [[path]].js, so it wins the route).
import { handleTts } from "../_lib/tts.js";

export const onRequestGet = ctx => handleTts(ctx.request, ctx.env, { waitUntil: p => ctx.waitUntil(p) });
