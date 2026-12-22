// Correct shape of every field and the JSON schemas of the upload tools: what an app shows its model, and what an error shows next to it.
import type { JsonObject } from "../../core/http/request.ts";
import { example, listSchema as list, textSchema as text } from "./step.ts";
import { LESSON_STEPS } from "./steps/index.ts";

const LEVEL = "\"A1\" | \"A2\" | \"B1\" | \"B2\"";
/** a track defined inside an upload */
export const TRACK_SHAPE = { id: "pv", name: "Phrasal Verbs", desc: "وصف قصير بالعامية", icon: "puzzle" };

const LESSON_HEADER = {
  id: "\"<track id>-p01\", e.g. \"cm-p12\". The part before the dash must be an existing track, or the id in new_track",
  ar: "\"عنوان الدرس بالعربي\" (this is the lesson title; there is no \"title\" field)",
  lvl: LEVEL, min: "10 (a number, not a string)", intro: "\"سطر عربي قصير\"",
};
const DRILL = "\"g-phr\" or an uploaded \"g-p-...\" unit";
const GRAMMAR = {
  id: "\"g-p-<slug>\", e.g. \"g-p-mixed-cond\"", t: "\"<track id>\", an existing track, or the id in new_track", lvl: LEVEL,
  en: "\"English name of the rule\"", ar: "\"عنوان عربي\"", hook: "\"ليه القاعدة دي مهمة\"",
  rule: "\"<div class=\\\"formula\\\">have + pp</div><p><b>إمتى نستخدمه:</b></p><ul><li>نقطة</li><li>نقطة</li></ul><p>⚠️ غلطة شائعة</p>\"",
  ex: ["English example."], items: [["She {has lived} here since 2019.", ["lives", "is living", "have lived"], "هي عايشة هنا من 2019.", "كلمة since معناها إن الحاجة بدأت ولسه مستمرة، فبنقول has lived. أما lives فمابتجيش مع since."]],
};
export const SHAPES: { lesson: JsonObject; grammar: JsonObject } = {
  lesson: { ...LESSON_HEADER, ...Object.fromEntries(LESSON_STEPS.filter(s => s.shape !== undefined).map(s => [s.key, s.shape])), drill: DRILL, new_track: TRACK_SHAPE },
  grammar: { ...GRAMMAR, new_track: TRACK_SHAPE },
};
export const REQUIRED = {
  lesson: ["id", "ar", "lvl", "min", ...LESSON_STEPS.filter(s => s.required).map(s => s.key)],
  grammar: ["id", "t", "lvl", "en", "ar", "hook", "rule", "items"],
};
export const MINIMUM = { lesson: "words 4-14, gaps 3-10 (at least 2 different answers), quiz 2-8", grammar: "items 6-60 (aim for 12-20), 3-5 wrong options each" };

const level = { type: "string", enum: ["A1", "A2", "B1", "B2"] };
/** `icons` = the icon names a track can use */
export function uploadSchemas(icons: string[]): { lesson: JsonObject; grammar: JsonObject } {
  const new_track = { type: "object", description: `Only for a NEW subject: creates its track in this same call (no create_track needed). ${example(TRACK_SHAPE)}. icon: one of ${icons.join(", ")}.` };
  return {
    lesson: { type: "object", required: REQUIRED.lesson, properties: {
      id: text(LESSON_HEADER.id), ar: text("Lesson title in Arabic."), lvl: level, min: { type: "integer", description: "Minutes, 3-30." },
      intro: text("One Arabic line above the story (optional)."), ...Object.fromEntries(LESSON_STEPS.map(s => [s.key, s.schema])),
      drill: text("Optional grammar unit id: " + DRILL), new_track } },
    grammar: { type: "object", required: REQUIRED.grammar, properties: {
      id: text(GRAMMAR.id), t: text(GRAMMAR.t), lvl: level, en: text("English name of the rule."), ar: text("Arabic title."), hook: text("1-2 Arabic sentences: why it matters."),
      rule: text("The full explanation in Arabic, simple HTML, laid out: one idea per <p>, points in <ul><li>, formula in <div class=\"formula\">. Detailed is fine, filler is not."),
      ex: list(`Optional: ${example(GRAMMAR.ex)}`),
      items: list(`6-60, ["sentence with {answer}", [3-5 wrong options], "Arabic meaning", "why it is right, in Arabic (required)"]: ${example(GRAMMAR.items)}`), new_track } },
  };
}
