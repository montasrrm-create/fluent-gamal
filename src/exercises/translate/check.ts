// Pure: compare the learner's English with the lesson's translation (no AI). The verdict only routes the item
// (mistakes, XP); the learner never sees "wrong", because another wording with the same meaning is right too.
import type { Verdict } from "@schema/result";
import { compareSentences, type WordMatch } from "../_core/compare";
import type { TranslateItem } from "./kind";

/** at least this many words typed before comparing (old behaviour: "اكتب الجملة كلها الأول") */
export const MIN_WORDS = 2;

export interface TranslateCheck {
  verdict: Verdict;
  /** 0..100, how close to the lesson's translation */
  score: number;
  /** every reference word, marked hit or missed */
  reference: WordMatch[];
}

export const enoughWords = (answer: string): boolean => answer.trim().split(/\s+/).filter(Boolean).length >= MIN_WORDS;

/** 100 → right, 85..99 → close, 60..84 → done, below 60 → wrong (goes to mistakes) */
export function verdictFor(score: number): Verdict {
  if (score >= 100) return "right";
  if (score >= 85) return "close";
  if (score >= 60) return "done";
  return "wrong";
}

export function checkTranslate(item: TranslateItem, answer: string): TranslateCheck {
  const { score, reference } = compareSentences(item.en, answer);
  return { verdict: verdictFor(score), score, reference };
}
