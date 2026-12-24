// Sample data: unit tests, gallery page, Playwright layout check. Keep one LONG item to catch wrapping problems.
import type { ShadowData } from "./kind";

export const fixture: ShadowData = {
  items: [
    { en: "You must be joking!", ar: "أكيد إنت بتهزر!",
      why: "<p>كلمة must be بتتقال من غير الـ t تقريبًا، فبتسمعها «مَس بي».</p><p>علّي صوتك على أول مقطع من joking، وعدّي على الباقي بسرعة.</p>" },
    { en: "Although the app is free, it makes billions of dollars every year because it sells our attention to advertisers." },
    { en: "I can't pay $50 for that.", ar: "مش هقدر أدفع 50 دولار في دي." },
  ],
};
