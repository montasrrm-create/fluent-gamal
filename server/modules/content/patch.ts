// A small change to a stored item: which parts to replace or add. The result goes through the same checks as an upload. Pure.
import { isObject, type JsonObject } from "../../core/http/request.ts";
import { refuseAll } from "../../core/refusal.ts";

export interface Changes {
  /** top-level fields replaced whole; null removes one */
  fields?: unknown;
  /** one value inside the item, e.g. {path: "quiz[0][0]", value: "..."}; with find, only that part of a text changes */
  edits?: unknown;
  /** places to delete, e.g. ["glossary[78]", "quiz[1]"] */
  remove?: unknown;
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
interface Place { node: Node; key: string | number; value: unknown }
/** where a path points; the place exists already, except a missing key of an existing object */
function locate(item: JsonObject, path: (string | number)[]): Place | null {
  let node: unknown = item;
  for (const [i, key] of path.entries()) {
    const fits = typeof key === "number" ? Array.isArray(node) && key < node.length : isObject(node);
    if (!fits) return null;
    const value = Object.hasOwn(node as Node, key) ? (node as Node)[key as string] : undefined;
    if (i === path.length - 1) return { node: node as Node, key, value };
    node = value;
  }
  return null;
}
const nothingAt = (path: unknown): string => `there is nothing at "${String(path)}" (read the item with get_content; positions count from 0)`;
function replaceFields(item: JsonObject, fields: unknown, errors: string[]): void {
  if (fields === undefined) return;
  if (!isObject(fields)) { errors.push("fields: must be an object {field: new value}"); return; }
  for (const [k, v] of Object.entries(fields)) {
    if (UNSAFE.includes(k) || k === "new_track") errors.push(`fields.${k}: not a field that can be patched`);
    else if (v === null) Reflect.deleteProperty(item, k);
    else item[k] = v;
  }
}
/** the new value of a place; with find, the text there with that one part replaced */
function newValue(current: unknown, { find, value }: JsonObject): { value: unknown } | { error: string } {
  if (find === undefined) return { value };
  if (typeof find !== "string" || !find || typeof value !== "string" || typeof current !== "string") return { error: "with find, the path must point to a text, and find and value must be texts" };
  const found = current.split(find).length - 1;
  return found === 1 ? { value: current.replace(find, () => value) } : { error: `"${find}" is ${found ? `there ${found} times: send a longer piece that appears once` : "not in that text: copy it exactly from get_content"}` };
}
function editOne(item: JsonObject, e: unknown, i: number, errors: string[]): void {
  const path = isObject(e) ? parts(e.path) : null;
  if (!isObject(e) || !path || e.value === undefined) { errors.push(`edits[${i}]: must be {"path": e.g. "words[2][3]" or "text", "value": the new value, "find": optional part of the text to replace}`); return; }
  const place = locate(item, path);
  if (!place) { errors.push(`edits[${i}]: ${nothingAt(e.path)}`); return; }
  const next = newValue(place.value, e);
  if ("error" in next) errors.push(`edits[${i}]: ${next.error}`);
  else place.node[place.key as string] = next.value;
}
/** every place is found before the first one goes, so all positions mean what get_content showed */
function removePlaces(item: JsonObject, remove: unknown, errors: string[]): void {
  if (remove === undefined) return;
  if (!Array.isArray(remove)) { errors.push('remove: must be a list of places, e.g. ["glossary[78]", "quiz[1]"]'); return; }
  const places = [...new Set(remove as unknown[])].flatMap((raw, i) => {
    const path = parts(raw), place = path && locate(item, path);
    if (place && place.value !== undefined && !(path?.length === 1 && path[0] === "id")) return [place];
    errors.push(`remove[${i}]: ${nothingAt(raw)}`);
    return [];
  });
  for (const { node, key } of places.sort((a, b) => (typeof a.key === "number" && typeof b.key === "number" ? b.key - a.key : 0)))       // from the end of each list
    if (Array.isArray(node)) node.splice(Number(key), 1);
    else Reflect.deleteProperty(node, key);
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
export function applyChanges(stored: JsonObject, { fields, edits, remove, append }: Changes): JsonObject {
  const item = structuredClone(stored), errors: string[] = [];
  replaceFields(item, fields, errors);
  editValues(item, edits, errors);
  removePlaces(item, remove, errors);
  appendEntries(item, append, errors);
  if (item.id !== stored.id) errors.push("id: a patch never changes the id");
  if (!errors.length && JSON.stringify(item) === JSON.stringify(stored)) errors.push("nothing to change: send fields, edits, remove or append");
  if (errors.length) throw refuseAll(errors);
  return item;
}
