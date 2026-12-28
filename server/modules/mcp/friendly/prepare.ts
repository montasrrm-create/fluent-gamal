// Reads the arguments of a call the way the model meant them, and reports every slip it accepted (auto_fixed in the answer).
import { MINIMUM, REQUIRED } from "../../authoring/index.ts";
import { ICON_NAMES, TRACK_ICONS } from "../../tracks/index.ts";
import { isObject, type JsonObject } from "../../../core/http/request.ts";
import { Refusal } from "../../../core/refusal.ts";
import type { Tool } from "../tool.ts";
import { callShape, UPLOADS } from "./callShape.ts";
import { fixObject } from "./fixObject.ts";

const STATUS: Record<string, string | undefined> = { publish: "published", live: "published", public: "published", unpublish: "draft", unpublished: "draft", hidden: "draft", hide: "draft", private: "draft" };
const WRAPPERS = ["lesson", "unit", "grammar_unit", "grammar", "article", "reading", "lab", "activity", "content", "data", "object", "item"], OPTIONS = ["publish", "tier", "sort", "status", "dry_run", "again"];
const statusOf = (v: string): string => STATUS[v.toLowerCase()] ?? v.toLowerCase();
const refusal = (tool: Tool, errors: string[], more: JsonObject = {}) => new Refusal({ errors, correct_call: callShape(tool), ...more });

function toObject(tool: Tool, input: unknown): JsonObject {
  let args: unknown = input ?? {};
  if (typeof args === "string") { try { args = JSON.parse(args) as unknown; } catch { /* refused below */ } }
  if (!isObject(args)) throw refusal(tool, ["arguments: must be a JSON object"]);
  return { ...args };
}
/** the object under another name, or its fields sent directly without a wrapper */
function findUpload(args: JsonObject, key: string, mark: string, notes: string[]): void {
  const looksLikeObject = (v: unknown) => isObject(v) || (typeof v === "string" && v.trim().startsWith("{"));
  const other = WRAPPERS.find(k => looksLikeObject(args[k]));
  if (other) { args[key] = args[other]; Reflect.deleteProperty(args, other); notes.push(`"${other}" read as "${key}"`); return; }
  if (args[mark] === undefined && (args.id === undefined || args.ar === undefined)) return;
  const inner: JsonObject = {};
  for (const k of Object.keys(args)) if (!OPTIONS.includes(k)) { inner[k] = args[k]; Reflect.deleteProperty(args, k); }
  args[key] = inner;
  notes.push(`the fields were sent directly; the server put them inside "${key}"`);
}
function parseUpload(tool: Tool, args: JsonObject, key: string): unknown {
  const value = args[key];
  if (typeof value !== "string") return value;
  try { return JSON.parse(value) as unknown; } catch (e) {
    throw refusal(tool, [`${key}: must be a JSON object, not a string (and the string is not valid JSON: ${(e as Error).message})`]);
  }
}
/** publish/tier/sort inside the object, or a status where publish belongs */
function readOptions(args: JsonObject, object: JsonObject, key: string, notes: string[]): void {
  for (const k of OPTIONS) if (object[k] !== undefined && args[k] === undefined) {
    args[k] = object[k]; Reflect.deleteProperty(object, k); notes.push(`"${k}" moved out of "${key}" to the call itself`);
  }
  if (typeof args.status === "string" && args.publish === undefined) {
    const status = statusOf(args.status);
    if (status === "draft" || status === "published") { args.publish = status === "published"; delete args.status; notes.push(`status "${status}" read as publish:${String(args.publish)}`); }
  }
  for (const k of ["publish", "dry_run"]) { const v = args[k]; if (typeof v === "string" && /^(true|false)$/i.test(v)) args[k] = v.toLowerCase() === "true"; }
}
function prepareUpload(tool: Tool, args: JsonObject, { key, kind, mark }: NonNullable<(typeof UPLOADS)[string]>, notes: string[]): void {
  if (args[key] === undefined) findUpload(args, key, mark, notes);
  const value = parseUpload(tool, args, key);
  if (!isObject(value)) throw refusal(tool, [`${key}: missing. Send the whole ${key === "unit" ? "grammar unit" : key} as one JSON object in "${key}"`],
    { required_fields: REQUIRED[kind], minimums: MINIMUM[kind] });
  const object = { ...value };
  readOptions(args, object, key, notes);
  args[key] = fixObject(kind, object, notes);
}
function checkArguments(tool: Tool, args: JsonObject, notes: string[]): void {
  const { properties, required = [] } = tool.inputSchema, known = Object.keys(properties);
  const missing = required.filter(k => args[k] === undefined || args[k] === null || args[k] === "");
  if (missing.length) throw refusal(tool, missing.map(k => `${k}: required but missing. ${(properties[k]?.description as string | undefined) ?? ""}`.trim()));
  const unknown = Object.keys(args).filter(k => !known.includes(k));
  if (unknown.length) notes.push(`ignored, not arguments of ${tool.name}: ${unknown.join(", ")} (allowed: ${known.join(", ") || "none"})`);
}
function checkIcon(tool: Tool, args: JsonObject, notes: string[]): void {
  const upload = UPLOADS[tool.name], object = upload && args[upload.key], track = isObject(object) ? object.new_track : args;
  const icon = (upload || tool.name.endsWith("_track")) && isObject(track) ? track.icon : undefined;
  if (typeof icon === "string" && !ICON_NAMES.includes(icon)) notes.push(`icon "${icon}" is not in the app, so learners see a book. Available: ${TRACK_ICONS.join(", ")}`);
}
/** asking only for a check must never save: another spelling or a value like "yes" still means dry run */
function dryRun(args: JsonObject, notes: string[]): void {
  for (const other of ["dryRun", "dry-run", "validate_only", "validateOnly"]) if (args[other] !== undefined && args.dry_run === undefined) {
    args.dry_run = args[other]; Reflect.deleteProperty(args, other); notes.push(`"${other}" read as "dry_run"`);
  }
  if (args.dry_run !== undefined) args.dry_run = ![false, null, "false", "False", 0].includes(args.dry_run as boolean);
}
/** @throws Refusal when the call cannot be understood; `notes` fills up as slips are accepted */
export function prepareArgs(tool: Tool, input: unknown, notes: string[]): JsonObject {
  const args = toObject(tool, input), upload = UPLOADS[tool.name];
  if (upload) prepareUpload(tool, args, upload, notes);
  else if (tool.inputSchema.properties.status && typeof args.status === "string" && statusOf(args.status) !== args.status) {
    const status = statusOf(args.status);
    notes.push(`status "${args.status}" read as "${status}"`); args.status = status;
  }
  if (tool.inputSchema.properties.dry_run) dryRun(args, notes);       // after the object's own options were moved out
  checkArguments(tool, args, notes);
  checkIcon(tool, args, notes);
  return args;
}
