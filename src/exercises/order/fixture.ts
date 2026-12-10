// Sample data for this type: used by the unit tests, the gallery page and the Playwright layout check.
// Keep one LONG sentence in it (12–14 words), so a wrapping problem shows up in the gallery before it reaches a learner.
import type { OrderData } from "./kind";

export const fixture: OrderData = {
  items: [
    { en: "I will never give up", ar: "عمري ما هستسلم" },
    { en: "She found out the truth", ar: "هي عرفت الحقيقة" },
    {
      en: "My manager asked me to send the final report before the meeting tomorrow morning.",
      ar: "المدير بتاعي طلب مني أبعت التقرير النهائي قبل الاجتماع بكرة الصبح.",
    },
  ],
};
