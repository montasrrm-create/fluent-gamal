// Correct shape of every field and the JSON schemas of the upload tools: what an app shows its model, and what an error shows next to it.
import type { JsonObject } from "../../core/http/request.ts";
import type { Kind } from "./common.ts";
import { example, listSchema as list, textSchema as text } from "./step.ts";
import { LESSON_STEPS } from "./steps/index.ts";

const LEVEL = "\"A1\" | \"A2\" | \"B1\" | \"B2\"";
/** a track defined inside an upload */
export const TRACK_SHAPE = { id: "pv", name: "Phrasal Verbs", desc: "وصف قصير بالعامية", icon: "puzzle" };

const LESSON_HEADER = {
  id: "\"<track id>-p01\", e.g. \"cm-p12\". The part before the dash must be an existing track, or the id in new_track",
  ar: "\"عنوان الدرس بالعربي\" (this is the lesson title; there is no \"title\" field)",
  lvl: LEVEL, min: "10 (a number, not a string)", intro: "\"كلام عربي يشد المتعلم للقصة\"",
};
const DRILL = "\"g-phr\" or an uploaded \"g-p-...\" unit";
const GRAMMAR = {
  id: "\"g-p-<slug>\", e.g. \"g-p-mixed-cond\"", t: "\"<track id>\", an existing track, or the id in new_track", lvl: LEVEL,
  en: "\"English name of the rule\"", ar: "\"عنوان عربي\"", hook: "\"موقف أو سؤال يخلي المتعلم عايز يعرف القاعدة\"",
  rule: "\"<div class=\\\"formula\\\">have + pp</div><p><b>إمتى نستخدمه:</b></p><ul><li>نقطة</li><li>نقطة</li></ul><p>⚠️ غلطة شائعة</p>\"",
  ex: ["English example."], items: [["She {has lived} here since 2019.", ["lives", "is living", "have lived"], "هي عايشة هنا من 2019.", "<p>كلمة since 2019 بتقولك إن السكن بدأ سنة 2019 ولسه مكمّل لحد دلوقتي.</p><p>لما الحاجة تبدأ زمان وتفضل مستمرة، الإنجليزي بيستخدم have أو has + التصريف التالت: has lived.</p><p>ليه مش lives؟ لأن المضارع البسيط بيحكي عن دلوقتي بس، ومابيقولش بدأت إمتى، فمابيركبش مع since. بالعربي بنقول «ساكنة من 2019» بالمضارع، وعشان كده الغلطة دي سهلة.</p><p>وليه has مش have؟ لأن She مفرد.</p>"]],
};
const ARTICLE = {
  id: "\"<track id>-a01\", e.g. \"hp-a01\". The part before the dash must be an existing track, or the id in new_track", ar: "\"عنوان عربي يشد\"", lvl: LEVEL, min: "4 (reading minutes, a number)",
  intro: "\"سطر أو اتنين بالعربي يخلوا المتعلم عايز يقرا\"", title: "\"English title\"", text: "\"800-8000 characters of English. Paragraphs split by a blank line.\"",
  glossary: [{ en: "whispered", ar: "همس" }, { en: "turn off", ar: "يقفل", split: true }, { en: "broke the ice", ar: "كسر الجليد", mark: true }, { en: "light", ar: "خفيف", in: "a light jacket" }],
  sentences: [{ en: "That ship has sailed.", ar: "الفرصة دي ضاعت خلاص.", note: "optional" }],
};
export const SHAPES: Record<Kind, JsonObject> = {
  lesson: { ...LESSON_HEADER, ...Object.fromEntries(LESSON_STEPS.filter(s => s.shape !== undefined).map(s => [s.key, s.shape])), drill: DRILL, new_track: TRACK_SHAPE },
  grammar: { ...GRAMMAR, new_track: TRACK_SHAPE },
  article: { ...ARTICLE, new_track: TRACK_SHAPE },
};
export const REQUIRED = {
  lesson: ["id", "ar", "lvl", "min", ...LESSON_STEPS.filter(s => s.required).map(s => s.key)],
  grammar: ["id", "t", "lvl", "en", "ar", "hook", "rule", "items"],
  article: ["id", "ar", "lvl", "min", "intro", "title", "text", "glossary"],
};
export const MINIMUM = { lesson: "words 4-14, gaps 3-10 (at least 2 different answers), quiz 2-8", grammar: "items 6-60 (aim for 12-20), 3-5 wrong options each", article: "text 800 characters, and a meaning for every word of it" };

const level = { type: "string", enum: ["A1", "A2", "B1", "B2"] };
/** `icons` = the icon names a track can use */
export function uploadSchemas(icons: string[]): Record<Kind, JsonObject> {
  const new_track = { type: "object", description: `Only for a NEW subject: creates its track in this same call (no create_track needed). ${example(TRACK_SHAPE)}. icon: one of ${icons.join(", ")}.` };
  return {
    lesson: { type: "object", required: REQUIRED.lesson, properties: {
      id: text(LESSON_HEADER.id), ar: text("Lesson title in Arabic."), lvl: level, min: { type: "integer", description: "Minutes, 3-30." },
      intro: text("Arabic opening above the story that makes the learner want to read it (optional)."), ...Object.fromEntries(LESSON_STEPS.map(s => [s.key, s.schema])),
      drill: text("Optional grammar unit id: " + DRILL), new_track } },
    grammar: { type: "object", required: REQUIRED.grammar, properties: {
      id: text(GRAMMAR.id), t: text(GRAMMAR.t), lvl: level, en: text("English name of the rule."), ar: text("Arabic title."), hook: text("Arabic opening: a situation, a funny mistake or a question that makes the learner curious. Not a speech about importance."),
      rule: text("The full explanation in Arabic, simple HTML, laid out: one idea per <p>, points in <ul><li>, formula in <div class=\"formula\">. As long as it needs to be understood; no filler."),
      ex: list(`Optional: ${example(GRAMMAR.ex)}`),
      items: list(`6-60, ["sentence with {answer}", [3-5 wrong options], "Arabic meaning", "why (required): the full reason in Arabic, as you would explain it to someone who got it wrong"]: ${example(GRAMMAR.items)}`), new_track } },
    article: { type: "object", required: REQUIRED.article, properties: {
      id: text(ARTICLE.id), ar: text("Arabic title."), lvl: level, min: { type: "integer", description: "Reading minutes, 1-30." }, intro: text("One or two Arabic lines that make the learner want to read it."),
      title: text("English title."), text: text("The article, all in English, 800-8000 characters, paragraphs split by a blank line."),
      glossary: list(`The meaning of EVERY word of the text as it is used there. A phrasal verb or expression is ONE entry: a tap on any of its words shows all of it. ${example(ARTICLE.glossary)}`),
      sentences: list(`Sentences whose meaning is lost word by word: a tap on any word shows the whole sentence's meaning. ${example(ARTICLE.sentences)}`), new_track } },
  };
}
