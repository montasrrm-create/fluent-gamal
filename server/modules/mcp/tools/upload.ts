import { uploadSchemas, type Kind } from "../../authoring/index.ts";
import { TRACK_ICONS } from "../../tracks/index.ts";
import { uploadAnswer } from "../notices.ts";
import { AGAIN, type Tool, type ToolContext } from "../tool.ts";
import type { JsonObject } from "../../../core/http/request.ts";

const SCHEMAS = uploadSchemas(TRACK_ICONS);
const UPSERT_OPTS = {
  dry_run: { type: "boolean", description: "true = only check: all errors (or ok), nothing saved." },
  publish: { type: "boolean", description: "Omit: new items are PUBLISHED, existing keep their status. false ONLY if the owner asked for a draft." },
  tier: { type: "string", enum: ["free", "pro"], description: "Omit: new = pro, existing = unchanged." },
  sort: { type: "integer", description: "Order in its track. Omit: end / unchanged." },
  again: AGAIN,
};
export async function upload({ services, origin }: ToolContext, kind: Kind, input: unknown, { publish, tier, sort, dry_run, again }: JsonObject): Promise<JsonObject> {
  const done = await services.publishing.upsert(kind, input, { publish, tier, sort, again }, dry_run === true);
  if (!done.dryRun && !done.unchanged) await services.repeats.forget(`patch|${done.row.id}|`);        // replaced whole: old patches may be wanted again
  const similar = done.created ? await services.library.similar(done.row.title, { track: done.row.track, item: done.row.id, keepOwnItems: true }) : null;
  return uploadAnswer(origin, done, similar);
}

export const uploadTools: Tool[] = [
  { name: "upsert_lesson", title: "Create or replace a lesson",
    description: "Save a lesson. Read get_authoring_guide first; a refusal lists every problem with the correct shape.",
    inputSchema: { type: "object", additionalProperties: false, required: ["lesson"], properties: {
      lesson: SCHEMAS.lesson,
      ...UPSERT_OPTS } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (ctx, a) => upload(ctx, "lesson", a.lesson, a) },
  { name: "upsert_grammar_unit", title: "Create or replace a grammar unit / test",
    description: "Save a grammar unit or a test (items mixed from several rules). Shape: get_authoring_guide.",
    inputSchema: { type: "object", additionalProperties: false, required: ["unit"], properties: {
      unit: SCHEMAS.grammar,
      ...UPSERT_OPTS } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (ctx, a) => upload(ctx, "grammar", a.unit, a) },
  { name: "upsert_article", title: "Create or replace a reading article (قراءة)",
    description: "Save a reading article (قراءة): an English text of 800-8000 characters where every word can be tapped for the Arabic meaning you write. Shape: get_authoring_guide section C.",
    inputSchema: { type: "object", additionalProperties: false, required: ["article"], properties: {
      article: SCHEMAS.article,
      ...UPSERT_OPTS } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (ctx, a) => upload(ctx, "article", a.article, a) },
  { name: "upsert_lab", title: "Create or replace a lab (تطبيق عملي)",
    description: "Save a lab (تطبيق عملي): a real job solved from REAL documentation, graded by the rules you write. Open the source pages first. Shape: get_authoring_guide section D.",
    inputSchema: { type: "object", additionalProperties: false, required: ["lab"], properties: {
      lab: SCHEMAS.lab,
      ...UPSERT_OPTS } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (ctx, a) => upload(ctx, "lab", a.lab, a) },
];
