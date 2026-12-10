// Sample data: unit tests, gallery page, Playwright layout check. Keep one LONG item to catch wrapping problems.
import type { QuizData } from "./kind";

export const fixture: QuizData = {
  items: [
    {
      q: "In \"know\", which letter is silent?",
      options: ["n", "k", "o", "w"],
      answer: 1,
      why: "الـ <b class='en'>k</b> قبل n في أول الكلمة مابتتنطقش: <span class='en'>know, knife, knee</span>.",
    },
    {
      q: "Your manager asks you to stay late on Thursday to finish a report, but you already promised your sister you would pick her up from the airport. Which answer is the most polite and clear way to say no?",
      options: [
        "I'm sorry, I can't stay late on Thursday. I promised to pick my sister up. Could I finish it on Friday morning?",
        "No, I can't.",
        "Maybe, I will see what happens on Thursday and tell you later if I have time.",
        "I don't want to stay late, it's not my job to finish reports after work hours.",
      ],
      answer: 0,
      why: "✅ اعتذر، وقول السبب باختصار، واقترح حل تاني: <span class='en'>Could I… instead?</span><br>❌ <b class='en'>No, I can't.</b> لوحدها ناشفة شوية.",
    },
    {
      q: "لو صاحبك اتأخر عليك ساعة، هتقوله إيه؟",
      options: ["It's fine, don't worry.", "You're always late!", "Next time, text me, please."],
      answer: null,
      why: "مافيش إجابة غلط هنا. 💡 جرّب تقول رأيك بالإنجليزي: <span class='en'>I would say… because…</span>",
    },
  ],
};
