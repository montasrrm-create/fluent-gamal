// What one drill answer changes in the learner's progress: mastery, points, «غلطاتك».
import type { McqMistake } from "@schema/mistake";
import { shuffle } from "../_core/random";
import type { Progress } from "@services/progress/progress";
import { answerItem, finishRound } from "@services/progress/gram";
import { addXP, answerMistake, recordMistake, saveForLater } from "@services/progress/rules";
import { gapText, optionLabel, parseItem } from "./item";
import { accuracy, bonusOf, keyOf, type PoolItem, type Round } from "./round";

/** the item as review asks it again */
export function drillMistake(q: PoolItem): McqMistake {
  const it = q.unit.items[q.index];
  const p = parseItem(it ?? { sentence: "{-}", wrong: ["-"], ar: "" });
  return {
    t: "mcq", ar: p.ar ? `كمّل الجملة: ${p.ar}` : "كمّل الجملة", q: gapText(p),
    opts: shuffle([p.answer, ...shuffle(p.wrong).slice(0, 3)]).map(optionLabel), a: optionLabel(p.answer),
    say: p.full, why: p.why, src: q.unit.title,
  };
}

export interface DrillAnswer { good: boolean; gaveUp: boolean; points: number }

export function recordAnswer(progress: Progress, q: PoolItem, a: DrillAnswer, now: number): void {
  const key = `G:${keyOf(q)}`, today = progress.today();
  progress.update(s => {
    const known = answerItem(s, q.unit.id, q.index, a.good);
    if (a.good) return addXP(answerMistake(known, key, true, now), a.points, today);
    return a.gaveUp ? saveForLater(known, key, { ...drillMistake(q) }, now) : recordMistake(known, key, { ...drillMistake(q) }, now);
  });
}

/** @returns the bonus points */
export function recordRound(progress: Progress, r: Round, units: string[]): number {
  const acc = accuracy(r), bonus = bonusOf(acc);
  progress.update(s => finishRound(s, { units, accuracy: acc, bonus }, progress.today()));
  return bonus;
}
