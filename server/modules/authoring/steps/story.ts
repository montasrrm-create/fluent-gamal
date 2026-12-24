// {title, text}: an original English story; lesson words are linked as [shown] or [shown|word].
import type { Report } from "../report.ts";
import { example, objectSchema, type LessonStep } from "../step.ts";
import { englishKeys } from "./words.ts";

const LINK = /\[([^\]|]+)(?:\|([^\]]+))?\]/g;
const shape = { title: "English title", text: "He wanted to [give up]. Then he [turned on|turn on] the light.\n\nSecond paragraph..." };

function checkLink(m: RegExpMatchArray, words: Set<string>, gloss: Set<string>, report: Report): void {
  const [whole, shown = "", base] = m, key = (base || shown).toLowerCase();
  if (shown !== shown.trim() || (base && base !== base.trim())) report.add(`story.text: "[${whole.slice(1, -1)}]" has spaces next to [ ] or |`);
  if (words.has(key) || gloss.has(key)) return;
  const fix = base ? `"${base}" must equal a word exactly` : `Write it as [${shown}|base word] where base word equals a words[i][0] exactly`;
  report.add(`story.text: "${whole}" does not match any words[i][0] or gloss[i][0]. ${fix} (words: ${[...words].join(", ")})`);
}
function checkLinks(text: string, words: Set<string>, gloss: Set<string>, report: Report): void {
  const links = [...text.matchAll(LINK)];
  if (/[[\]|]/.test(text.replace(LINK, ""))) report.add(`story.text: stray "[", "]" or "|" — word links must be exactly [shown] or [shown|word from words list]`);
  if (links.length < 3) report.add(`story.text: mark at least 3 lesson words as [word] or [shown form|word]`);
  for (const m of links) checkLink(m, words, gloss, report);
  const used = new Set(links.map(m => (m[2] || m[1] || "").toLowerCase()));
  const missingGloss = [...gloss].filter(k => !used.has(k)), missing = [...words].filter(k => !used.has(k));
  if (missingGloss.length) report.add(`story.text: every gloss entry must be linked in the story (not linked: ${missingGloss.join(", ")})`);
  if (words.size && missing.length > Math.floor(words.size / 2)) report.add(`story.text: most lesson words never appear as links in the story (missing: ${missing.join(", ")})`);
}

export const story: LessonStep = {
  key: "story", shape,
  schema: objectSchema(`English story, at least 300 characters, lesson words linked in [brackets]: ${example(shape)}`),
  guide: `- story (required, unless the lesson has a passage): {title: English title, text: an English story of at least 300 characters, as long as the story deserves}. Paragraphs separated by a blank line.
  Tappable lesson words: [word] when the shown text equals words[i][0], or [shown form|word] when it differs
  (e.g. [gave up|give up], [clues|clue]). The part after | must equal a words[i][0] exactly (case-insensitive).
  No other [ ] | characters in the text. Link at least 3 and most of the lesson words.`,
  check(value, report, lesson) {
    if (value === undefined && lesson.passage !== undefined) return;          // the passage is the reading of this lesson
    if (value === undefined) { report.add('story: missing. A lesson needs a reading: a story, or a "passage" (long tap-any-word text)'); return; }
    if (!report.object("story", value, ["title", "text"])) return;
    report.plain("story.title", value.title, { max: 100 });
    if (report.plain("story.text", value.text, { min: 300, max: 20000 })) checkLinks(value.text, englishKeys(lesson.words), englishKeys(lesson.gloss), report);
  },
};
