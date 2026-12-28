import { refuse } from "../../../core/refusal.ts";
import { fingerprint } from "../../repeats/index.ts";
import type { ContentFilter, Status, Tier } from "../../content/index.ts";
import { previewUrl } from "../links.ts";
import { uploadAnswer } from "../notices.ts";
import { isObject, type JsonObject } from "../../../core/http/request.ts";
import { AGAIN, ID, isAgain, STR, type Tool, type ToolContext } from "../tool.ts";

const IDS = { type: "array", items: { type: "string" }, description: "Several ids at once (up to 100), instead of id." };
/** one id or a list of them, without repeats */
function idsOf({ id, ids }: JsonObject): string[] {
  const all = [...new Set([...(Array.isArray(ids) ? ids : typeof ids === "string" ? ids.split(",") : []), ...(id === undefined ? [] : [id])].map(x => String(x).trim()).filter(Boolean))];
  if (!all.length || all.length > 100) throw refuse("send id, or ids: a list of 1 to 100 content ids");
  return all;
}
const patchKeys = ["id", "fields", "edits", "remove", "append", "publish", "tier", "sort", "dry_run", "again"];

/** a second run of these adds or removes something more; the rest only set a value again */
function adds({ edits, remove, append }: JsonObject): boolean {
  return remove !== undefined || append !== undefined || (Array.isArray(edits) && edits.some(e => isObject(e) && e.find !== undefined));
}
async function patchItem({ services, origin }: ToolContext, a: JsonObject): Promise<JsonObject> {
  const id = String(a.id), changes = { fields: a.fields, edits: a.edits, remove: a.remove, append: a.append }, options = { publish: a.publish, tier: a.tier, sort: a.sort };
  const dry = a.dry_run === true, run = async () => uploadAnswer(origin, await services.publishing.patch(id, changes, options, dry), null);
  if (dry || !adds(a)) return run();
  return services.repeats.once(`patch|${id}|${await fingerprint({ ...changes, ...options })}`, isAgain(a.again), run);
}
/** an id that is gone because this very call already moved or deleted it */
async function goneBefore({ services }: ToolContext, id: string, key: string): Promise<JsonObject | null> {
  return await services.curation.exists(id) ? null : services.repeats.recall(key);
}

export const managingTools: Tool[] = [
  { name: "patch_content", title: "Change a few parts of an uploaded item",
    description: "Fix a title, a typo, one sentence or question, or add/remove list entries, without sending the whole object again. The result passes the same checks as an upload. Status, plan and order stay unless sent.",
    inputSchema: { type: "object", additionalProperties: false, required: ["id"], properties: { id: ID,
      fields: { type: "object", description: "Top-level fields replaced whole, e.g. {\"ar\": \"عنوان\"}; null removes an optional one." },
      edits: { type: "array", items: {}, description: "[{path, value, find?}], e.g. path \"words[2][3]\" (positions from 0). One sentence of a long text: {path: \"text\", find: old sentence, value: new one}." },
      remove: { type: "array", items: { type: "string" }, description: "Entries to delete, e.g. [\"glossary[78]\", \"quiz[1]\"]." },
      append: { type: "object", description: "Entries added to a list, e.g. {\"glossary\": [{\"en\": \"cat\", \"ar\": \"قطة\"}]}." },
      publish: { type: "boolean", description: "Omit: status unchanged." }, tier: { type: "string", enum: ["free", "pro"] }, sort: { type: "integer" },
      dry_run: { type: "boolean", description: "true = only check, nothing saved." }, again: AGAIN } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (ctx, a) => {
      const unknown = Object.keys(a).filter(k => !patchKeys.includes(k));
      if (unknown.length) throw refuse(`not arguments of patch_content: ${unknown.join(", ")}. Put changed fields inside "fields". Nothing was changed.`);
      return patchItem(ctx, a);
    } },
  { name: "get_next_id", title: "Next free id in a track",
    description: "The id for a new lesson, article or lab of a track (grammar units are named g-p-<slug>, not numbered).",
    inputSchema: { type: "object", additionalProperties: false, required: ["track", "kind"], properties: { track: STR("Track id."), kind: { type: "string", enum: ["lesson", "article", "lab"] } } },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: async ({ services }, { track, kind }) => {
      if (kind !== "lesson" && kind !== "article" && kind !== "lab") throw refuse(`kind must be "lesson", "article" or "lab"; a grammar unit id is a name you choose: g-p-<slug>`);
      return { ok: true, id: await services.curation.nextId(String(track), kind), track, kind };
    } },
  { name: "normalize_content", title: "Clean the Arabic/English text of stored content",
    description: "Re-apply the Arabic/English text rules to stored content. Dry run unless apply:true.",
    inputSchema: { type: "object", additionalProperties: false, properties: { id: ID, kind: { type: "string", enum: ["lesson", "grammar", "article", "lab"] }, track: { type: "string" }, status: { type: "string", enum: ["draft", "published"] }, apply: { type: "boolean" } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    run: async ({ services }, { id, kind, track, status, apply }) => {
      const applied = apply === true, { checked, changed } = await services.curation.normalize({ id, kind, track, status } as ContentFilter & { id?: string }, applied);
      return { ok: true, applied, checked, changed: changed.length, items: changed,
        ...(applied ? {} : { note: "Dry run: nothing was stored. Send apply:true to store the corrections (status, track, tier and order are never changed)." }) };
    } },
  { name: "move_content", title: "Move a lesson / grammar unit / article / lab to another track",
    description: "Move an uploaded item to another track, only when the owner asked. A lesson, article or lab gets a new id (cm-p07 → cc-p07) and learners lose progress on it if published.",
    inputSchema: { type: "object", additionalProperties: false, required: ["id", "to_track"], properties: {
      id: ID, to_track: STR("Existing destination track id."),
      acknowledge_id_change: { type: "boolean", description: "Required for a PUBLISHED lesson, article or lab." } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: async (ctx, a) => {
      const { services, origin } = ctx, key = `move|${String(a.id)}|${String(a.to_track)}`, earlier = await goneBefore(ctx, String(a.id), key);
      if (earlier) return earlier;
      const id = String(a.id), moved = await services.curation.move(id, String(a.to_track), a.acknowledge_id_change === true);
      if (!moved) {
        const { track, status } = await services.curation.get(id);
        return { ok: true, moved: false, note: `"${id}" is already in track "${track}"`, id, track, status };
      }
      const { from, to, trackName } = moved;
      const answer = { ok: true, verified: true, moved: true, old_id: from.id, id: to.id, kind: to.kind, from_track: from.track, track: to.track,
        track_name: trackName, status: to.status, tier: to.tier, sort: to.sort, preview_url: previewUrl(origin, to.kind, to.id) };
      await services.repeats.remember(key, answer);
      return answer;
    } },
  { name: "set_status", title: "Publish / unpublish",
    description: "Set one item (id) or several (ids) to 'published' (learners see them) or 'draft' (hidden).",
    inputSchema: { type: "object", additionalProperties: false, required: ["status"], properties: { id: ID, ids: IDS, status: { type: "string", enum: ["draft", "published"] } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: async ({ services }, a) => {
      if (a.status !== "draft" && a.status !== "published") throw refuse(`status must be "draft" or "published"`);
      const ids = idsOf(a), rows = await services.curation.setStatus(ids, a.status satisfies Status), list = rows.map(({ id, status, track }) => ({ id, status, track }));
      return { ok: true, verified: rows.every(r => r.status === a.status), ...(a.ids === undefined ? list[0] : { count: list.length, items: list }) };
    } },
  { name: "set_tier", title: "Free / Pro",
    description: "Set one item (id) or several (ids) to 'free' (everyone) or 'pro' (paid users only).",
    inputSchema: { type: "object", additionalProperties: false, required: ["tier"], properties: { id: ID, ids: IDS, tier: { type: "string", enum: ["free", "pro"] } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: async ({ services }, a) => {
      if (a.tier !== "free" && a.tier !== "pro") throw refuse(`tier must be "free" or "pro"`);
      const ids = idsOf(a), rows = await services.curation.setTier(ids, a.tier satisfies Tier), list = rows.map(({ id, tier, status, track }) => ({ id, tier, status, track }));
      return { ok: true, verified: rows.every(r => r.tier === a.tier), ...(a.ids === undefined ? list[0] : { count: list.length, items: list }) };
    } },
  { name: "delete_content", title: "Delete an uploaded item",
    description: "Permanently delete an uploaded item, only when the owner explicitly asked (to hide, use set_status draft).",
    inputSchema: { type: "object", additionalProperties: false, required: ["id"], properties: { id: ID } },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    run: async (ctx, a) => {
      const { services } = ctx, id = String(a.id), earlier = await goneBefore(ctx, id, `delete|${id}`);
      if (earlier) return earlier;
      await services.curation.remove(id);
      await services.repeats.forget(`patch|${id}|`);
      await services.repeats.remember(`delete|${id}`, { ok: true, deleted: id });
      return { ok: true, deleted: id };
    } },
];
