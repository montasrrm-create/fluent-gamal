// Third part: the exact format of a lesson, a grammar unit and a reading article, with one real example of each.
import { ARTICLE_MIN } from "../article.ts";
import { exampleArticle } from "../articleExample.ts";
import { BUILTIN_GRAMMAR_IDS } from "../builtin.gen.ts";
import { LEVELS } from "../common.ts";
import { exampleGrammar, exampleLesson } from "../examples.ts";
import { PLAIN } from "../shared/passage/dictionary.gen.ts";
import { GLOSSARY_MAX, MARKS_MIN, MARKS_SHARE, SENTENCES_MAX, TEXT_MAX } from "../shared/passage/problems.gen.ts";
import { exampleLab } from "../labExample.ts";
import { LESSON_STEPS } from "../steps/index.ts";
import { LAB_GUIDE } from "./lab.ts";

/** one entry per line: a long list of meanings that a model can still read */
const lines = ({ glossary, sentences, ...rest }: typeof exampleArticle): string =>
  `${JSON.stringify(rest, null, 1).slice(0, -2)},\n "glossary": [\n  ${glossary.map(g => JSON.stringify(g)).join(",\n  ")}\n ],\n "sentences": [\n  ${sentences.map(s => JSON.stringify(s)).join(",\n  ")}\n ]\n}`;

const ARTICLE = `## C) Reading article «قراءة»  (tool: upsert_article)
Not an exercise: one enjoyable text, all in English, about the track's subject. The learner taps ANY word and its Arabic meaning IN THIS TEXT appears.
Nothing is translated live: every meaning they can see is one YOU wrote. A word without a meaning is refused, and the refusal lists every missing word at once.
id: "<track>-a<n or slug>" e.g. "hp-a01". Fields (all required except sentences):
- ar (plain): Arabic title that makes them want to open it. lvl: ${LEVELS.join(", ")}. min (int 1-30): reading minutes. intro (plain Arabic): one or two lines that open the curiosity, never a summary.
- title: English title. text: ${ARTICLE_MIN}-${TEXT_MAX} characters, paragraphs split by a blank line, plain text.
- glossary (1-${GLOSSARY_MAX}): [{"en", "ar", "split"?, "mark"?, "in"?, "forms"?, "note"?}]. sentences (0-${SENTENCES_MAX}): [{"en", "ar", "note"?}].

What the learner sees when they tap (decide this for every word):
1. A word that means something alone → its own entry: {"en": "whisper", "ar": "همس"}. The base form covers its normal inflections (whispered, whispering).
2. A phrasal verb, idiom, collocation or term → ONE entry for all of it: a tap on ANY of its words lights and explains the whole. Never give "give" and "up" two meanings.
   Its parts are apart in the text ("turned the offer down", "warms your food up")? Add "split": true: a tap on turned or on down still shows turn down.
3. A sentence whose meaning is lost word by word ("You could hear a pin drop.", "Take it or leave it.") → "sentences", written exactly as in the text (its final . may be left out):
   a tap on any word of it shows the meaning of the whole sentence. Its words need no entries of their own. Only for sentences like that: if most of the text is whole sentences, the learner cannot learn its words.
- COLOUR ("mark": true) is a different question from "one entry": it says "take this home". Coloured before any tap: entries with "mark": true, entries with "split": true, and whole sentences.
  Mark the useful phrasal verbs, idioms and collocations a learner will want to say themselves ("gave up", "broke the ice", "sick of"): at least ${MARKS_MIN} different ones, never more than ${MARKS_SHARE * 100}% of the words.
  Do NOT mark names ("Victor Hale") or ordinary groups ("most people", "a lot of", "on the floor", "was still", "to sell"): they stay one entry, look like normal text, and still show their meaning when tapped.
- The Arabic is the meaning HERE, in the form it has here, not a dictionary list: "ran" in "she ran the shop" is "كانت بتدير", not "جري".
- One word with two meanings in the text → two entries, each with "in": a few words around it exactly as written: {"en": "for", "ar": "لمدة", "in": "for three seconds"}, {"en": "for", "ar": "بـ (السعر)", "in": "sell it for forty"}.
- Small words count too: prepositions, is/was, numbers, names. Join them to their neighbours when that is how they mean something ("on the floor", "one of them", "was still").
  Only these have a built-in meaning, always the same: ${[...PLAIN].join(", ")}. Write an entry only where one means something else.
- note (optional, Arabic): what is worth remembering: the literal picture, a look-alike, where they will hear it again.
- Every entry must be used in the text: an entry that is never shown is refused.
How to write a good one: pick what the fans of this subject love (a secret, a rivalry, a funny disaster), open in the middle of it, use dialogue, and end on something that pays off.
Fill it with expressions people really say today, each one natural in its sentence; never a list of idioms, never textbook English. ORIGINAL text only.
Before sending: read the text word by word and ask of each word "what appears if I tap here, and does it make sense in this sentence?".`;

const lesson = (): string => `## A) Lesson  (tool: upsert_lesson)
id: "<track>-p<n or slug>" e.g. "hp-p01", "st-p-pricing" (lowercase). The track prefix decides where it appears.
Fields (unknown fields are rejected):
- ar (plain, required): Arabic title, may contain English words. 3–120 chars.
- min (int 3–30, required): minutes. lvl (required): CEFR level, one of ${LEVELS.join(", ")}.
- intro (rich, optional): the opening shown above the story. Drop the learner straight into the situation so they want to know what happens; the app puts each sentence on its own line.
${LESSON_STEPS.map(s => s.guide).join("\n")}
- drill (optional): id of a grammar unit to practise inside the lesson (built-in: ${BUILTIN_GRAMMAR_IDS.join(", ")}; or an uploaded "g-p-..." unit that exists).
Lesson steps shown to the learner: story → passage (if given) → skill → note → words → matching → gaps → quiz → grammar drill → order → translate → shadow → mission (AI feedback) → done.

`;

const GRAMMAR = `## B) Grammar unit  (tool: upsert_grammar_unit) — also used for TESTS / EXAMS
id: "g-p-<slug>" e.g. "g-p-mixed-cond". Fields:
- t: track id (theme + icon). lvl (required): CEFR level, one of ${LEVELS.join(", ")}.
- en (plain): English name of the rule. ar (plain): Arabic title.
- hook (rich): a situation, a funny mistake or a question that makes the learner curious about the rule; never a speech about how important it is. rule (rich): the full explanation, laid out: formula box, then when to use it, how to build it, how it differs from the look-alike, and the common mistakes, with examples.
- ex (optional, 1–6): English example sentences.
- items (6–60, aim for 12–20): ["English sentence with the tested part in {curly braces} exactly once", ["3–5 wrong options"], "Arabic meaning of the full sentence", "why (rich Arabic, REQUIRED): why the braces hold this and not the wrong options, explained in full"].
  The engine turns EVERY item into 7 question formats (multiple choice, true/false, spot the mistake, type it, reorder, listen, translate),
  so: each wrong option must make a wrong sentence when it replaces the braces; the braced part is 1–4 words, because it becomes a button; use "—" as the
  answer or an option to mean "no word here" (zero article).
- A test/exam = a grammar unit whose items mix several rules (ar like "اختبار B1: الأزمنة"), played the same way.`;

export const KINDS = ["lesson", "grammar", "article", "lab"] as const;
export type Kind = typeof KINDS[number];
const SECTIONS: Record<Kind, () => string> = {
  lesson: () => `${lesson()}

## Real example — lesson (built-in "hp-01" in the current upload format; id like "hp-p01")
${JSON.stringify(exampleLesson(), null, 1)}`,
  grammar: () => `${GRAMMAR}

## Real example — grammar unit (built-in "g-phr"; id like "g-p-phrasal-2")
${JSON.stringify(exampleGrammar(), null, 1)}`,
  article: () => `${ARTICLE}

## Real example — reading article (every word of it has a meaning)
${lines(exampleArticle)}`,
  lab: () => `${LAB_GUIDE}

## Real example — lab (small, with every question type)
${JSON.stringify(exampleLab, null, 1)}`,
};

/** the formats of one kind of content, or of all four */
export const formats = (origin: string, kind?: Kind): string => `${(kind ? [kind] : KINDS).map(k => SECTIONS[k]()).join("\n\n")}

Preview URLs: ${origin}/lesson.html?id=<id>&preview=1, ${origin}/grammar.html?u=<id>&preview=1, ${origin}/read.html?id=<id>&preview=1 and ${origin}/lab.html?id=<id>&preview=1
`;
