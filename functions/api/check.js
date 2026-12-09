// POST /api/check — AI feedback on a translation or a mission answer (more specific than [[path]].js, so it wins the route).
import { handleCheck } from "../_lib/check.js";

export const onRequestPost = ctx => handleCheck(ctx.request, ctx.env, { waitUntil: p => ctx.waitUntil(p) });
