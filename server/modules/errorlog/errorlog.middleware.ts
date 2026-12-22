// Around every request: exceptions become 500 {error:"server_error"} and are logged; every 4xx/5xx answer is logged with its code,
// except answers that are the product working as designed.
import type { MiddlewareHandler } from "#hono";
import { laterOf, type AppEnv } from "../../core/http/context.ts";
import { HttpError } from "../../core/http/errors.ts";
import { isObject } from "../../core/http/request.ts";

/** a guest asked for their plan, a free user opened a Pro item, AI is switched off on purpose */
const NORMAL = new Set(["sign_in", "pro_required", "ai_off"]);
/** the free voice allowance ran out: the app speaks with the device voice and reports it once per learner itself */
const isNormal = (code: string, where: string) => NORMAL.has(code) || (code === "ai_quota" && where === "GET /api/tts");

async function describe(res: Response): Promise<{ code: string; msg: string | null }> {
  const fallback = { code: `http_${res.status}`, msg: null };
  try {
    const body: unknown = await res.clone().json();
    if (!isObject(body)) return fallback;
    const detail = body.detail ? (typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail)) : null;
    return { code: typeof body.error === "string" ? body.error : fallback.code, msg: detail };
  } catch { return fallback; }
}

/** /mcp/<admin key> carries a secret: it never reaches the log */
const loggedPath = ({ pathname }: URL) => pathname.startsWith("/mcp/") ? "/mcp/*" : pathname;

export const errorLogging = (): MiddlewareHandler<AppEnv> => async (c, next) => {
  await next();
  const url = new URL(c.req.url), where = `${c.req.method} ${loggedPath(url)}`, ua = c.req.header("user-agent");
  const { errorlog } = c.var.services, later = laterOf(c);
  const save = (code: string, msg: string, stack?: string) => later(errorlog.log([{ code, msg, page: where, stack, ua, ver: "server" }], "server"));
  if (c.error && !(c.error instanceof HttpError)) { save("server_exception", c.error.message || String(c.error), c.error.stack); return; }
  if (c.res.status < 400 || url.pathname.endsWith("/log")) return;
  const { code, msg } = await describe(c.res);
  if (!isNormal(code, where)) save(`server_${code}`, `${msg ? msg + " " : ""}(HTTP ${c.res.status})`);
};
