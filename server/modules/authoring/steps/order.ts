// {en, ar, why}: the learner sees the Arabic and rebuilds the English word by word
import { listSchema, type LessonStep } from "../step.ts";

const shape = [{ en: "I will never give up", ar: "عمري ما هستسلم", why: "<p>بالعربي بنبدأ بـ «عمري ما»، بس الإنجليزي بيبدأ بالشخص: I.</p><p>بعده will عشان الكلام عن المستقبل، وبعدها never، وبعدها الفعل give up.</p><p>كلمة never مكانها ثابت: بعد الفعل المساعد (will أو have أو can) وقبل الفعل الأساسي. زي: I have never seen it.</p><p>وماتحطش not معاها، لأن never لوحدها فيها النفي: ❌ I will not never give up.</p>" }];

export const order: LessonStep = {
  key: "order", shape, schema: listSchema("Optional 1-6 [{en: English sentence of 3-14 words, ar, why (Arabic, required)}]"),
  guide: `- order (optional, 1–6): [{"en": "English sentence, 3–14 words", "ar": "its Egyptian Arabic translation", "why": "why the words go in this order (REQUIRED)"}]. The learner sees the Arabic and rebuilds the English (split on spaces). A bare string is rejected.`,
  check(value, report) {
    if (report.list("order", value, { min: 1, max: 6, optional: true })) value.forEach((o, i) => {
      const p = `order[${i}]`;
      if (typeof o === "string") { report.add(`${p}: must be {"en": "English sentence", "ar": "its Arabic translation"} — a bare string has no Arabic`); return; }
      if (!report.object(p, o, ["en", "ar", "why"])) return;
      report.why(`${p}.why`, o.why);
      report.sentence(`${p}.en`, o.en, 120);
      const n = typeof o.en === "string" ? o.en.split(" ").length : 3;
      if (n < 3 || n > 14) report.add(`${p}.en: needs 3 to 14 words (has ${n})`);
      report.arabic(`${p}.ar`, o.ar, 200, "must be the Arabic (Egyptian) translation of en");
    });
  },
};
