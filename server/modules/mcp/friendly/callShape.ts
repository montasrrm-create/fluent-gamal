// What a correct call of each tool looks like: shown next to an error about it.
import { SHAPES, TRACK_SHAPE, type Kind } from "../../authoring/index.ts";
import type { JsonObject } from "../../../core/http/request.ts";
import type { Tool } from "../tool.ts";

/** the upload tools: the argument that holds the object, its kind, and a field that gives the object away when it was sent without the wrapper */
export const UPLOADS: Record<string, { key: string; kind: Kind; mark: string } | undefined> = {
  upsert_lesson: { key: "lesson", kind: "lesson", mark: "words" }, upsert_grammar_unit: { key: "unit", kind: "grammar", mark: "items" },
  upsert_article: { key: "article", kind: "article", mark: "glossary" }, upsert_lab: { key: "lab", kind: "lab", mark: "steps" } };
const SAMPLE: JsonObject = { id: "cm-p01", to_track: "cc", topic: "Phrasal Verbs", status: "published", tier: "pro", name: "Phrasal Verbs", email: "learner@example.com", months: 1 };

export function callShape(tool: Tool): JsonObject {
  const upload = UPLOADS[tool.name];
  if (upload) return { [upload.key]: SHAPES[upload.kind] };
  if (tool.name === "create_track") return TRACK_SHAPE;
  const keys = tool.name === "set_status" || tool.name === "set_tier" ? ["id", ...(tool.inputSchema.required ?? [])] : tool.inputSchema.required ?? [];
  return Object.fromEntries(keys.map(k => [k, tool.name.endsWith("_track") && k === "id" ? "cc" : SAMPLE[k] ?? `<${k}>`]));
}
