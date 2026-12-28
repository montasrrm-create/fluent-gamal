// Every refusal says what was (not) saved, the correct shape of each wrong field, and the next step.
import { ARTICLE_ID, BUILTIN_GRAMMAR_IDS, BUILTIN_LESSON_IDS, LAB_ID, SHAPES } from "../../authoring/index.ts";
import type { JsonObject } from "../../../core/http/request.ts";
import type { Tool } from "../tool.ts";
import { UPLOADS } from "./callShape.ts";

/** the ids that exist, to suggest from */
export interface Known { trackIds: string[]; ids: string[] }
interface Failure { tool: Tool; args: JsonObject; out: JsonObject; errors: string[] | null; known: Known }

const DID_YOU_MEAN: Record<string, string | undefined> = { title: "ar (the Arabic title)", name: "ar (the Arabic title)", titleAr: "ar", arabic_title: "ar", text: "story.text", story_title: "story.title",
  exercises: "gaps and quiz", questions: "quiz", examples: "note.ex", track: "nothing: the track is the first part of the id", explanation: "note (lesson) or rule (grammar unit)",
  description: "intro or hook", grammar: "note" };
const TOOL_ALIASES: [RegExp, string][] = [[/(^|_)labs?(_|$)|activity|practical/, "upsert_lab"], [/article|reading|passage/, "upsert_article"], [/lesson/, "upsert_lesson"], [/grammar|unit|test|exam|quiz/, "upsert_grammar_unit"], [/track|section|category/, "create_track"], [/publish|status|draft/, "set_status"], [/patch|edit|fix|update_(lesson|content|unit|article|lab)/, "patch_content"], [/next_?id/, "get_next_id"],
  [/delete|remove/, "delete_content"], [/guide|help|schema|rules/, "get_authoring_guide"], [/list|content|search|find/, "list_content"]];

export function unknownTool(name: unknown, tools: Tool[]): JsonObject {
  const wanted = String(name), hit = TOOL_ALIASES.find(([re]) => re.test(wanted.toLowerCase()));
  return { ok: false, error: `there is no tool called "${wanted}"`, ...(hit ? { use_instead: hit[1] } : {}), available_tools: tools.map(t => t.name),
    next: "Nothing was changed. Call one of the available tools. New to this server? Start with get_authoring_guide." };
}
export const crashed = (tool: Tool, e: unknown): JsonObject => ({ ok: false, error: `the server failed while running ${tool.name}: ${e instanceof Error ? e.message : String(e)}`,
  next: "This is a server problem, not a mistake in your input: do not rewrite the content. For an upload, first check with get_content whether it was saved. Try the same call once more; if it fails again, stop and tell the owner this exact message." });

function suggestTrackId(name: unknown, taken: string[]): string | null {
  const words = (typeof name === "string" ? name : "").toLowerCase().match(/[a-z]+/g) ?? [];
  const base = (words.length > 1 ? words.map(w => w[0]).join("") : (words[0] ?? "").slice(0, 4)).slice(0, 10);
  if (base.length < 2) return null;
  return [base, ...[2, 3, 4, 5, 6, 7, 8, 9].map(i => `${base}${i}`)].find(id => !taken.includes(id)) ?? null;
}
/** a patch is checked like an upload of the kind its id says */
const patched = (id: unknown): { kind: "lesson" | "grammar" | "article" | "lab" } | undefined => typeof id !== "string" ? undefined
  : { kind: id.startsWith("g-") ? "grammar" : ARTICLE_ID.test(id) ? "article" : LAB_ID.test(id) ? "lab" : "lesson" };

function uploadRefused({ tool, args, out, errors }: Failure): boolean {
  const patch = tool.name === "patch_content", upload = patch ? patched(args.id) : UPLOADS[tool.name];
  if (!upload || !errors) return false;
  const shapes = SHAPES[upload.kind], fields = new Set<string>();
  out.errors = errors.map(e => {
    const meant = upload.kind === "lab" ? undefined : DID_YOU_MEAN[/unknown field "([^"]+)"/.exec(e)?.[1] ?? ""], field = /^[a-z_]+/.exec(e)?.[0];
    if (meant) return `${e}. You probably mean: ${meant}`;
    if (field && shapes[field] !== undefined) fields.add(field);
    return e;
  });
  if (fields.size && !out.correct_call) out.correct_shape = Object.fromEntries([...fields].map(f => [f, shapes[f]]));
  delete out.hint;
  if (errors.some(e => e.startsWith("already done"))) {
    out.next = "Nothing was saved and nothing is needed: it is already there. Do not send it again.";
    return true;
  }
  if (patch) {
    out.next = "Nothing was saved. The errors are about the whole item after your change (older items must be completed too). Fix them all in one patch_content call with fields, edits, remove or append; dry_run:true checks first.";
    return true;
  }
  out.next = `Nothing was saved, so nothing needs undoing. Fix the ${errors.length === 1 ? "error" : `${errors.length} errors`} above in one go, then call ${tool.name} once with the FULL object (not only the changed parts). ` +
    "If the same error comes back, do not keep guessing: call get_authoring_guide and copy the shape of its real example.";
  return true;
}
function trackRefused({ tool, args, out, errors, known }: Failure): boolean {
  if (tool.name !== "create_track" || !errors) return false;
  const id = suggestTrackId(args.name, known.trackIds);
  if (id && errors.some(e => e.startsWith("id:"))) out.suggested_call = { ...args, id };
  out.next = `No track was created. ${out.suggested_call ? "Call create_track again with suggested_call." : "Fix the errors and call create_track again."} If the track you want already exists (see list_tracks), skip this step and upload into it.`;
  return true;
}
function itemMissing({ args, out, known }: Failure): boolean {
  const { id } = args;
  if (typeof out.error !== "string" || !out.error.startsWith("no uploaded item") || typeof id !== "string") return false;
  if (BUILTIN_LESSON_IDS.includes(id) || BUILTIN_GRAMMAR_IDS.includes(id)) {
    out.error = `"${id}" is built into the app: it exists for learners, but it cannot be read, edited, moved or deleted here`;
    out.next = "Nothing is wrong and nothing was changed. These tools work only on uploaded items (from list_content). To offer another version, upload a new item with its own id.";
    return true;
  }
  const near = known.ids.filter(x => x.split(/-(?:[pa]|lab)/)[0] === id.split(/-(?:[pa]|lab)/)[0]).slice(0, 20);
  if (near.length) out.uploaded_ids_with_same_prefix = near;
  out.next = "Nothing was changed. Take the exact id from list_content; do not guess ids.";
  return true;
}
function trackMissing({ out }: Failure): boolean {
  if (typeof out.error !== "string" || !out.error.startsWith("no track")) return false;
  out.next = "Use one of the ids in tracks. If the subject is new, create its track with create_track (or new_track inside the upload).";
  return true;
}
export function explain(tool: Tool, args: JsonObject, refusal: JsonObject, known: Known): JsonObject {
  const out = { ...refusal }, errors = Array.isArray(out.errors) ? out.errors as string[] : null;
  [uploadRefused, trackRefused, itemMissing, trackMissing].some(explained => explained({ tool, args, out, errors, known }));
  out.next ??= `Nothing was changed. Fix what the error says and call ${tool.name} again once.`;
  return out;
}
