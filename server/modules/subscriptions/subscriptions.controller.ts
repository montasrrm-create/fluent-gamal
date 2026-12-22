// GET /me/subscription — plan and history of the signed-in user
import { Hono } from "#hono";
import type { AppEnv } from "../../core/http/context.ts";
import { HttpError } from "../../core/http/errors.ts";
import { bearerOf } from "../../core/http/request.ts";
import { json } from "../../core/http/respond.ts";

export const subscriptionRoutes = () => new Hono<AppEnv>()
  .get("/subscription", async c => {
    const { identity, subscriptions } = c.var.services;
    return json(await subscriptions.overview(await identity.requireUser(bearerOf(c.req.raw))));
  })
  .all("/subscription", () => { throw new HttpError(405, "method_not_allowed"); });
