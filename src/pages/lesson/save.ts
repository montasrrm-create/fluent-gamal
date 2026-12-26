// What playing a lesson changes in the learner's progress: every item, the place they stopped, and the end.
import type { Catalog, Track } from "@schema/catalog";
import type { Lesson } from "@schema/lesson";
import type { EndInfo } from "@features/lesson/LessonEnd";
import type { Summary } from "@features/lesson/run";
import type { Services } from "@services/app";
import { stepHref } from "@services/path/links";
import { levelProgress, pathNext, type PathInput } from "@services/path/path";
import { openMistakes } from "@services/progress/mistakes";
import { lessonMilestones } from "@services/progress/milestones";
import { bitSkills, recordSkills } from "@services/progress/skills";
import { enterLesson, forgetLessonPlace, isCurrentLesson, saveLessonPlace } from "@services/progress/place";
import { addWords, FIRST_DONE_BONUS, markLessonDone } from "@services/progress/rules";

export interface Playing { lesson: Lesson; track: Track | undefined; catalog: Catalog; onPath: boolean; openedAt: number }

const pathInput = (s: Services, catalog: Catalog): PathInput => ({ state: s.progress.get(), catalog, plan: s.plan.get() });

/** part of the personal path? opened from it, already its place, or simply its next lesson. Anything else (profile,
 *  topics, a shared link) must not move the home page's «كمّل». */
export function isOnPath(s: Services, catalog: Catalog, id: string, fromPath: boolean): boolean {
  if (fromPath || isCurrentLesson(s.progress.get(), id)) return true;
  if (s.progress.get().cur) return false;
  const next = pathNext(pathInput(s, catalog));
  return next?.kind === "lesson" && next.id === id;
}

export function saveStep(s: Services, p: Playing, step: number): void {
  saveLessonPlace(s.store, p.lesson.id, step);
  if (p.onPath) s.progress.update(st => enterLesson(st, p.lesson.id, step, Date.now()));
}

/** the questions review holds from this lesson (and from its grammar step, saved since it was opened) */
function waitingFrom(s: Services, p: Playing) {
  const own = openMistakes(s.progress.get()).filter(m => m.key.startsWith(`L:${p.lesson.id}:`) || (m.key.startsWith("G:") && m.at >= p.openedAt));
  return { mistakes: own.filter(m => !m.skipped).length, later: own.filter(m => m.skipped).length };
}

export function finish(s: Services, p: Playing, summary: Summary): EndInfo {
  const { lesson, track, catalog } = p, today = s.progress.today(), first = !s.progress.get().done[lesson.id];
  const words = lesson.words.filter(w => !s.progress.get().srs[w[0]]).length;
  s.progress.update(st => addWords(markLessonDone(st, lesson.id, summary.points, today), lesson.words, today));
  forgetLessonPlace(s.store, lesson.id);
  const lv = levelProgress(pathInput(s, catalog), lesson.lvl), skill = bitSkills(s.progress.get(), catalog, s.plan.get()).find(k => k.id === lesson.track);
  s.progress.update(st => recordSkills(st, skill ? [skill] : [], today));
  s.celebrations.apply(st => lessonMilestones(st, {
    track: { id: lesson.track, name: skill?.name ?? track?.name ?? "", finished: Boolean(skill?.earned) },
    level: { name: lv.level, finished: lv.total > 0 && lv.done === lv.total },
  }, today));
  s.audio.sfx("done");
  const next = pathNext(pathInput(s, catalog));
  return { bonus: first ? FIRST_DONE_BONUS : 0, words, waiting: waitingFrom(s, p), next: next ? { title: next.title, href: stepHref(next) } : null };
}
