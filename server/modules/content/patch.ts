// A small change to a stored item: which parts to replace or add. The result goes through the same checks as an upload. Pure.
import { isObject, type JsonObject } from "../../core/http/request.ts";
import { refuseAll } from "../../core/refusal.ts";

export interface Changes {
  /** top-level fields replaced whole; null removes one */
  fields?: unknown;
  /** one value inside the item, e.g. {path: "quiz[0][0]", value: "..."} */
  edits?: unknown;
  /** items added at the end of a list, e.g. {glossary: [{en, ar}]} */
  append?: unknown;
}
const STEP = /^([A-Za-z_]+)((?:\[\d+\]|\.[A-Za-z_]+)*)$/, PART = /\[(\d+)\]|\.([A-Za-z_]+)/g;
const UNSAFE = ["__proto__", "constructor", "prototype"];
type Node = Record<string, unknown>;

/** "words[2][3]" → ["words", 2, 3]; null = not a path */
function parts(path: unknown): (string | number)[] | null {
  const m = typeof path === "string" ? STEP.exec(path) : null;
  if (!m) return null;
  const out: (string | number)[] = [String(m[1]), ...[...String(m[2]).matchAll(PART)].map(p => p[1] === undefined ? String(p[2]) : Number(p[1]))];
  return out.some(p => UNSAFE.includes(String(p))) ? null : out;
}
/** sets one value whose place exists already (a missing key of an existing object may be added) */
function setAt(item: JsonObject, path: (string | number)[], value: unknown): boolean {
  let node: unknown = item;
  for (const [i, key] of path.entries()) {
    const fits = typeof key === "number" ? Array.isArray(node) && key < node.length : isObject(node);
    if (!fits) return false;
    if (i === path.length - 1) { (node as Node)[key as string] = value; return true; }
    node = Object.hasOwn(node as Node, key) ? (node as Node)[key as string] : undefined;
  }
  return false;
}
function replaceFields(item: JsonObject, fields: unknown, errors: string[]): void {
  if (fields === undefined) return;
  if (!isObject(fields)) { errors.push("fields: must be an object {field: new value}"); return; }
  for (const [k, v] of Object.entries(fields)) {
    if (UNSAFE.includes(k) || k === "new_track") errors.push(`fields.${k}: not a field that can be patched`);
    else if (v === null) Reflect.deleteProperty(item, k);
    else item[k] = v;
  }
}
function editOne(item: JsonObject, e: unknown, i: number, errors: string[]): void {
  const path = isObject(e) ? parts(e.path) : null;
  if (!isObject(e) || !path || e.value === undefined) errors.push(`edits[${i}]: must be {"path": e.g. "words[2][3]" or "story.title", "value": the new value}`);
  else if (!setAt(item, path, e.value)) errors.push(`edits[${i}]: there is nothing at "${String(e.path)}" (read the item with get_content; positions count from 0)`);
}
function editValues(item: JsonObject, edits: unknown, errors: string[]): void {
  if (edits === undefined) return;
  if (!Array.isArray(edits)) { errors.push('edits: must be a list [{"path": "quiz[0][0]", "value": "..."}]'); return; }
  edits.forEach((e, i) => { editOne(item, e, i, errors); });
}
function appendEntries(item: JsonObject, append: unknown, errors: string[]): void {
  if (append === undefined) return;
  if (!isObject(append)) { errors.push("append: must be an object {list field: [new entries]}"); return; }
  for (const [k, v] of Object.entries(append)) {
    const list = Object.hasOwn(item, k) ? item[k] : [];
    if (UNSAFE.includes(k) || !Array.isArray(list) || !Array.isArray(v)) errors.push(`append.${k}: both the field and what you add must be lists`);
    else item[k] = [...list as unknown[], ...v as unknown[]];
  }
}
/** @returns a changed copy; @throws Refusal listing every change that cannot be applied */
export function applyChanges(stored: JsonObject, { fields, edits, append }: Changes): JsonObject {
  const item = structuredClone(stored), errors: string[] = [];
  replaceFields(item, fields, errors);
  editValues(item, edits, errors);
  appendEntries(item, append, errors);
  if (item.id !== stored.id) errors.push("id: a patch never changes the id");
  if (!errors.length && JSON.stringify(item) === JSON.stringify(stored)) errors.push("nothing to change: send fields, edits or append with a new value");
  if (errors.length) throw refuseAll(errors);
  return item;
}
