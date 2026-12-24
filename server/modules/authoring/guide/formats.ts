// Third part: the exact format of a lesson and a grammar unit, with one real example of each.
import { BUILTIN_GRAMMAR_IDS } from "../builtin.gen.ts";
import { LEVELS } from "../common.ts";
import { exampleGrammar, exampleLesson } from "../examples.ts";
import { LESSON_STEPS } from "../steps/index.ts";

export const formats = (origin: string): string => `## A) Lesson  (tool: upsert_lesson)
id: "<track>-p<n or slug>" e.g. "hp-p01", "st-p-pricing" (lowercase). The track prefix decides where it appears.
Fields (unknown fields are rejected):
- ar (plain, required): Arabic title, may contain English words. 3–120 chars.
- min (int 3–30, required): minutes. lvl (required): CEFR level, one of ${LEVELS.join(", ")}.
- intro (rich, optional): the opening shown above the story. Drop the learner straight into the situation so they want to know what happens; the app puts each sentence on its own line.
${LESSON_STEPS.map(s => s.guide).join("\n")}
- drill (optional): id of a grammar unit to practise inside the lesson (built-in: ${BUILTIN_GRAMMAR_IDS.join(", ")}; or an uploaded "g-p-..." unit that exists).
Lesson steps shown to the learner: story → passage (if given) → skill → note → words → matching → gaps → quiz → grammar drill → order → translate → shadow → mission (AI feedback) → done.

## B) Grammar unit  (tool: upsert_grammar_unit) — also used for TESTS / EXAMS
id: "g-p-<slug>" e.g. "g-p-mixed-cond". Fields:
- t: track id (theme + icon). lvl (required): CEFR level, one of ${LEVELS.join(", ")}.
- en (plain): English name of the rule. ar (plain): Arabic title.
- hook (rich): a situation, a funny mistake or a question that makes the learner curious about the rule; never a speech about how important it is. rule (rich): the full explanation, laid out: formula box, then when to use it, how to build it, how it differs from the look-alike, and the common mistakes, with examples.
- ex (optional, 1–6): English example sentences.
- items (6–60, aim for 12–20): ["English sentence with the tested part in {curly braces} exactly once", ["3–5 wrong options"], "Arabic meaning of the full sentence", "why (rich Arabic, REQUIRED): why the braces hold this and not the wrong options, explained in full"].
  The engine turns EVERY item into 7 question formats (multiple choice, true/false, spot the mistake, type it, reorder, listen, translate),
  so: each wrong option must make a wrong sentence when it replaces the braces; the braced part is 1–4 words, because it becomes a button; use "—" as the
  answer or an option to mean "no word here" (zero article).
- A test/exam = a grammar unit whose items mix several rules (ar like "اختبار B1: الأزمنة"), played the same way.

## Real example — lesson (built-in "hp-01" in the current upload format; id like "hp-p01")
${JSON.stringify(exampleLesson(), null, 1)}

## Real example — grammar unit (built-in "g-phr"; id like "g-p-phrasal-2")
${JSON.stringify(exampleGrammar(), null, 1)}

Preview URLs: ${origin}/lesson.html?id=<id>&preview=1 and ${origin}/grammar.html?u=<id>&preview=1
`;
