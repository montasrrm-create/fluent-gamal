// Sample data: unit tests, gallery page, Playwright layout check. Keep one LONG item to catch wrapping problems.
import type { WordsData } from "./kind";

export const fixture: WordsData = {
  items: [
    { en: "give up", ar: "يستسلم / يبطّل", ex: "I will never give up on my dream, even when everybody around me says it is impossible." },
    { en: "brave", ar: "شجاع" },
    { en: "look up to", ar: "يعتبره قدوة" },
    { en: "get away with something you shouldn't do", ar: "يعمل حاجة غلط ويفلت من العقاب، ومحدش يحاسبه عليها خالص" },
    { en: "find out", ar: "يكتشف / يعرف معلومة جديدة" },
  ],
};
