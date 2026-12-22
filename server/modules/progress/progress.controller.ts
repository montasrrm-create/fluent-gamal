// GET /progress (once per session after sign-in) · PUT /progress (batched, every ~30s while something changed)
import { Hono } from "#hono";
import type { AppEnv } from "../../core/http/context.ts";
import { badRequest } from "../../core/http/errors.ts";
import { bearerOf, isObject, readJson } from "../../core/http/request.ts";
import { json } from "../../core/http/respond.ts";
import { MAX_PROGRESS } from "./progress.service.ts";

export const progressRoutes = () => new Hono<AppEnv>()
  .get("/", async c => {
    const { identity, progress } = c.var.services;
    const user = await identity.requireUser(bearerOf(c.req.raw));
    await identity.recordVisit(user);
    return json(await progress.load(user.uid));
  })
  .put("/", async c => {
    const { identity, progress } = c.var.services;
    const user = await identity.requireUser(bearerOf(c.req.raw));
    const body = await readJson(c.req.raw, MAX_PROGRESS);
    if (!isObject(body) || !isObject(body.data)) throw badRequest("bad_body");
    await progress.save(user.uid, body.data);
    return json({ ok: true });
  });
