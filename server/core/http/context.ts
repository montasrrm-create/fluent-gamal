// What every route can reach: the platform env, the services (container) and the background-work hook.
import type { Context } from "#hono";
import type { Env } from "../env.ts";
import type { Services } from "../../container.ts";

export interface AppEnv { Bindings: Env; Variables: { services: Services } }
export type Ctx = Context<AppEnv>;
export type Later = (work: Promise<unknown>) => void;

/** run after the answer is sent; failures are swallowed (background work must not break a request) */
export const laterOf = (c: Ctx): Later => work => {
  const quiet = Promise.resolve(work).catch(() => undefined);
  try { c.executionCtx.waitUntil(quiet); } catch { /* no execution context (tests, other hosts): it just runs */ }
};
