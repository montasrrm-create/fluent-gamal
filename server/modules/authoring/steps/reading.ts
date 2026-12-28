// note (the grammar idea) and skill (the real-life takeaway): explanations to read, nothing to answer
import { objectSchema, type LessonStep } from "../step.ts";
import { pairs } from "./words.ts";

const noteShape = { title: "عنوان عربي", html: "<p>شرح بالعربي</p>", ex: ["English example."] };
const skillShape = { name: "اسم المهارة", title: "عنوان عربي", html: "<p>شرح بالعربي</p>", terms: [["term", "معناه"], ["other term", "معناه"]] };

export const note: LessonStep = {
  key: "note", shape: noteShape, schema: objectSchema("Optional grammar note {title (Arabic), html (Arabic), ex: [1-5 English sentences]}"),
  guide: "- note (optional): {title: plain Arabic, html: rich Arabic explanation of the grammar idea, in full: when it is used, how it is built, what it is confused with, with examples, ex: [1–5 English example sentences]}.",
  check(value, report) {
    if (value === undefined || !report.object("note", value, ["title", "html", "ex"])) return;
    report.plain("note.title", value.title, { max: 100 });
    report.explanation("note.html", value.html);
    if (report.list("note.ex", value.ex, { min: 1, max: 5, optional: true })) value.ex.forEach((s, i) => { report.sentence(`note.ex[${i}]`, s, 160); });
  },
};
export const skill: LessonStep = {
  key: "skill", shape: skillShape, schema: objectSchema("Recommended real-life skill {name, title, html (Arabic), terms: [2-5 [English, Arabic]]}"),
  guide: `- skill (recommended): {name: plain Arabic skill name ≤40 (e.g. "تحليل الشخصية", "حسّ البيزنس", "الإقناع"), title: plain Arabic ≤100, html: rich Arabic — the real-life skill the story teaches beyond English, explained until the learner could use it today: how it works, an example from the story, an example from real life; practical and fun, key English terms in <span class="en">, terms (optional, 2–5): [["English term", "Arabic meaning"]]}.
  The learner must feel they learned something useful AND English. Explain any show/book context the learner needs; never assume they know it.`,
  check(value, report) {
    if (value === undefined || !report.object("skill", value, ["name", "title", "html", "terms"])) return;
    report.plain("skill.name", value.name, { min: 3, max: 40 });
    report.plain("skill.title", value.title, { min: 3, max: 100 });
    report.explanation("skill.html", value.html);
    pairs(report, "skill.terms", value.terms, { min: 2, max: 5, en: 60, ar: 120, expected: `["English term", "Arabic meaning"]` });
  },
};
