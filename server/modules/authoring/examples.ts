// The real built-in examples in the upload format: upload id, required lvl, Arabic for each order sentence.
import type { JsonObject } from "../../core/http/request.ts";
import { EXAMPLE_GRAMMAR, EXAMPLE_LESSON } from "./builtin.gen.ts";
import { LEVELS } from "./common.ts";

const ORDER_AR: Record<string, string> = { "I will never give up": "عمري ما هستسلم", "She found out the truth": "هي عرفت الحقيقة", "He turned out to be a hero": "طلع في الآخر بطل" };

export function exampleLesson(): JsonObject {
  const { level, ...lesson } = structuredClone(EXAMPLE_LESSON);          // built-in files keep a legacy "level"
  const lvl = [lesson.lvl, level].find(l => LEVELS.includes(l as string)) ?? "A2";
  const order = (lesson.order as unknown[] | undefined ?? []).map(o => typeof o === "string" ? { en: o, ar: ORDER_AR[o] ?? "" } : o);
  return Object.assign({ id: "hp-p01", ar: lesson.ar, lvl }, lesson, { id: "hp-p01", lvl, order });
}
export function exampleGrammar(): JsonObject {
  const { level: _legacy, ...unit } = structuredClone(EXAMPLE_GRAMMAR);
  return { ...unit, id: "g-p-phrasal-2" };
}
