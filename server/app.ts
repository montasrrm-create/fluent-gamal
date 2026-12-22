// The whole HTTP server. Routes only: each module brings its own controller.
//   /api/v1/*  the contract for every client (web, Android, Windows)     /api/*  the same routes, for pages already open in browsers
//   /mcp       the content server for AI apps
import { Hono } from "#hono";
import type { AppEnv } from "./core/http/context.ts";
import { HttpError } from "./core/http/errors.ts";
import { json } from "./core/http/respond.ts";
import { createServices, type Overrides } from "./container.ts";
import { contentRoutes } from "./modules/content/index.ts";
import { errorLogging, errorlogRoutes } from "./modules/errorlog/index.ts";
import { feedbackRoutes } from "./modules/feedback/index.ts";
import { mcpRoutes } from "./modules/mcp/index.ts";
import { notificationRoutes } from "./modules/notifications/index.ts";
import { progressRoutes } from "./modules/progress/index.ts";
import { recordingRoutes, sttRoutes, ttsRoutes } from "./modules/speech/index.ts";
import { subscriptionRoutes } from "./modules/subscriptions/index.ts";

function api(): Hono<AppEnv> {
  const needsDatabase = new Hono<AppEnv>()
    .use(async (c, next) => { if (!c.var.services.hasDatabase) throw new HttpError(503, "not_configured"); await next(); })
    .route("/progress", progressRoutes())
    .route("/me", subscriptionRoutes())
    .route("/content", contentRoutes())
    .route("/recordings", recordingRoutes())
    .route("/push", notificationRoutes());
  return new Hono<AppEnv>()
    .get("/health", c => json({ ok: true, db: c.var.services.hasDatabase, auth: true, tts: c.var.services.tts.available() }))
    .route("/tts", ttsRoutes())
    .route("/stt", sttRoutes())
    .route("/check", feedbackRoutes())
    .route("/log", errorlogRoutes())
    .route("/", needsDatabase);
}

export function createApp(over: Overrides = {}): Hono<AppEnv> {
  const app = new Hono<AppEnv>();
  app.use(async (c, next) => { c.set("services", createServices(c.env, over)); await next(); });
  app.use(errorLogging());
  app.route("/api/v1", api());
  app.route("/api", api());
  app.route("/mcp", mcpRoutes());
  app.notFound(() => json({ error: "not_found" }, 404));
  app.onError(e => {
    if (e instanceof HttpError) return json({ error: e.code, ...e.extra }, e.status);
    console.error(e);
    return json({ error: "server_error" }, 500);
  });
  return app;
}
