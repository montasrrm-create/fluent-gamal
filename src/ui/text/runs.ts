// Find the runs of the "other" script in one piece of text and wrap each in an isolate.
import { AR_LETTERS, AR_RUN, ATOM, countAtoms, EN_RUN, GLUED, NUMBER_ATOM } from "./chars";
import { sentenceEnd, type Around } from "./sentence";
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

interface Edges { start: RegExp; end: RegExp }
type Again = (s: string, around: Around) => string;

/** a lone bracket splits the run there: inside the isolate it would be mirrored to the wrong side. `start` and `end` say
 *  where the text of each side begins and stops; what lies between them stays outside */
function splitAtBracket(m: string, around: Around, again: Again, { start, end }: Edges): string | null {
  const cut = loneBracket(m);
  if (cut < 0) return null;
  let j = cut + 1, k = cut;
  while (j < m.length && !start.test(m.slice(j))) j++;
  while (k > 0 && !end.test(m.slice(0, k))) k--;
  return again(m.slice(0, k), { ...around, rest: m.slice(k) + around.rest }) + m.slice(k, j) + again(m.slice(j), { ...around, before: m.charAt(j - 1) });
}

const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

/** a quote whose partner is outside the run stays outside, and so does the mark that ends the Arabic sentence (sentence.ts) */
function englishRun(m: string, around: Around, tags: TagTable): string {
  if (count(m, /"/g) % 2 || count(m, /“/g) !== count(m, /”/g)) {
    if (/^["“]/.test(m)) return m.charAt(0) + englishRun(m.slice(1), { ...around, before: m.charAt(0) }, tags);
    if (/["”]$/.test(m)) return englishRun(m.slice(0, -1), { ...around, rest: m.slice(-1) + around.rest }, tags) + m.slice(-1);
  }
  const end = sentenceEnd(m, around, tags);
  return end < 0 ? wrapRun(m, tags) : wrapRun(m.slice(0, end), tags) + m.slice(end);
}

const EN_START = new RegExp(`^(?:${GLUED}?[A-Za-z0-9$€£]|["${ATOM}${NUMBER_ATOM}])`);
const EN_END = new RegExp(`(?:[A-Za-z0-9$'’%${ATOM}${NUMBER_ATOM}\uE010-\uE012.!?…"]|[A-Za-z0-9]\\+{1,2})$`);
const EN_EDGES: Edges = { start: EN_START, end: EN_END };
const AR_START = new RegExp(`^[${AR_LETTERS}«]`);
const AR_END = new RegExp(`[${AR_LETTERS}\\u064B-\\u065F؟!.»]$`);
const AR_EDGES: Edges = { start: AR_START, end: AR_END };

/** numbers only: "150 ÷ 3 = 50", "4–6", "2026-11-03", "+18", "$500" and "5+" are one isolate; a plain number is not */
const isExpression = (core: string) => /[÷×=+<>*−–/#$€£]|\d[-:]\d|(?:^|\s)-\d/.test(core) || isGrouped(core);

/** one number written in groups: a phone (010 1234 5678) or thousands (150 000). Other numbers side by side are a list */
const isGrouped = (core: string) => /^\s*0\d+(?: \d+)+\D*$|^\s*[1-9]\d{0,2}(?: \d{3})+\D*$/.test(core);

/** "مقابل 10% = 500 ألف": here "=" is read as a word of the Arabic sentence, so it goes on from right to left */
const saysEquals = (core: string, before: string, after: string): boolean =>
  /^\d[\d.,]*%?\s*=\s*\d[\d.,]*%?$/.test(core) && new RegExp(`[${AR_LETTERS}]\\s+$`).test(before) && new RegExp(`^\\s+[${AR_LETTERS}]`).test(after);

/** "مستوى B1: 0 من 13": the number after the mark belongs to the Arabic that follows, not to the English word.
 *  "الـ profit margin: 60 ÷ 400 = 15%": a sum after the mark is a piece of its own, or it breaks in two lines at "=" */
const WORD_THEN_NUMBER = /^(.*[A-Za-z][^\s]*[:;,])([\uE100-\uF8FF]*\s+[\uE100-\uF8FF]*\d[\d.,%]*[\uE100-\uF8FF]*)$/;
const WORD_THEN_SUM = /^(.*[A-Za-z][^\s]*:)([\uE100-\uF8FF]*\s+[\uE100-\uF8FF]*[$(]*\d[^A-Za-z]*)$/;

/** the same place on a second pass, when both sides are isolated already: they stay two pieces */
const DONE_THEN_SUM = new RegExp(`^(.*${ATOM}[\uE100-\uF8FF]*:)(\\s+[\uE100-\uF8FF]*[${ATOM}${NUMBER_ATOM}].*)$`);

/** "خد 25%: 60 × 0.75 = 45": numbers on both sides of a mark and a space are two things, in the order of the Arabic line */
const TWO_NUMBERS = /^(.*?\d[^\s.,:;!?…]*[\uE100-\uF8FF]*)([.,:;!?…]+\s+)(.*)$/;

/** numbers that are no expression stay as they are, but "%" must not jump to the other side of its number */
const percentages = (m: string, tags: TagTable): string => m.replace(/\d[\d.,]*%/g, n => wrapRun(n, tags));

const NONE: Around = { before: "", rest: "" };

function numberRun(m: string, said: string, around: Around, tags: TagTable): string {
  const two = TWO_NUMBERS.exec(m), core = m.replace(/[\uE100-\uF8FF]/g, "");
  if (two) return englishRuns(two[1] ?? "", tags, { ...around, rest: `${two[2] ?? ""}${two[3] ?? ""}${around.rest}` }) + (two[2] ?? "") + englishRuns(two[3] ?? "", tags, around);
  return isExpression(core) && !saysEquals(core, said, around.rest) ? englishRun(m, around, tags) : percentages(m, tags);
}

/** `edge`: what stands around `text` when it is a piece of a longer one */
export function englishRuns(text: string, tags: TagTable, edge: Around = NONE): string {
  return text.replace(EN_RUN, (m: string, _end: string | undefined, at: number) => {
    const core = m.replace(/[\uE100-\uF8FF]/g, ""), to = at + m.length;
    const around = { before: text.charAt(at - 1) || edge.before, rest: text.slice(to) + edge.rest };
    if (!/[A-Za-z]/.test(core) && countAtoms(core) < 2) return numberRun(m, text.slice(0, at), around, tags);
    const cut = WORD_THEN_NUMBER.exec(m) ?? WORD_THEN_SUM.exec(m) ?? DONE_THEN_SUM.exec(m);
    if (cut) return englishRun(cut[1] ?? "", { ...around, rest: (cut[2] ?? "") + around.rest }, tags) + englishRuns(cut[2] ?? "", tags, around);
    return splitAtBracket(m, around, (x, near) => englishRuns(x, tags, near), EN_EDGES) ?? englishRun(m, around, tags);
  });
}

/** the mark that ends an ENGLISH sentence after an Arabic word stays with the English line ("The folder شغل. Is it ok?"); ؟ is Arabic */
function arabicEnd(m: string, around: Around): number {
  const at = m.search(/[.!…]+$/);
  return at < 0 || /^[»"”]/.test(around.rest) || fillsBrackets(around) ? -1 : at;
}
const fillsBrackets = ({ before, rest }: Around): boolean => before === "(" && rest.startsWith(")");

export function arabicRuns(text: string, tags: TagTable, edge: Around = NONE): string {
  return text.replace(AR_RUN, (m: string, _end: string | undefined, at: number) => {
    const around = { before: text.charAt(at - 1) || edge.before, rest: text.slice(at + m.length) + edge.rest }, end = arabicEnd(m, around);
    if (end > 0) return arabicRuns(m.slice(0, end), tags, around) + m.slice(end);
    if (count(m, /«/g) !== count(m, /»/g) && m.startsWith("«")) return "«" + arabicRuns(m.slice(1), tags, around);
    return splitAtBracket(m, around, (x, near) => arabicRuns(x, tags, near), AR_EDGES) ?? wrapRun(m, tags);
  });
}
