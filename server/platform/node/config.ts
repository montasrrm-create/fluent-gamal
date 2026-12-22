/// <reference types="node" />
// Process environment → the settings of the Node host. The only file that reads process.env.
import type { Env } from "../../core/env.ts";

export interface NodeConfig {
  port: number; host: string; databaseUrl: string; staticDir: string; migrationsDir: string;
  /** the address learners use; push links and cache keys are built from it */
  publicUrl: string | null;
  poolSize: number; env: Env;
}

/** only these reach the app: a stray variable named DB or AI must not look like a Cloudflare binding */
const APP_VARIABLES = ["AI_PROVIDER", "AI_FEATURES", "CHECK_MODEL", "TTS_VOICE", "FCM_SERVICE_ACCOUNT"] as const;

export function readConfig(vars: Record<string, string | undefined>): NodeConfig {
  if (!vars.DATABASE_URL) throw new Error("DATABASE_URL is not set (postgres://user:password@host:5432/database)");
  const env = Object.fromEntries(APP_VARIABLES.flatMap(k => vars[k] ? [[k, vars[k]]] : [])) as Env;
  return {
    port: Number(vars.PORT ?? 8080), host: vars.HOST ?? "0.0.0.0", databaseUrl: vars.DATABASE_URL,
    staticDir: vars.STATIC_DIR ?? "dist", migrationsDir: vars.MIGRATIONS_DIR ?? "migrations",
    publicUrl: vars.PUBLIC_URL || null, poolSize: Number(vars.DATABASE_POOL ?? 10), env,
  };
}
