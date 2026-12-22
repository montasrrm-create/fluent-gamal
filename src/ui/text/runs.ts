// Find the runs of the "other" script in one piece of text and wrap each in an isolate.
import { AR_LETTERS, AR_RUN, ATOM, countAtoms, EN_RUN } from "./chars";
import type { TagTable } from "./tags";
import { wrapRun } from "./wrap";

const opens = (c: string | undefined) => c === "(" || c === "[";
const closes = (c: string | undefined) => c === ")" || c === "]";

/** index of a bracket whose partner is outside the run, or -1 */
function loneBracket(m: string): number {
  let depth = 0;
  for (let i = 0; i < m.length; i++) {
    if (opens(m[i])) depth++;
    else if (closes(m[i]) && depth-- === 0) return i;
  }
  if (!depth) return -1;
  for (let i = m.length - 1, closed = 0; i >= 0; i--) {
    if (closes(m[i])) closed++;
    else if (opens(m[i]) && closed-- === 0) return i;
  }
  return -1;
}

/** a lone bracket splits the run there: inside the isolate it would be mirrored to the wrong side */
function splitAtBracket(m: string, again: (s: string) => string, start: RegExp, end: RegExp): string | null {
  const cut = loneBracket(m);
  if (cut < 0) return null;
  let j = cut + 1, k = cut;
  while (j < m.length && !start.test(m[j] ?? "")) j++;
  while (k > 0 && !end.test(m[k - 1] ?? "")) k--;
  return again(m.slice(0, k)) + m.slice(k, j) + again(m.slice(j));
}

const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

/** . : , ; after an English word belong to the ARABIC sentence around it, so they stay outside the isolate and show on
 *  the word's left, where the reader goes next («اقرا الـ docs: أوامر»). "etc.", "U.S.", "a.m." and "..." keep their dots; a
 *  complete English sentence keeps its full stop by getting a line of its own (tidy.ts + Rich/lines.ts). */
function sentenceEnd(m: string): number {
  const tail = /([.:,;]+)[\uE100-\uF8FF]*$/.exec(m);
  if (!tail) return -1;
  const said = m.slice(0, tail.index).replace(/[\uE100-\uF8FF]/g, "");
  if (tail[1]?.startsWith(".") && ((tail[1].length > 1) || /[A-Za-z]\.[A-Za-z]$|\betc$|…$/.test(said))) return -1;
  return tail.index;
}

/** ! ? … stay inside the isolate; a quote whose partner is outside the run stays outside */
function englishRun(m: string, tags: TagTable): string {
  if (count(m, /"/g) % 2 || count(m, /“/g) !== count(m, /”/g)) {
    if (/^["“]/.test(m)) return m.charAt(0) + englishRun(m.slice(1), tags);
    if (/["”]$/.test(m)) return englishRun(m.slice(0, -1), tags) + m.slice(-1);
  }
  const end = sentenceEnd(m);
  return end < 0 ? wrapRun(m, tags) : wrapRun(m.slice(0, end), tags) + m.slice(end);
}

const EN_START = new RegExp(`[A-Za-z0-9$"${ATOM}]`);
const EN_END = new RegExp(`[A-Za-z0-9$'’%${ATOM}\uE010-\uE012.!?…"]`);
const AR_START = new RegExp(`[${AR_LETTERS}«]`);
const AR_END = new RegExp(`[${AR_LETTERS}\\u064B-\\u065F؟!.»]`);

/** numbers only: "150 ÷ 3 = 50", "4–6", "2026-11-03" are expressions (one isolate); a plain number is not */
const isExpression = (core: string) => /[÷×=+<>*−–/]|\d[-:]\d/.test(core);

/** "مقابل 10% = 500 ألف": here "=" is read as a word of the Arabic sentence, so it goes on from right to left */
const saysEquals = (core: string, before: string, after: string): boolean =>
  /^\d[\d.,]*%?\s*=\s*\d[\d.,]*%?$/.test(core) && new RegExp(`[${AR_LETTERS}]\\s+$`).test(before) && new RegExp(`^\\s+[${AR_LETTERS}]`).test(after);

/** "مستوى B1: 0 من 13": the number after the mark belongs to the Arabic that follows, not to the English word.
 *  "الـ profit margin: 60 ÷ 400 = 15%": a sum after the mark is a piece of its own, or it breaks in two lines at "=" */
const WORD_THEN_NUMBER = /^(.*[A-Za-z][^\s]*[:;,])([\uE100-\uF8FF]*\s+[\uE100-\uF8FF]*\d[\d.,%]*[\uE100-\uF8FF]*)$/;
const WORD_THEN_SUM = /^(.*[A-Za-z][^\s]*:)([\uE100-\uF8FF]*\s+[\uE100-\uF8FF]*[$(]*\d[^A-Za-z]*)$/;

/** the same place on a second pass, when both sides are isolated already: they stay two pieces */
const DONE_THEN_SUM = new RegExp(`^(.*${ATOM}[\uE100-\uF8FF]*:)(\\s+[\uE100-\uF8FF]*${ATOM}.*)$`);

/** numbers that are no expression stay as they are, but "%" must not jump to the other side of its number */
const percentages = (m: string, tags: TagTable): string => m.replace(/\d[\d.,]*%/g, n => wrapRun(n, tags));

export function englishRuns(text: string, tags: TagTable): string {
  return text.replace(EN_RUN, (m: string, _end: string | undefined, at: number) => {
    const core = m.replace(/[\uE100-\uF8FF]/g, "");
    if (!/[A-Za-z]/.test(core) && countAtoms(core) < 2) {
      return isExpression(core) && !saysEquals(core, text.slice(0, at), text.slice(at + m.length)) ? englishRun(m, tags) : percentages(m, tags);
    }
    const cut = WORD_THEN_NUMBER.exec(m) ?? WORD_THEN_SUM.exec(m) ?? DONE_THEN_SUM.exec(m);
    if (cut) return englishRun(cut[1] ?? "", tags) + englishRuns(cut[2] ?? "", tags);
    return splitAtBracket(m, x => englishRuns(x, tags), EN_START, EN_END) ?? englishRun(m, tags);
  });
}

export function arabicRuns(text: string, tags: TagTable): string {
  return text.replace(AR_RUN, (m: string) => {
    if (count(m, /«/g) !== count(m, /»/g) && m.startsWith("«")) return "«" + arabicRuns(m.slice(1), tags);
    return splitAtBracket(m, x => arabicRuns(x, tags), AR_START, AR_END) ?? wrapRun(m, tags);
  });
}
