import { refuse } from "../../../core/refusal.ts";
import type { ContentFilter, Status, Tier } from "../../content/index.ts";
import { previewUrl } from "../links.ts";
import { ID, STR, type Tool } from "../tool.ts";

export const managingTools: Tool[] = [
  { name: "normalize_content", title: "Clean the Arabic/English text of stored content",
    description: "Re-applies the server's text rules (invisible direction marks, <bdi>/dir/style, Arabic-Indic digits, Latin ? , ; after Arabic words, spacing) to content that is already stored. Dry run by default (shows what would change); apply:true stores it. Status, track, tier and order are never changed. Optional filters: id, kind, track, status.",
    inputSchema: { type: "object", additionalProperties: false, properties: { id: ID, kind: { type: "string", enum: ["lesson", "grammar", "article", "lab"] }, track: { type: "string" }, status: { type: "string", enum: ["draft", "published"] }, apply: { type: "boolean", description: "true = store the corrections; default false = report only" } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    run: async ({ services }, { id, kind, track, status, apply }) => {
      const applied = apply === true, { checked, changed } = await services.curation.normalize({ id, kind, track, status } as ContentFilter & { id?: string }, applied);
      return { ok: true, applied, checked, changed: changed.length, items: changed,
        ...(applied ? {} : { note: "Dry run: nothing was stored. Send apply:true to store the corrections (status, track, tier and order are never changed)." }) };
    } },
  { name: "move_content", title: "Move a lesson / grammar unit / article / lab to another track",
    description: "Explicit move of an existing uploaded item to another track; never happens by itself and only when the owner asked. Keeps the content, status, tier and order. A grammar unit keeps its id. The id of a LESSON, an ARTICLE or a LAB starts with its track, so it gets a new id (cm-p07 becomes cc-p07) and the old id disappears: if it is published, learners' progress on it is lost, so you must pass acknowledge_id_change:true. Returns old and new id, track and status read back from the database.",
    inputSchema: { type: "object", additionalProperties: false, required: ["id", "to_track"], properties: {
      id: ID, to_track: STR("Destination track id (must exist: built-in or created with create_track)."),
      acknowledge_id_change: { type: "boolean", description: "Needed only for a PUBLISHED lesson, article or lab, which changes id and loses learners' progress." } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    run: async ({ services, origin }, a) => {
      const id = String(a.id), moved = await services.curation.move(id, String(a.to_track), a.acknowledge_id_change === true);
      if (!moved) {
        const { track, status } = await services.curation.get(id);
        return { ok: true, moved: false, note: `"${id}" is already in track "${track}"`, id, track, status };
      }
      const { from, to, trackName } = moved;
      return { ok: true, verified: true, moved: true, old_id: from.id, id: to.id, kind: to.kind, from_track: from.track, track: to.track,
        track_name: trackName, status: to.status, tier: to.tier, sort: to.sort, preview_url: previewUrl(origin, to.kind, to.id) };
    } },
  { name: "set_status", title: "Publish / unpublish",
    description: "Set an uploaded item to 'published' (learners see it) or 'draft' (hidden).",
    inputSchema: { type: "object", additionalProperties: false, required: ["id", "status"], properties: { id: ID, status: { type: "string", enum: ["draft", "published"] } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: async ({ services }, a) => {
      if (a.status !== "draft" && a.status !== "published") throw refuse(`status must be "draft" or "published"`);
      const { id, status, track } = await services.curation.setStatus(String(a.id), a.status satisfies Status);
      return { ok: true, verified: status === a.status, id, status, track };
    } },
  { name: "set_tier", title: "Free / Pro",
    description: "Set an uploaded item's plan: 'free' (everyone) or 'pro' (paid users only).",
    inputSchema: { type: "object", additionalProperties: false, required: ["id", "tier"], properties: { id: ID, tier: { type: "string", enum: ["free", "pro"] } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: async ({ services }, a) => {
      if (a.tier !== "free" && a.tier !== "pro") throw refuse(`tier must be "free" or "pro"`);
      const { id, tier, status, track } = await services.curation.setTier(String(a.id), a.tier satisfies Tier);
      return { ok: true, verified: tier === a.tier, id, tier, status, track };
    } },
  { name: "delete_content", title: "Delete an uploaded item",
    description: "Permanently delete an uploaded lesson, grammar unit, article or lab. Only do this when the owner explicitly asked. Prefer set_status draft to hide something.",
    inputSchema: { type: "object", additionalProperties: false, required: ["id"], properties: { id: ID } },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    run: async ({ services }, a) => {
      await services.curation.remove(String(a.id));
      return { ok: true, deleted: a.id };
    } },
];
