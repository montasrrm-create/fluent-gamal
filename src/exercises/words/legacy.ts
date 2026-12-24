// Old-format lesson → this step's data. Old field: `words: [english, arabic, example?, why?][]`.
// Pure; undefined when there is nothing to convert.
import type { WordsData } from "./kind";

type Word = WordsData["items"][number];

function toWord(w: unknown): Word | undefined {
  if (!Array.isArray(w)) return undefined;
  const [en, ar, ex, why] = w as unknown[];
  if (typeof en !== "string" || typeof ar !== "string") return undefined;
  const e = en.trim(), a = ar.trim(), s = typeof ex === "string" && !/[\u0600-\u06FF]/.test(ex) ? ex.trim() : "";
  return e && a ? { en: e, ar: a, ...(s ? { ex: s } : {}), ...(typeof why === "string" && why.trim() ? { why: why.trim() } : {}) } : undefined;
}

export function fromLegacy(L: Record<string, unknown>): WordsData | undefined {
  if (!Array.isArray(L.words)) return undefined;
  const items = L.words.map(toWord).filter((w): w is Word => w !== undefined);
  return items.length ? { items } : undefined;
}
