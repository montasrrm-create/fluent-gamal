// Everything a lesson page needs before it starts: the lesson, its grammar unit, its track, the learner's path.
import type { Catalog, Track } from "@schema/catalog";
import type { GrammarUnit } from "@schema/grammar";
import type { Lesson } from "@schema/lesson";
import { loadUnit } from "@exercises/_drill/loadUnit";
import { loadLesson, type LoadError } from "@exercises/loadLesson";
import type { Services } from "@services/app";
import { DEMO } from "./demo";

export type LessonReady = { ok: true; lesson: Lesson; unit: GrammarUnit | null; track: Track | undefined; catalog: Catalog } | { ok: false; error: LoadError };

const EXPECTED = new Set<LoadError>(["sign_in", "pro_required"]);   // not problems: nothing to report

export async function loadAll({ content, log }: Services, id: string): Promise<LessonReady> {
  const [loaded, catalog] = await Promise.all([id === "demo" ? { ok: true as const, lesson: DEMO } : loadLesson(content, id), content.catalog()]);
  if (!loaded.ok) {
    if (!EXPECTED.has(loaded.error)) log.log(`lesson_${loaded.error}`, `${id} ${loaded.details?.[0] ?? ""}`.trim());
    return { ok: false, error: loaded.error };
  }
  const { lesson } = loaded;
  const unit = lesson.drill ? await loadUnit(content, lesson.drill) : null;
  if (unit && !unit.ok) log.log(`unit_${unit.error}`, `${lesson.drill} in ${id}`);   // the lesson still opens, without it
  return { ok: true, lesson, unit: unit?.ok ? unit.unit : null, track: catalog.tracks.find(t => t.id === lesson.track), catalog };
}

/** everything the lesson says, in the order it is met (warmed up so taps play at once) */
export function spoken({ words, steps }: Lesson): string[] {
  const texts = steps.flatMap(s => {
    const d = s.data as { title?: unknown; text?: unknown; items?: unknown };
    if (s.type === "story") return [d.title, String(d.text ?? "").replace(/\[([^\]|]+)(?:\|[^\]]+)?\]/g, "$1")];
    return s.type === "shadow" && Array.isArray(d.items) ? d.items.map(x => (x as { en?: unknown }).en) : [];
  });
  return [...texts, ...words.map(w => w[0])].filter((t): t is string => typeof t === "string" && t !== "");
}
