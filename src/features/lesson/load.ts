// A lesson by id, ready to play: fetched (content service), converted when it is in the old format, validated.
// An invalid lesson is never played half-broken: it becomes an error the screen explains (and the log records).
import { Lesson } from "@schema/lesson";
import { fromLegacyLesson } from "@exercises/legacyLesson";
import { validateLesson } from "@exercises/validate";
import type { Content, ContentError } from "@services/content/content";

export type LoadError = ContentError | "invalid";
export type Loaded = { ok: true; lesson: Lesson } | { ok: false; error: LoadError; details?: string[] };

export async function loadLesson(content: Content, id: string): Promise<Loaded> {
  const r = await content.lesson(id);
  if (!r.ok) return r;
  const raw = r.body.format === "legacy" ? fromLegacyLesson(r.body.data).lesson : r.body.data;
  const v = validateLesson(raw);
  if (!v.ok) return { ok: false, error: "invalid", details: v.errors };
  return { ok: true, lesson: Lesson.parse(raw) };
}
