/// <reference types="node" />
// The app on plain Node: /api and /mcp go to the same app as on Cloudflare, everything else is the built site.
import http from "node:http";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { createApp } from "../../app.ts";
import { aiProvider } from "../../core/ai/providers.ts";
import { openDatabase, type Overrides } from "../../container.ts";
import { forwardToFirebase, isFirebaseHelper } from "../firebaseProxy.ts";
import type { NodeConfig } from "./config.ts";
import { originOf, send, toRequest, TooLarge } from "./http.ts";
import { staticSite } from "./static.ts";

const isApi = (path: string) => /^\/(api|mcp)(\/|$)/.test(path);
const plain = (status: number, body: unknown) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

async function schemaFiles(folder: string): Promise<string[]> {
  const names = (await readdir(folder)).filter(n => n.endsWith(".sql")).sort();
  return Promise.all(names.map(n => readFile(join(folder, n), "utf8")));
}
/** Node's fetch already unpacked the body, so the packing headers must not travel on */
async function firebase(request: Request): Promise<Response> {
  const res = await forwardToFirebase(request), headers = new Headers(res.headers);
  headers.delete("content-encoding"); headers.delete("content-length"); headers.delete("transfer-encoding");
  return new Response(res.body, { status: res.status, headers });
}
/** work started after an answer was sent; shutdown waits for it */
function background() {
  const running = new Set<Promise<unknown>>();
  return {
    waitUntil(work: Promise<unknown>) {
      const tracked = Promise.resolve(work).catch(e => console.error(e)).finally(() => running.delete(tracked));
      running.add(tracked);
    },
    passThroughOnException: () => undefined, props: {},
    settle: () => Promise.allSettled([...running]),
  };
}

export async function startNodeHost(config: NodeConfig, over: Overrides = {}) {
  aiProvider(config.env);                       // a wrong AI_PROVIDER stops the start, not every later request
  const site = await staticSite(config.staticDir);
  const database = await openDatabase(config.databaseUrl, await schemaFiles(config.migrationsDir), config.poolSize);
  const app = createApp({ ...over, db: database.db }), work = background();

  async function answer(request: Request): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (path === "/healthz") return database.ping().then(() => plain(200, { ok: true }), () => plain(503, { ok: false }));
    if (isFirebaseHelper(path)) return firebase(request);
    return isApi(path) ? app.fetch(request, config.env, work) : site(request);
  }
  const server = http.createServer((req, res) => {
    void (async () => {
      try {
        const request = await toRequest(req, originOf(req, config.publicUrl));
        await send(await answer(request), res, req.method === "HEAD");
      } catch (e) {
        const tooLarge = e instanceof TooLarge;
        if (!tooLarge) console.error(e);
        if (res.headersSent) { res.destroy(); return; }
        await send(plain(tooLarge ? 413 : 500, { error: tooLarge ? "too_large" : "server_error" }), res, false);
      }
    })().catch(() => res.destroy());
  });
  await new Promise<void>((done, fail) => { server.once("error", fail); server.listen(config.port, config.host, done); });
  const address = server.address();
  return {
    port: typeof address === "object" && address ? address.port : config.port,
    /** stop taking requests, finish the ones in hand and their background work, then close the database */
    async close(): Promise<void> {
      const closed = new Promise(done => server.close(done));
      server.closeIdleConnections();
      await closed;
      await work.settle();
      await database.close();
    },
  };
}
