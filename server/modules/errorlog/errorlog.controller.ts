// POST /log — the browser's error reports: {events:[{code, msg, stack, page, n, at, dev, ver}], token?}.
// Anyone may report (guests too); a valid sign-in token adds the uid. Answers 204 either way.
import { Hono } from "#hono";
import { laterOf, type AppEnv, type Ctx } from "../../core/http/context.ts";
import { bearerOf, isObject } from "../../core/http/request.ts";

const MAX_BODY = 64 * 1024;

async function record(c: Ctx): Promise<void> {
  const text = await c.req.text();
  if (text.length > MAX_BODY) return;
  const body: unknown = JSON.parse(text);
  if (!isObject(body) || !Array.isArray(body.events)) return;
  const { identity, errorlog } = c.var.services;
  const token = bearerOf(c.req.raw) || (typeof body.token === "string" ? body.token : "");
  const uid = (await identity.userOrNull(token))?.uid ?? null;
  const ua = (c.req.header("user-agent") ?? "").slice(0, 200);
  laterOf(c)(errorlog.log(body.events.map(e => ({ ...(e as object), ua })), "client", uid));
}

export const errorlogRoutes = () => new Hono<AppEnv>().post("/", async c => {
  try { await record(c); } catch { /* a broken report is dropped */ }
  return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
});
