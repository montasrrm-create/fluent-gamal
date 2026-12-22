// POST /check {mode:"translate", ar, ref, answer, lvl} | {mode:"mission", q, hint, answer, lvl}
// Any refusal tells the client to show its offline fallback (the reference answer / "try later").
import { Hono } from "#hono";
import { laterOf, type AppEnv } from "../../core/http/context.ts";
import { isDevHost, platformCache, skipsEdge } from "../../core/http/edgeCache.ts";
import { isObject, readJson, refuseCrossSite } from "../../core/http/request.ts";
import { json } from "../../core/http/respond.ts";
import { readAnswer } from "./answer.ts";

const MAX_BODY = 4000;
/** dev hosts may name a model; the service checks that the provider knows such a name */
const wantedModel = (body: unknown, url: string): string | null =>
  isDevHost(url) && isObject(body) && typeof body.model === "string" ? body.model : null;

export const feedbackRoutes = () => new Hono<AppEnv>().post("/", async c => {
  const request = c.req.raw;
  refuseCrossSite(request);
  const body = await readJson(request, MAX_BODY, "too_long");
  return json(await c.var.services.feedback.check(readAnswer(body), { origin: new URL(request.url).origin, cache: platformCache(),
    readCache: !skipsEdge(request), later: laterOf(c), wanted: wantedModel(body, request.url) }));
});
