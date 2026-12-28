// Correct shape of every field and the JSON schemas of the upload tools: what an app shows its model, and what an error shows next to it.
import type { JsonObject } from "../../core/http/request.ts";
import type { Kind } from "./common.ts";
import { listSchema as list, textSchema as text } from "./step.ts";
import { LESSON_STEPS } from "./steps/index.ts";

const LEVEL = "\"A1\" | \"A2\" | \"B1\" | \"B2\"";
/** a track defined inside an upload */
export const TRACK_SHAPE = { id: "phrasal", name: "Phrasal Verbs", desc: "وصف قصير بالعامية", icon: "puzzle" };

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
const WHY = "<p>ليه الإجابة دي صح أو غلط، بالعامية وبالتفصيل.</p>", TIP = "<p>تلاقيها فين أو تفكر إزاي، من غير الإجابة نفسها.</p>";
const LAB = {
  id: "\"<track id>-lab01\", e.g. \"ai-lab01\". The part before the dash must be an existing track, or the id in new_track", ar: "\"المشكلة كعنوان حكاية\"", lvl: LEVEL, min: "20 (a number)",
  intro: "\"سطر أو اتنين بالعربي يخلوا المتعلم عايز يحلها\"", task: { title: "English title", text: "English message from a client or a team lead. Paragraphs split by a blank line." }, words: [{ en: "condition", ar: "شرط" }],
  sources: [{ label: "صفحة wp_trim_words()", url: "https://developer.wordpress.org/reference/functions/wp_trim_words/" }], checked: "\"2026-12-25\" (the day you compared the answers with the pages)",
  steps: [{ skill: "extract", title: "عنوان الخطوة", lead: "يعمل إيه في الخطوة دي", links: [{ label: "الصفحة", url: "https://..." }], quote: "optional short excerpt", code: "optional\n  code", lesson: "ai-p11", questions: [
    { type: "choice", q: "...", options: [{ text: "A", right: true, why: WHY }, { text: "B", why: WHY }] },
    { type: "fields", q: "...", hint: TIP, fields: [{ label: "It returns a ___", accept: ["string"], why: WHY, wrong: [{ is: ["bool"], why: WHY }] }] },
    { type: "match", q: "...", hint: TIP, pairs: [{ left: "$text", right: "The text to cut", why: WHY }, { left: "$more", right: "The ending", why: WHY }] },
    { type: "order", q: "...", hint: TIP, items: ["first", "second", "third"], why: WHY },
    { type: "write", q: "...", words: 25, criteria: [{ name: "قلت السبب", need: [["because", "so"], ["expir*"]], tip: TIP }, { name: "ذكرت الـ function", need: [["get_transient"]], tip: TIP }], model: "Your own English answer that meets every criterion.", why: WHY }] }],
};
export const SHAPES: Record<Kind, JsonObject> = {
  lesson: { ...LESSON_HEADER, ...Object.fromEntries(LESSON_STEPS.filter(s => s.shape !== undefined).map(s => [s.key, s.shape])), drill: DRILL, new_track: TRACK_SHAPE },
  grammar: { ...GRAMMAR, new_track: TRACK_SHAPE },
  article: { ...ARTICLE, new_track: TRACK_SHAPE },
  lab: { ...LAB, new_track: TRACK_SHAPE },
};
export const REQUIRED = {
  lesson: ["id", "ar", "lvl", "min", ...LESSON_STEPS.filter(s => s.required).map(s => s.key)],
  grammar: ["id", "t", "lvl", "en", "ar", "hook", "rule", "items"],
  article: ["id", "ar", "lvl", "min", "intro", "title", "text", "glossary"],
  lab: ["id", "ar", "lvl", "min", "intro", "task", "sources", "checked", "steps"],
};
export const MINIMUM = { lesson: "words 4-14, gaps 3-10 (at least 2 different answers), quiz 2-8", grammar: "items 6-60 (aim for 12-20), 3-5 wrong options each", article: "text 800 characters, and a meaning for every word of it", lab: "2 steps, one question each; every option, field, pair and criterion explained" };

const level = { type: "string", enum: ["A1", "A2", "B1", "B2"] };
// One line each on purpose: these travel with every message of every conversation. The examples live in get_authoring_guide,
// and a refused upload shows the correct shape of each wrong field (SHAPES above).
const WHY_AR = "why (Arabic, required, full)";
const labSchema = (new_track: JsonObject): JsonObject => ({ type: "object", required: REQUIRED.lab, properties: {
  id: text("<track id>-lab01"), ar: text("Arabic title: the problem, not the technology"), lvl: level, min: { type: "integer", description: "Minutes, 3-90" }, intro: text("Arabic opening, 1-2 lines"),
  task: { type: "object", description: "{title, text}: the job, in English" }, words: list("Optional [{en, ar}]: words of the task"),
  sources: list("[{label, url}]: every page the answers came from"), checked: text("YYYY-MM-DD you checked the answers against the pages"),
  steps: list("2-10 [{skill: understand|find|extract|code|decide|explain, title, lead, links?, quote?, code?, lesson?, questions: [...]}]. " +
    "Question: {type:\"choice\", q, options:[{text, right?, why}]} | {type:\"fields\", q, hint, fields:[{label with ___, accept:[], why, wrong?:[{is:[], why}]}]} | " +
    "{type:\"match\", q, hint, pairs:[{left, right, why}]} | {type:\"order\", q, hint, items:[], why} | {type:\"write\", q, words, criteria:[{name, need:[[synonyms]], tip}], model, why}"), new_track } });
/** `icons` = the icon names a track can use */
export function uploadSchemas(icons: string[]): Record<Kind, JsonObject> {
  const new_track = { type: "object", description: `NEW subject only, creates its track: {id, name, skill?, desc?, icon?, color?}. icon: ${icons.join("|")}` };
  return {
    lesson: { type: "object", required: REQUIRED.lesson, properties: {
      id: text("<track id>-p01, e.g. cm-p12"), ar: text("Lesson title in Arabic (there is no title field)"), lvl: level, min: { type: "integer", description: "Minutes, 3-30" },
      intro: text("Optional Arabic opening above the story"), ...Object.fromEntries(LESSON_STEPS.map(s => [s.key, s.schema])),
      drill: text("Optional grammar unit id to practise, e.g. g-phr"), new_track } },
    grammar: { type: "object", required: REQUIRED.grammar, properties: {
      id: text("g-p-<slug>"), t: text("Track id"), lvl: level, en: text("English name of the rule"), ar: text("Arabic title"), hook: text("Arabic opening that makes the learner curious"),
      rule: text("Full Arabic explanation in HTML: <p>, <ul><li>, <div class=\"formula\">"), ex: list("Optional 1-6 English sentences"),
      items: list(`6-60 rows ["English sentence with {answer}", [3-5 wrong options], "Arabic meaning", "${WHY_AR}"]`), new_track } },
    article: { type: "object", required: REQUIRED.article, properties: {
      id: text("<track id>-a01"), ar: text("Arabic title"), lvl: level, min: { type: "integer", description: "Reading minutes, 1-30" }, intro: text("Arabic opening, 1-2 lines, plain text (no HTML)"),
      title: text("English title"), text: text("English, 800-8000 characters, paragraphs split by a blank line"),
      glossary: list('The Arabic meaning of EVERY word of text, small ones too (in, on, was, are). A phrasal verb or expression is ONE entry, split:true if its parts are apart in the text; mark:true on 5+ useful ones; en must appear in text. e.g. [{"en":"run back","ar":"يرجع جري","split":true,"mark":true},{"en":"in","ar":"في"}]'),
      sentences: list("Optional [{en, ar, note?}]: sentences that only make sense as a whole"), new_track } },
    lab: labSchema(new_track),
  };
}
