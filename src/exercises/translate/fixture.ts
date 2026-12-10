// Sample data: unit tests, gallery page, Playwright layout check. Keep one LONG item to catch wrapping problems.
import type { TranslateData } from "./kind";

export const fixture: TranslateData = {
  items: [
    { ar: "نيفيل كان خايف، بس عمره ما استسلم.", en: "Neville was scared, but he never gave up." },
    {
      ar: "أنا معتبر أهلي قدوة عشان عمرهم ما استسلموا، حتى لما الدنيا كانت صعبة جدًا عليهم والفلوس كانت قليلة ومكانوش لاقيين شغل.",
      en: "I look up to my parents because they never gave up, even when life was really hard for them, money was short and they could not find work.",
    },
    { ar: "عندي 50 جنيه بس.", en: "I only have 50 pounds." },
  ],
};
