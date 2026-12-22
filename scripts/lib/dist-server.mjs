// Serves dist/ the way Cloudflare Pages does: /lesson.html → /lesson, unknown addresses → 404.html.
// No API behind it, except the answers given in `api` (address → JSON). DIST=<folder>: another build than dist/.
import http from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.env.DIST ? resolve(process.env.DIST) : fileURLToPath(new URL("../../dist", import.meta.url));
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/json", ".png": "image/png" };

export async function serveDist({ api = {} } = {}) {
  if (!existsSync(join(ROOT, "index.html"))) throw new Error("no dist/: run `npm run build` first");
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://x"), path = decodeURIComponent(url.pathname);
    if (api[path]) return res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(api[path]));
    if (/^\/(api|mcp)(\/|$)/.test(path)) return res.writeHead(503, { "content-type": "application/json" }).end('{"error":"test"}');
    if (path.endsWith(".html")) return res.writeHead(308, { location: path.replace(/(index)?\.html$/, "") + url.search }).end();
    const wanted = join(ROOT, normalize(path === "/" ? "/index.html" : extname(path) ? path : `${path}.html`));
    const found = wanted.startsWith(ROOT) && existsSync(wanted) && statSync(wanted).isFile(), file = found ? wanted : join(ROOT, "404.html");
    return res.writeHead(found ? 200 : 404, { "content-type": MIME[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
  }).listen(0, "localhost");
  await new Promise(r => server.once("listening", r));
  return { base: `http://localhost:${server.address().port}/`, close: () => { server.close(); server.closeAllConnections(); } };
}
