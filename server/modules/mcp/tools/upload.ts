import { uploadSchemas, type Kind } from "../../authoring/index.ts";
import { TRACK_ICONS } from "../../tracks/index.ts";
import { uploadAnswer } from "../notices.ts";
import { type Tool, type ToolContext } from "../tool.ts";
import type { JsonObject } from "../../../core/http/request.ts";

const SCHEMAS = uploadSchemas(TRACK_ICONS);
const UPSERT_OPTS = {
  publish: { type: "boolean", description: "Omit it: new items are PUBLISHED (visible to learners) by default, existing items keep their status. Send false ONLY when the owner explicitly asked for a draft. true = publish (also publishes an existing draft)." },
  tier: { type: "string", enum: ["free", "pro"], description: "Plan. Omit = new items are 'pro', existing items keep their tier." },
  sort: { type: "integer", description: "Order inside its track (after the built-in items). Omit = append at the end / keep." },
};
async function upload({ services, origin }: ToolContext, kind: Kind, input: unknown, { publish, tier, sort }: JsonObject): Promise<JsonObject> {
  const done = await services.publishing.upsert(kind, input, { publish, tier, sort });
  const similar = done.created ? await services.library.similar(done.row.title, { track: done.row.track, item: done.row.id, keepOwnItems: true }) : null;
  return uploadAnswer(origin, done, similar);
}

export const uploadTools: Tool[] = [
  { name: "upsert_lesson", title: "Create or replace a lesson",
    description: "Validate and save a lesson object (shape in get_authoring_guide; id like hp-p01). Invalid objects are rejected with a list of exact problems — fix them all and call again with the full object. Returns a preview URL.",
    inputSchema: { type: "object", additionalProperties: false, required: ["lesson"], properties: {
      lesson: SCHEMAS.lesson,
      ...UPSERT_OPTS } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (ctx, a) => upload(ctx, "lesson", a.lesson, a) },
  { name: "upsert_grammar_unit", title: "Create or replace a grammar unit / test",
    description: "Validate and save a grammar unit (also used for tests/exams: mix items from several rules). Shape in get_authoring_guide; id like g-p-mixed-cond. Invalid objects are rejected with exact problems. Returns a preview URL.",
    inputSchema: { type: "object", additionalProperties: false, required: ["unit"], properties: {
      unit: SCHEMAS.grammar,
      ...UPSERT_OPTS } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (ctx, a) => upload(ctx, "grammar", a.unit, a) },
];
