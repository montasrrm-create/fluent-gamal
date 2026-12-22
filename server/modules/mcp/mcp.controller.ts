// MCP over Streamable HTTP, stateless: POST only, answers with application/json.
// Auth = an admin key (only its SHA-256 is stored), given as Authorization: Bearer <key>, /mcp/<key> or /mcp?key=<key> (many chat apps accept only a URL)
import { Hono } from "#hono";
import type { AppEnv, Ctx } from "../../core/http/context.ts";
import { bearerOf } from "../../core/http/request.ts";
import { handleMessage, rpcError } from "./protocol.ts";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, GET, OPTIONS",
  "access-control-allow-headers": "content-type, authorization, accept, mcp-protocol-version, mcp-session-id, last-event-id",
  "access-control-expose-headers": "mcp-session-id, mcp-protocol-version",
  "access-control-max-age": "86400",
};
const reply = (body: unknown, status = 200, extra: Record<string, string> = {}): Response => new Response(body === null ? null : JSON.stringify(body), {
  status, headers: { ...CORS, "cache-control": "no-store", ...(body === null ? {} : { "content-type": "application/json" }), ...extra } });
const refuse = (status: number, code: number, message: string, extra?: Record<string, string>) => reply(rpcError(null, code, message), status, extra);

async function isOwner(c: Ctx): Promise<boolean> {
  const url = new URL(c.req.url), inPath = url.pathname.split("/").filter(Boolean).slice(1).at(-1);
  for (const key of new Set([bearerOf(c.req.raw), inPath, url.searchParams.get("key")])) if (key && await c.var.services.identity.isAdminKey(key)) return true;
  return false;
}
async function answer(c: Ctx): Promise<Response> {
  let body: unknown;
  try { body = await c.req.json(); } catch { return refuse(200, -32700, "Parse error"); }
  const ctx = { services: c.var.services, origin: new URL(c.req.url).origin };
  if (!Array.isArray(body)) { const out = await handleMessage(body, ctx); return out ? reply(out) : reply(null, 202); }
  if (!body.length) return refuse(200, -32600, "Invalid Request: empty batch");
  const out = (await Promise.all(body.map(m => handleMessage(m, ctx)))).filter(m => m !== null);
  return out.length ? reply(out) : reply(null, 202);
}
export const mcpRoutes = () => new Hono<AppEnv>().all("/*", async c => {
  if (c.req.method === "OPTIONS") return reply(null, 204);
  if (c.req.method !== "POST") return refuse(405, -32000, "Method not allowed: this server is stateless, use POST (no SSE stream).", { allow: "POST, OPTIONS" });
  if (!c.var.services.hasDatabase) return refuse(503, -32000, "Database not configured");
  if (!await isOwner(c)) return refuse(401, -32001, "Unauthorized: missing or wrong admin key. Use https://<host>/mcp/<key>, ?key=<key> or Authorization: Bearer <key>.");
  return answer(c);
});
