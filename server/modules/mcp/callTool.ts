// Runs one tool: obvious slips are accepted, refusals are explained, crashes are reported as the server's fault.
import { isObject, type JsonObject } from "../../core/http/request.ts";
import { Refusal } from "../../core/refusal.ts";
import { crashed, explain, unknownTool, type Known } from "./friendly/explain.ts";
import { prepareArgs } from "./friendly/prepare.ts";
import type { Tool, ToolContext } from "./tool.ts";
import { TOOLS } from "./tools/index.ts";

export interface ToolResult { content: { type: "text"; text: string }[]; isError?: true }
const result = (o: unknown, isError = false): ToolResult =>
  ({ content: [{ type: "text", text: typeof o === "string" ? o : JSON.stringify(o, null, 1) }], ...(isError ? { isError: true } : {}) });
const withNotes = (o: JsonObject, notes: string[]): JsonObject => notes.length ? { ...o, auto_fixed: notes } : o;

async function known({ services }: ToolContext): Promise<Known> {
  try { return { trackIds: (await services.tracks.book()).ids, ids: await services.library.ids() }; }
  catch { return { trackIds: [], ids: [] }; }                   // the explanation works without them
}
async function failure(ctx: ToolContext, tool: Tool, args: JsonObject, e: unknown): Promise<JsonObject> {
  if (!(e instanceof Refusal)) { console.error("mcp tool", tool.name, e); return crashed(tool, e); }
  return e.body.verified === false ? e.body : explain(tool, args, e.body, await known(ctx));
}
export async function callTool(ctx: ToolContext, name: unknown, input: unknown): Promise<ToolResult> {
  const tool = TOOLS.find(t => t.name === name);
  if (!tool) return result(unknownTool(name, TOOLS), true);
  const notes: string[] = [];
  let args: JsonObject = {};
  try {
    args = prepareArgs(tool, input, notes);
    const answer = await tool.run(ctx, args);
    return result(isObject(answer) ? withNotes(answer, notes) : answer);
  } catch (e) { return result(withNotes(await failure(ctx, tool, args, e), notes), true); }
}
