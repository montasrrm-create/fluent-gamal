/// <reference types="node" />
// node:http ↔ the web Request/Response the app speaks.
import type { IncomingMessage, ServerResponse } from "node:http";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as NodeStream } from "node:stream/web";

export const MAX_BODY_BYTES = 10_000_000;
export class TooLarge extends Error {}

/** the address the visitor used: PUBLIC_URL wins, else what the reverse proxy says */
export function originOf(req: IncomingMessage, publicUrl: string | null): string {
  if (publicUrl) return new URL(publicUrl).origin;
  const first = (v: string | string[] | undefined) => String(v ?? "").split(",")[0]?.trim();
  const proto = first(req.headers["x-forwarded-proto"]) || "http";
  return `${proto}://${first(req.headers["x-forwarded-host"]) || req.headers.host || "localhost"}`;
}
async function readBody(req: IncomingMessage): Promise<Uint8Array<ArrayBuffer>> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new TooLarge();
    chunks.push(chunk);
  }
  return new Uint8Array(Buffer.concat(chunks));
}
export async function toRequest(req: IncomingMessage, origin: string): Promise<Request> {
  const headers = new Headers();
  for (let i = 0; i < req.rawHeaders.length; i += 2) headers.append(req.rawHeaders[i] as string, req.rawHeaders[i + 1] as string);
  const method = req.method ?? "GET";
  const body = method === "GET" || method === "HEAD" ? null : await readBody(req);
  // the path is appended to the origin as text: "//evil.test/x" must stay a path, never become another host
  return new Request(origin + (req.url?.startsWith("/") ? req.url : "/"), { method, headers, body });
}
export async function send(res: Response, out: ServerResponse, head: boolean): Promise<void> {
  const headers: Record<string, string | string[]> = Object.fromEntries(res.headers);
  if (res.headers.has("set-cookie")) headers["set-cookie"] = res.headers.getSetCookie();
  out.writeHead(res.status, headers);
  if (head || !res.body) { await res.body?.cancel(); out.end(); return; }
  await pipeline(Readable.fromWeb(res.body as unknown as NodeStream), out);
}
