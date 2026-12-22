/// <reference types="node" />
// dist/ served the way Cloudflare Pages serves it: /lesson.html → /lesson, unknown address → 404.html, cache rules from _headers.
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { parseHeaders, parseRedirects, redirectFor } from "./rules.ts";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "application/javascript", ".mjs": "application/javascript", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff",
  ".mp3": "audio/mpeg", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml" };
const PRIVATE = new Set(["/_headers", "/_redirects"]);

const redirect = (location: string, status: number) => new Response(null, { status, headers: { location } });
const isFile = (file: string) => stat(file).then(s => s.isFile(), () => false);
const textOf = (file: string) => readFile(file, "utf8").catch(() => "");

export async function staticSite(folder: string) {
  const root = resolve(folder);
  if (!await isFile(join(root, "index.html"))) throw new Error(`no index.html in ${root}: run \`npm run build\` first`);
  const headerRules = parseHeaders(await textOf(join(root, "_headers"))), redirects = parseRedirects(await textOf(join(root, "_redirects")));
  const inside = async (path: string) => {
    const file = resolve(root, "." + path);
    return file.startsWith(root + sep) && await isFile(file) ? file : null;
  };
  const find = async (path: string) => {
    if (PRIVATE.has(path)) return null;
    if (path.endsWith("/")) return inside(path + "index.html");
    return extname(path) ? inside(path) : await inside(path + ".html") ?? inside(path + "/index.html");
  };
  async function respond(file: string, path: string, status: number, request: Request): Promise<Response> {
    const body = await readFile(file), etag = `"${createHash("sha1").update(body).digest("hex")}"`;
    const headers = new Headers({ "content-type": MIME[extname(file)] ?? "application/octet-stream", etag,
      "cache-control": "public, max-age=0, must-revalidate", "access-control-allow-origin": "*",
      "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin" });
    for (const rule of headerRules) if (rule.match.test(path)) for (const [name, value] of rule.headers) headers.set(name, value);
    if (status === 200 && request.headers.get("if-none-match")?.replace(/^W\//, "") === etag) return new Response(null, { status: 304, headers });
    headers.set("content-length", String(body.length));
    return new Response(new Uint8Array(body), { status, headers });
  }
  return async function serve(request: Request): Promise<Response> {
    if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405, headers: { allow: "GET, HEAD" } });
    const url = new URL(request.url);
    let path: string;
    try { path = decodeURIComponent(url.pathname); } catch { return new Response(null, { status: 400 }); }
    const rule = redirectFor(redirects, path);
    if (rule) return redirect(rule.to, rule.status);
    // one leading slash only: "//site" in a Location header would send the visitor elsewhere
    const clean = url.pathname.replace(/^\/{2,}/, "/");
    if (clean.endsWith(".html")) return redirect(clean.replace(/(index)?\.html$/, "") + url.search, 308);
    const file = await find(path);
    if (file) return respond(file, path, 200, request);
    if (path.length > 1 && path.endsWith("/") && await find(path.slice(0, -1))) return redirect(clean.slice(0, -1) + url.search, 308);
    return respond(join(root, "404.html"), path, 404, request);
  };
}
