// Reading requests safely.
import { badRequest, HttpError } from "./errors.ts";

export const bearerOf = (request: Request): string =>
  (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();

export type JsonObject = Record<string, unknown>;
export const isObject = (v: unknown): v is JsonObject => !!v && typeof v === "object" && !Array.isArray(v);

/** the body as JSON; refuses bodies over maxChars (413) and broken JSON (400) */
export async function readJson(request: Request, maxChars = Infinity, tooLarge = "too_large"): Promise<unknown> {
  const text = await request.text();
  if (text.length > maxChars) throw new HttpError(413, tooLarge);
  try { return JSON.parse(text); } catch { throw badRequest("bad_json"); }
}
export async function readObject(request: Request, code: string): Promise<JsonObject> {
  const o = await readJson(request);
  if (!isObject(o)) throw badRequest(code);
  return o;
}
/** browsers mark other sites' requests "cross-site"; our own pages and native apps do not */
export function refuseCrossSite(request: Request): void {
  if (request.headers.get("sec-fetch-site") === "cross-site") throw new HttpError(403, "forbidden");
}
