// What the platform gives the server (bindings + secrets). Only core/, container.ts and gateways read it;
// services receive the few values they need as plain arguments.
export interface AiBinding { run(model: string, input: Record<string, unknown>): Promise<unknown> }
export interface BucketBinding {
  get(key: string): Promise<{ arrayBuffer(): Promise<ArrayBuffer> } | null>;
  put(key: string, body: Uint8Array, options?: Record<string, unknown>): Promise<unknown>;
}
export interface Env {
  DB?: D1Like;
  AI?: AiBinding;
  /** which AI company (core/ai/providers.ts); "cloudflare" when not set */
  AI_PROVIDER?: string;
  TTS_BUCKET?: BucketBinding;
  TTS_VOICE?: string;
  CHECK_MODEL?: string;
  AI_FEATURES?: string;
  FCM_SERVICE_ACCOUNT?: string;
}

/** the part of Cloudflare D1 the adapter (core/db/d1.ts) uses */
export interface D1Statement {
  bind(...args: unknown[]): D1Statement;
  first(): Promise<unknown>;
  all(): Promise<{ results?: unknown[] }>;
  run(): Promise<{ meta?: { changes?: number } }>;
}
export interface D1Like { prepare(sql: string): D1Statement; batch(list: D1Statement[]): Promise<unknown> }
