// One grammar sentence, ready to ask: the text around the answer, its options and the whole sentence.
// "—" as an answer or option means "no word here" (zero article…): it is dropped from whole sentences.
import type { DrillItem } from "@schema/grammar";

export const NOTHING = "—";

export interface DrillSentence { pre: string; answer: string; post: string; wrong: string[]; ar: string; why?: string | undefined; full: string }

const clean = (s: string) => s.replace(/(^|\s)—(?=\s|$)/g, "$1").replace(/\s{2,}/g, " ").trim();

export function parseItem(it: DrillItem): DrillSentence {
  const m = /^([^{}]*)\{([^{}]+)\}([^{}]*)$/.exec(it.sentence);
  const pre = m?.[1] ?? "", answer = m?.[2] ?? "", post = m?.[3] ?? "";
  return { pre, answer, post, wrong: it.wrong, ar: it.ar, why: it.why, full: clean(pre + answer + post) };
}

export const withOption = (p: DrillSentence, option: string): string => clean(p.pre + option + p.post);
export const optionLabel = (o: string): string => (o === NOTHING ? "— (ولا حاجة)" : o);
export const gapText = (p: DrillSentence): string => clean(`${p.pre}___${p.post}`);

const CONTRACTIONS: [RegExp, string][] = [
  [/\bwon't\b/g, "will not"], [/\bcan't\b/g, "cannot"], [/\bshan't\b/g, "shall not"], [/n't\b/g, " not"],
  [/'ll\b/g, " will"], [/'re\b/g, " are"], [/'ve\b/g, " have"], [/'m\b/g, " am"], [/\bcan not\b/g, "cannot"],
];

/** "Won't." and "will not" are the same typed answer */
export function normalizeTyped(s: string): string {
  const plain = s.toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?"]/g, "");
  return CONTRACTIONS.reduce((t, [from, to]) => t.replace(from, to), plain).replace(/\s+/g, " ").trim();
}
