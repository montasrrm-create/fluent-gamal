// {ar, en, why}: the learner types the English; AI checks it against the reference
import { listSchema, type LessonStep } from "../step.ts";

const shape = [{ ar: "أنا ساكن هنا من 5 سنين.", en: "I have lived here for five years.",
  why: "<p>بالعربي بنقول «ساكن» كأنها مضارع، عشان كده أول حاجة بتيجي في بالك I live here.</p><p>بس الجملة فيها حاجتين مع بعض: بدأت أسكن من 5 سنين، ولسه ساكن. الإنجليزي عنده زمن للحالة دي بالظبط: have + التصريف التالت، يعني I have lived.</p><p>وكلمة «من» هنا معناها مدة (5 سنين)، والمدة بتاخد for. أما since فبتيجي مع نقطة البداية: since 2021.</p>" }];

export const translate: LessonStep = {
  key: "translate", shape, schema: listSchema("Optional 1-4 [{ar: Egyptian Arabic sentence, en: English, why (Arabic, required)}]"),
  guide: `- translate (recommended, 1–4): [{"ar": "Egyptian Arabic sentence", "en": "natural English reference translation", "why": "how an Arabic thought becomes this English sentence: the tense, the word order, the word that has no direct translation (rich Arabic, REQUIRED)"}]. The learner types the English; an AI checks it (any correct wording is accepted) and corrects it. Reuse the lesson words and grammar.`,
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
