// Sample data: unit tests, gallery page, Playwright layout check. The task is LONG and the example mixes Arabic
// and English, to catch wrapping and direction problems.
import type { MissionData } from "./kind";

export const fixture: MissionData = {
  task: "Pick a character you love (book, film, series or game). Answer the 3 questions: What do they want? What are they afraid of? How did they change? Write 4–6 sentences with 2 of the new words from this lesson (stand up to, find out…).",
  example: "اختار شخصية بتحبها وجاوب على الـ 3 أسئلة. مثلًا: At first, he was… but he turned out to be… He never gave up because…",
  why: "<p>هنا مفيش إجابة واحدة صح. المهم تبيّن إن الشخصية اتغيّرت، فابدأ بالأول وبعدين الآخر.</p><p>مثال: At first, he was shy. In the end, he turned out to be brave.</p>",
  words: ["give up", "stand up to", "find out", "turn out", "catch up (with)", "brave / bravery"],
};
