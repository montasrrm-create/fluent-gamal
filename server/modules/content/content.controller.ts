// GET /content/catalog   published items (metadata) + created tracks (public, short cache)
// GET /content/me        {plan, ends_at} of the signed-in user
// GET /content/item/:id  full data if published AND (free OR the caller is Pro); an admin key (x-admin-key) also sees drafts
import { Hono } from "#hono";
import type { AppEnv } from "../../core/http/context.ts";
import { HttpError, notFound } from "../../core/http/errors.ts";
import { bearerOf } from "../../core/http/request.ts";
import { json, PUBLIC_MINUTE } from "../../core/http/respond.ts";

export const contentRoutes = () => new Hono<AppEnv>()
  .use(async (c, next) => { if (c.req.method !== "GET") throw new HttpError(405, "method_not_allowed"); await next(); })
  .get("/catalog", async c => json(await c.var.services.reading.catalog(), 200, PUBLIC_MINUTE))
  .get("/me", async c => {
    const { identity, subscriptions } = c.var.services, user = await identity.userOrNull(bearerOf(c.req.raw));
    if (!user) throw new HttpError(401, "sign_in", { reason: "Sign in to see your plan." });
    const { plan, ends_at } = await subscriptions.planOf(user);
    return json({ plan, ends_at });
  })
  .get("/item/:id", async c => {
    const { identity, reading } = c.var.services, id = c.req.param("id"), key = c.req.header("x-admin-key");
    if (!/^[a-z0-9-]{3,80}$/.test(id)) throw notFound();
    const { body, isPublic } = await reading.item(id, { user: () => identity.userOrNull(bearerOf(c.req.raw)), isAdmin: !!key && await identity.isAdminKey(key) });
    return json(body, 200, isPublic ? PUBLIC_MINUTE : {});
  });
