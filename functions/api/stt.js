// POST /api/stt — body: recorded audio (audio/webm, audio/mp4, audio/ogg, audio/wav…) → {text} (more specific than [[path]].js, so it wins the route).
import { handleStt } from "../_lib/stt.js";

export const onRequestPost = ctx => handleStt(ctx.request, ctx.env);
