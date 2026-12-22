// POST /push/run|subscribe|activity|settings|test|unsubscribe — guests allowed: the FCM token is the device id
import { Hono } from "#hono";
import type { AppEnv, Ctx } from "../../core/http/context.ts";
import { badRequest } from "../../core/http/errors.ts";
import { bearerOf, readObject, type JsonObject } from "../../core/http/request.ts";
import { json } from "../../core/http/respond.ts";
import { isTimeZone } from "./schedule.ts";

const isMinute = (m: unknown): m is number => Number.isInteger(m) && (m as number) >= 0 && (m as number) < 1440;
const isDay = (d: unknown): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
const streakOf = (v: unknown) => Math.max(0, Math.min(10000, Math.trunc(Number(v)) || 0));
const originOf = (c: Ctx) => new URL(c.req.url).origin;

interface Body extends JsonObject { token: string }
async function body(c: Ctx): Promise<Body> {
  const o = await readObject(c.req.raw, "bad_token");
  if (typeof o.token !== "string" || o.token.length < 20 || o.token.length > 4096) throw badRequest("bad_token");
  return o as Body;
}
/** null = learn the time from practice */
function remindMinute(o: Body): number | null {
  if (o.remindMin == null) return null;
  if (!isMinute(o.remindMin)) throw badRequest("bad_body");
  return o.remindMin;
}
async function known(c: Ctx) {
  const o = await body(c);
  return { o, dev: await c.var.services.notifications.device(o.token) };
}

export const notificationRoutes = () => new Hono<AppEnv>()
  .post("/run", async c => json(await c.var.services.notifications.runDue(originOf(c))))
  .post("/subscribe", async c => {
    const o = await body(c), { identity, notifications } = c.var.services;
    if (!isTimeZone(o.tz) || !(o.lastActiveDay == null || isDay(o.lastActiveDay))) throw badRequest("bad_body");
    const sub = { token: o.token, tz: o.tz, remindMin: remindMinute(o), streak: streakOf(o.streak), lastActiveDay: o.lastActiveDay || null };
    await notifications.subscribe(sub, (await identity.userOrNull(bearerOf(c.req.raw)))?.uid ?? null);
    return json({ ok: true });
  })
  .post("/activity", async c => {
    const { o, dev } = await known(c);
    if (!isDay(o.day) || !isMinute(o.min)) throw badRequest("bad_body");
    await c.var.services.notifications.activity(dev, o.day, o.min, streakOf(o.streak));
    return json({ ok: true });
  })
  .post("/settings", async c => {
    const { o, dev } = await known(c);
    await c.var.services.notifications.settings(dev, !!o.enabled, remindMinute(o));
    return json({ ok: true });
  })
  .post("/test", async c => json(await c.var.services.notifications.sendTest((await known(c)).dev, originOf(c))))
  .post("/unsubscribe", async c => { await c.var.services.notifications.unsubscribe((await known(c)).dev); return json({ ok: true }); });
