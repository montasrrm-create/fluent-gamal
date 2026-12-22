// A business refusal with everything the caller needs to fix it. Services throw it; each entry point (MCP, admin API) words it its own way.
import type { JsonObject } from "./http/request.ts";

export class Refusal extends Error {
  readonly body: JsonObject;
  constructor(body: JsonObject) { super(String(body.error ?? "refused")); this.body = { ok: false, ...body }; }
}
export const refuse = (error: string, more: JsonObject = {}): Refusal => new Refusal({ error, ...more });
export const refuseAll = (errors: string[], more: JsonObject = {}): Refusal => new Refusal({ errors, ...more });
