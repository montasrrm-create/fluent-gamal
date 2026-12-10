// Old lesson → this step's data. Old shape: quiz: [question, options[], correctIndex | -1 (opinion), why?][].
// Pure; undefined when the old lesson has no quiz. Rows that are not even the right shape are skipped (the new
// schema validates the result, so a bad value surfaces there with its path).
import type { QuizData, QuizItem } from "./kind";

const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === "string");

function row(r: unknown): QuizItem | undefined {
  if (!Array.isArray(r)) return undefined;
  const [q, options, idx, why] = r as unknown[];
  if (typeof q !== "string" || !isStrings(options) || typeof idx !== "number") return undefined;
  const item: QuizItem = { q, options, answer: idx === -1 ? null : idx };
  if (typeof why === "string" && why.trim()) item.why = why;
  return item;
}

export function fromLegacy(L: Record<string, unknown>): QuizData | undefined {
  if (!Array.isArray(L.quiz) || L.quiz.length === 0) return undefined;
  const items = L.quiz.map(row).filter((i): i is QuizItem => i !== undefined);
  return items.length ? { items } : undefined;
}
