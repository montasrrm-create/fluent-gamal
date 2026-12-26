// A whole lesson: its header fields + every step of the registry.
import type { JsonObject } from "../../core/http/request.ts";
import { BUILTIN_GRAMMAR_IDS, BUILTIN_LESSON_IDS, TRACK_IDS } from "./builtin.gen.ts";
import { checkLevel, checkMixedText, GRAMMAR_ID, NEW_TRACK_HINT, type Checked, type CheckOptions } from "./common.ts";
import { Report } from "./report.ts";
import { uploadedLessonId } from "./shared/_schema/ids.gen.ts";
import { LESSON_STEPS } from "./steps/index.ts";

const HEADER = ["id", "ar", "lvl", "min", "intro", "drill"];
export const lessonIdPattern = uploadedLessonId;   // shared with the app (src/schema/shared/ids.ts)

function checkHeader(lesson: JsonObject, trackIds: string[], report: Report): void {
  const { id, drill } = lesson;
  if (typeof id !== "string" || !lessonIdPattern(trackIds).test(id))
    report.add(`id: must look like "<track>-p<number or slug>", e.g. "hp-p01" or "st-p02" (lowercase; track one of ${trackIds.join(", ")}; ${NEW_TRACK_HINT})`);
  else if (BUILTIN_LESSON_IDS.includes(id)) report.add(`id: "${id}" is a built-in lesson id`);
  report.plain("ar", lesson.ar, { min: 3, max: 120 });
  checkLevel(lesson.lvl, report);
  report.integer("min", lesson.min, 3, 30);
  report.rich("intro", lesson.intro, { optional: true });
  if (drill !== undefined && !(typeof drill === "string" && (BUILTIN_GRAMMAR_IDS.includes(drill) || GRAMMAR_ID.test(drill))))
    report.add(`drill: must be a built-in grammar unit id (${BUILTIN_GRAMMAR_IDS.join(", ")}) or an uploaded one ("g-p-...")`);
}

export function validateLesson(lesson: unknown, trackIds: string[] = TRACK_IDS, { why = true }: CheckOptions = {}): Checked {
  const report = new Report(why);
  if (!report.object("lesson", lesson, [...HEADER, ...LESSON_STEPS.map(s => s.key)])) return { ok: false, errors: report.errors };
  checkHeader(lesson, trackIds, report);
  for (const step of LESSON_STEPS) step.check(lesson[step.key], report, lesson);
  checkMixedText(lesson, report);
  return { ok: !report.errors.length, errors: report.errors };
}
