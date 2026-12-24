// Old-format lesson → this step's data. Old fields: `mission: [task (English), example/hint (Arabic or English), why?]`
// and `words: [english, arabic, example][]` (only the English is kept, as the words to try using).
// Pure; undefined when there is nothing to convert.
import { whyIn } from "../_core/legacyWhy";
import type { MissionData } from "./kind";

const text = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

function lessonWords(words: unknown): string[] {
  if (!Array.isArray(words)) return [];
  const out = words.map(w => (Array.isArray(w) ? text(w[0]) : "")).filter(Boolean);
  return [...new Set(out)];
}

export function fromLegacy(L: Record<string, unknown>): MissionData | undefined {
  if (!Array.isArray(L.mission)) return undefined;
  const task = text(L.mission[0]);
  if (!task) return undefined;
  const example = text(L.mission[1]);
  const words = lessonWords(L.words);
  return { task, ...(example ? { example } : {}), ...(words.length ? { words } : {}), ...whyIn(L.mission) };
}
