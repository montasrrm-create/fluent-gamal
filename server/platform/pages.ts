// Cloudflare Pages → the app. Another host (Workers, Node) gets its own small file here; nothing else changes.
import { createApp } from "../app.ts";
import type { Env } from "../core/env.ts";

interface PagesContext { request: Request; env: Env; waitUntil(work: Promise<unknown>): void }
const app = createApp();

export const serve = (ctx: PagesContext): Response | Promise<Response> =>
  app.fetch(ctx.request, ctx.env, { waitUntil: work => { ctx.waitUntil(work); }, passThroughOnException: () => undefined, props: {} });
