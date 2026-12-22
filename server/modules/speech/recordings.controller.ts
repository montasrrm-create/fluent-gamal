// For our own voice job only (an admin key, or the token GitHub signs for the job):
// GET /recordings/texts/:id → {texts}   ·   POST /recordings/missing {clips, own} → {missing}   ·   PUT /recordings/clip?text=… (mp3)
import { Hono } from "#hono";
import type { AppEnv } from "../../core/http/context.ts";
import { HttpError, unauthorized } from "../../core/http/errors.ts";
import { bearerOf, readObject } from "../../core/http/request.ts";
import { json } from "../../core/http/respond.ts";
import { MAX_BYTES } from "./recordings.service.ts";

export const recordingRoutes = () => new Hono<AppEnv>()
  .use(async (c, next) => {
    const { identity } = c.var.services, key = c.req.header("x-admin-key"), token = bearerOf(c.req.raw);
    if (!(key ? await identity.isAdminKey(key) : token !== "" && await identity.isOurJob(token))) throw unauthorized();
    await next();
  })
  .get("/texts/:id", async c => json({ texts: await c.var.services.recordings.texts(c.req.param("id")) }))
  .post("/missing", async c => {
    const { clips, own } = await readObject(c.req.raw, "bad_clips");
    return json({ missing: await c.var.services.recordings.missing(clips, own === true) });
  })
  .put("/clip", async c => {
    if (Number(c.req.header("content-length")) > MAX_BYTES) throw new HttpError(413, "too_long");
    await c.var.services.recordings.save(c.req.query("text"), new Uint8Array(await c.req.arrayBuffer()));
    return json({ ok: true });
  });
