// Everything a lesson page needs before it starts: the lesson, its grammar unit, its track, the learner's path.
import type { Catalog, Track } from "@schema/catalog";
import type { GrammarUnit } from "@schema/grammar";
import type { Lesson } from "@schema/lesson";
import { loadUnit } from "@exercises/_drill/loadUnit";
import { kindOf } from "@exercises/_player/StepPlayer";
import { loadLesson, type Loaded, type LoadError } from "@exercises/loadLesson";
import type { Services } from "@services/app";
import { DEMO } from "./demo";

export type LessonReady = { ok: true; lesson: Lesson; unit: GrammarUnit | null; track: Track | undefined; catalog: Catalog } | { ok: false; error: LoadError };

const DEMO_LOADED: Loaded = { ok: true, lesson: DEMO };
const EXPECTED = new Set<LoadError>(["sign_in", "pro_required"]);   // not problems: nothing to report

/** a problem worth knowing about goes to the error log: a lesson that did not open, or steps that were left out */
function report(log: Services["log"], id: string, loaded: Loaded): void {
  if (loaded.ok) loaded.left?.forEach(problem => { log.log("lesson_step_left_out", `${id} ${problem}`); });
  else if (!EXPECTED.has(loaded.error)) log.log(`lesson_${loaded.error}`, `${id} ${loaded.details?.[0] ?? ""}`.trim());
}

export async function loadAll({ content, log }: Services, id: string): Promise<LessonReady> {
  const [loaded, catalog] = await Promise.all([id === "demo" ? DEMO_LOADED : loadLesson(content, id), content.catalog()]);
  report(log, id, loaded);
  if (!loaded.ok) return { ok: false, error: loaded.error };
  const { lesson } = loaded;
  const unit = lesson.drill ? await loadUnit(content, lesson.drill) : null;
  if (unit && !unit.ok) log.log(`unit_${unit.error}`, `${lesson.drill} in ${id}`);   // the lesson still opens, without it
  return { ok: true, lesson, unit: unit?.ok ? unit.unit : null, track: catalog.tracks.find(t => t.id === lesson.track), catalog };
}

/** everything the lesson says, in the order it is met (warmed up so taps play at once); each type knows its own */
export const spoken = ({ words, steps }: Lesson): string[] =>
  [...steps.flatMap(s => kindOf(s.type)?.says?.(s.data) ?? []), ...words.map(w => w[0])].filter(t => t !== "");
