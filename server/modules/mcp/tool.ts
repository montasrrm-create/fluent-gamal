import type { Services } from "../../container.ts";
import type { JsonObject } from "../../core/http/request.ts";

export interface ToolContext { services: Services; /** the site the links in the answers point to */ origin: string }
export interface Schema { type: "object"; properties: Record<string, JsonObject>; required?: string[]; additionalProperties?: boolean }
export interface Tool {
  name: string; title: string; description: string; inputSchema: Schema;
  annotations: { readOnlyHint: boolean; destructiveHint: boolean; idempotentHint: boolean; openWorldHint?: boolean };
  /** answers with an object (or plain text); refuses by throwing a Refusal */
  run(ctx: ToolContext, args: JsonObject): Promise<unknown>;
}
export const STR = (description: string): JsonObject => ({ type: "string", description });
/** the way out of the repeat protection */
export const AGAIN: JsonObject = { type: "boolean", description: "true = the owner wants it done a SECOND time." };
export const isAgain = (v: unknown): boolean => v === true || v === "true";
export const ID = STR("Content id, e.g. hp-p01 or g-p-mixed-cond.");
export const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
