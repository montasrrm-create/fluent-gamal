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

/** an English run keeps the punctuation that ends it (. : ! ? …) inside its isolate; a quote whose partner is
 *  outside the run stays outside */
function englishRun(m: string, tags: TagTable): string {
  if (count(m, /"/g) % 2 || count(m, /“/g) !== count(m, /”/g)) {
    if (/^["“]/.test(m)) return m.charAt(0) + englishRun(m.slice(1), tags);
    if (/["”]$/.test(m)) return englishRun(m.slice(0, -1), tags) + m.slice(-1);
  }
  return wrapRun(m, tags);
}

const EN_START = new RegExp(`[A-Za-z0-9$"${ATOM}]`);
const EN_END = new RegExp(`[A-Za-z0-9$'’%${ATOM}\uE010-\uE012.!?…"]`);
const AR_START = new RegExp(`[${AR_LETTERS}«]`);
const AR_END = new RegExp(`[${AR_LETTERS}\\u064B-\\u065F؟!.»]`);

/** numbers only: "150 ÷ 3 = 50", "4–6", "2026-11-03", "50." are expressions (one isolate); a plain number is not */
const isExpression = (core: string, tail: string | undefined) => /[÷×=+<>*−–/:]|\d-\d/.test(core) || (!!tail && /\d/.test(core));

export function englishRuns(text: string, tags: TagTable): string {
  return text.replace(EN_RUN, (m: string, tail: string | undefined) => {
    const core = m.replace(/[\uE100-\uF8FF]/g, "");
    if (!/[A-Za-z]/.test(core) && countAtoms(core) < 2) return isExpression(core, tail) ? wrapRun(m, tags) : m;
    return splitAtBracket(m, x => englishRuns(x, tags), EN_START, EN_END) ?? englishRun(m, tags);
  });
}

export function arabicRuns(text: string, tags: TagTable): string {
  return text.replace(AR_RUN, (m: string) => {
    if (count(m, /«/g) !== count(m, /»/g) && m.startsWith("«")) return "«" + arabicRuns(m.slice(1), tags);
    return splitAtBracket(m, x => arabicRuns(x, tags), AR_START, AR_END) ?? wrapRun(m, tags);
  });
}
