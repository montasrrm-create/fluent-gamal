// A lesson by id, ready to play: fetched (content service), converted when it is in the old format, validated.
// What this app cannot play is left out and reported (playable.ts); only a lesson with nothing left is an error.
import type { Lesson } from "@schema/lesson";
import { fromLegacyLesson } from "./legacyLesson";
import { playable } from "./playable";
import type { Content, ContentError } from "@services/content/content";

export type LoadError = ContentError | "invalid";
export type Loaded = { ok: true; lesson: Lesson; left?: string[] } | { ok: false; error: LoadError; details?: string[] };

export async function loadLesson(content: Content, id: string): Promise<Loaded> {
  const r = await content.lesson(id);
  if (!r.ok) return r;
  const raw = r.body.format === "legacy" ? fromLegacyLesson(r.body.data).lesson : r.body.data;
  const v = playable(raw);
  return v.ok ? v : { ok: false, error: "invalid", details: v.errors };
}
