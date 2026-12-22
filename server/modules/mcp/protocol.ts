// JSON-RPC 2.0 messages of the Model Context Protocol. Stateless: every message stands alone.
import { isObject, type JsonObject } from "../../core/http/request.ts";
import { INSTRUCTIONS, RULES_TEXT } from "../authoring/index.ts";
import { callTool } from "./callTool.ts";
import type { ToolContext } from "./tool.ts";
import { TOOLS } from "./tools/index.ts";

export const PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const SERVER_INFO = { name: "fluentvibes-content", title: "FluentVibes content", version: "1.1.0" };
const RULES_RESOURCE = { uri: "fluentvibes://content-rules", name: "FluentVibes content management rules", mimeType: "text/plain",
  description: "The content rules every AI must follow here: publish by default, one track per subject, warn about overlap, never move content silently, verify before claiming success." };
const RULES_PROMPT = { name: "content_management_rules", title: "FluentVibes content management rules",
  description: "The rules every AI must follow when creating or managing FluentVibes content. Read before any content work." };

class RpcError extends Error {
  readonly code: number;
  constructor(code: number, message: string) { super(message); this.code = code; }
}
export const rpcError = (id: unknown, code: number, message: string): JsonObject => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

type Method = (params: JsonObject, ctx: ToolContext) => unknown;
const METHODS: Record<string, Method | undefined> = {
  "initialize": ({ protocolVersion }) => ({
    protocolVersion: PROTOCOL_VERSIONS.includes(protocolVersion as string) ? protocolVersion : PROTOCOL_VERSIONS[0],
    capabilities: { tools: { listChanged: false }, resources: { listChanged: false }, prompts: { listChanged: false } }, serverInfo: SERVER_INFO, instructions: INSTRUCTIONS }),
  "ping": () => ({}),
  "tools/list": () => ({ tools: TOOLS.map(({ run: _run, ...shown }) => shown) }),
  "tools/call": ({ name, arguments: args }, ctx) => callTool(ctx, name, args),
  "resources/list": () => ({ resources: [RULES_RESOURCE] }),
  "resources/read": ({ uri }) => {
    if (uri !== RULES_RESOURCE.uri) throw new RpcError(-32002, `Resource not found: ${String(uri)}`);
    return { contents: [{ uri, mimeType: RULES_RESOURCE.mimeType, text: RULES_TEXT }] };
  },
  "resources/templates/list": () => ({ resourceTemplates: [] }),
  "prompts/list": () => ({ prompts: [RULES_PROMPT] }),
  "prompts/get": ({ name }) => {
    if (name !== RULES_PROMPT.name) throw new RpcError(-32602, `Unknown prompt: ${String(name)}`);
    return { description: RULES_PROMPT.description, messages: [{ role: "user", content: { type: "text", text: RULES_TEXT } }] };
  },
};
/** @returns the answer, or null for a notification (nothing to answer) */
export async function handleMessage(message: unknown, ctx: ToolContext): Promise<JsonObject | null> {
  if (!isObject(message) || message.jsonrpc !== "2.0" || typeof message.method !== "string") return rpcError(isObject(message) ? message.id : null, -32600, "Invalid Request");
  if (!("id" in message)) return null;
  const { id, method, params } = message, run = Object.hasOwn(METHODS, method) ? METHODS[method] : undefined;
  if (!run) return rpcError(id, -32601, `Method not found: ${method}`);
  try { return { jsonrpc: "2.0", id, result: await run(isObject(params) ? params : {}, ctx) }; }
  catch (e) { return e instanceof RpcError ? rpcError(id, e.code, e.message) : rpcError(id, -32603, `Internal error: ${e instanceof Error ? e.message : String(e)}`); }
}
