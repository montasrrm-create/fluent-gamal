// shadow (repeat aloud) and mission (free speaking / writing): no right answer to check
import { listSchema, type LessonStep } from "../step.ts";

const shadowShape = [{ en: "Don't give up.", ar: "ماتستسلمش.",
  why: "<p>الجملة 3 كلمات مكتوبة، بس بتتقال كأنها كلمة واحدة.</p><p>حرف الـ t في Don't تقريبًا مابيتسمعش، لأن بعده صوت g على طول.</p><p>وآخر give بيلزق في أول up، فبتسمع «gi-vup».</p><p>الضغط كله على up: علّي صوتك عندها، وعدّي على الباقي بسرعة.</p>" }];
const missionShape = ["Tell a friend about a time you almost gave up. What changed?", "ابدأ بـ: Last year I almost…",
  "<p>هنا مفيش إجابة واحدة صح. المهم تحكي حاجة حصلت فعلًا، فتستخدم الماضي: gave up و found out.</p><p>الحكاية الحلوة فيها لحظة اتقلبت فيها الأمور، فاستخدم But then قبلها.</p>"];

export const shadow: LessonStep = {
  key: "shadow", shape: shadowShape, schema: listSchema("Optional 1-6 [{en, ar, why}]: sentences to repeat aloud; why (Arabic, required) = how they sound"),
  guide: `- shadow (optional, 1–6): [{"en": "English sentence to repeat aloud", "ar": "its Arabic meaning (optional)", "why": "how it really sounds (rich Arabic, REQUIRED)"}]. Choose lines
  that are fun to say. The why is shown after speaking: which words melt into each other, where the voice goes up, the sound Egyptians usually miss and how to make it. A bare string is rejected.`,
  check(value, report) {
    if (report.list("shadow", value, { min: 1, max: 6, optional: true })) value.forEach((s, i) => {
      const p = `shadow[${i}]`;
      if (typeof s === "string" && !report.strict) { report.sentence(p, s, 160); return; }
      if (typeof s === "string") { report.add(`${p}: must be {"en": "English sentence", "why": "how it is pronounced (Arabic)"}`); return; }
      if (!report.object(p, s, ["en", "ar", "why"])) return;
      report.sentence(`${p}.en`, s.en, 160);
      if (s.ar !== undefined) report.arabic(`${p}.ar`, s.ar, 200, "must be the Arabic meaning of en");
      report.why(`${p}.why`, s.why);
    });
  },
};
export const mission: LessonStep = {
  key: "mission", shape: missionShape, schema: listSchema("Optional, ONE task as a flat list of 3 strings (not a list of lists): [\"English task\", \"Arabic hint or empty\", \"why (Arabic, required)\"]"),
  guide: `- mission (optional): ["open English speaking/writing task", "Arabic hint, or """, "why (rich Arabic, REQUIRED)"]. A task the learner WANTS to do: their own opinion, story, joke or dream about
  the subject they love. The why is shown after they finish: what makes an answer to this task good, which words and structures of the lesson fit and where, and a sample line or two.`,
  check(value, report) {
    if (value === undefined) return;
    if (!Array.isArray(value) || value.length < 1 || value.length > 3) { report.add(`mission: must be ["English task/question", "Arabic hint" or "", "why (Arabic)"]`); return; }
    report.plain("mission[0]", value[0], { max: 2000 });
    if (value[1] !== undefined && value[1] !== "") report.plain("mission[1]", value[1], { max: 2000 });
    report.why("mission[2]", value[2]);
  },
};
