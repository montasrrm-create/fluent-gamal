// {ar, en, why}: the learner types the English; AI checks it against the reference
import { example, listSchema, type LessonStep } from "../step.ts";

const shape = [{ ar: "جملة بالعامية", en: "Its English translation.", why: "سبب اختيار الزمن أو ترتيب الكلمات هنا." }];

export const translate: LessonStep = {
  key: "translate", shape, schema: listSchema(`Optional, "why" required in each: ${example(shape)}`),
  guide: `- translate (recommended, 1–4): [{"ar": "Egyptian Arabic sentence", "en": "natural English reference translation", "why": "the structure or word choice that matters (REQUIRED)"}]. The learner types the English; an AI checks it (any correct wording is accepted) and gives a short correction. Reuse the lesson words and grammar.`,
  check(value, report) {
    if (report.list("translate", value, { min: 1, max: 4, optional: true })) value.forEach((o, i) => {
      const p = `translate[${i}]`;
      if (!report.object(p, o, ["ar", "en", "why"])) return;
      report.why(`${p}.why`, o.why);
      report.arabic(`${p}.ar`, o.ar, 200, "must be an Arabic (Egyptian) sentence");
      report.sentence(`${p}.en`, o.en, 200);
    });
  },
};
