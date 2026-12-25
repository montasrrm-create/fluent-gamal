// Mixed Arabic + English: the "other" script is isolated, one <bdi> per RUN, so the browser never reorders it.
// In a right-to-left box every English run is isolated; in a left-to-right box every Arabic run. One per run, because
// separate isolates side by side are laid out in the box's direction: word by word, "find out" shows as "out find".
// A run is the words plus the neutral characters between them, ACROSS <b>, <i>, <span>… and entities. Idempotent.
import { ATOM, countAtoms, countNumbers, HAS_ARABIC, NEEDS_RTL } from "./chars";
import { arabicRuns, englishRuns } from "./runs";
import { cutAtoms, markEntities, restore, TagTable } from "./tags";
import { LINE_BREAK } from "./tidy";
import { wrapRun } from "./wrap";

export type Dir = "rtl" | "ltr";

const stripTags = (s: string) => s.replace(/<[^>]*>/g, "");
const EN_BOX_WITH_ARABIC = /<span class="en">((?:(?!<\/span>)[\s\S])*[\u0600-\u06FF](?:(?!<\/span>)[\s\S])*)<\/span>/g;

/** does an English box hold English as well as Arabic? (an isolated English atom counts as English) */
const hasEnglish = (s: string, atoms: string[]): boolean =>
  /[A-Za-z]/.test(s.replaceAll(ATOM, "")) || (s.includes(ATOM) && atoms.some(a => /[A-Za-z]/.test(stripTags(a))));

/** <b class="en">Situation:</b> الموقف — the colon leads to the Arabic, so it leaves the English box, where it would show on the word's right */
const COLON_IN_BOX = /(<(b|strong|i|em|span) class="en">[^<]*):(<\/\2>)(?=\s*[\u0600-\u06FF«])/g;

/** a percentage isolated by an earlier pass is opened again, so a second pass sees what the first one saw */
const DONE_PERCENT = /<bdi>(\d[\d.,]*%)<\/bdi>/g;

/** dir: the direction of the box the HTML is shown in. Every line is its own world: no run crosses a line mark */
export const isolate = (html: string, dir: Dir = "rtl"): string => {
  const arabic = HAS_ARABIC.test(html);
  return html.split(LINE_BREAK).map(line => isolateLine(line, dir, arabic)).join(LINE_BREAK);
};

/** `arabic`: the whole text holds Arabic, so a short English line of it ("good enough.") is still a line of an Arabic paragraph */
function isolateLine(source: string, dir: Dir, arabic: boolean): string {
  // an English box that holds Arabic is a left-to-right region of its own: "bars (سطور) / bars (سجن)" stays in order
  const html = dir === "ltr" ? source
    : source.replace(DONE_PERCENT, "$1").replace(COLON_IN_BOX, "$1$3:").replace(EN_BOX_WITH_ARABIC, (_all, inner: string) => `<span class="en" dir="ltr">${isolate(inner, "ltr")}</span>`);
  if (!(dir === "ltr" ? HAS_ARABIC : NEEDS_RTL).test(stripTags(html))) return html;
  const atoms: string[] = [], tags = new TagTable();
  const s = markEntities(cutAtoms(html, atoms)).replace(/<[^>]*>/g, t => tags.mark(t));
  const mixed = dir === "rtl" ? arabic : hasEnglish(s, atoms);
  const needs = (x: string) => (dir === "ltr" ? HAS_ARABIC.test(x) : NEEDS_RTL.test(x) || countAtoms(x) + countNumbers(x) > 1);
  const runs = !mixed ? wrapRun : dir === "ltr" ? arabicRuns : englishRuns;
  const done = s.split(/(<[^>]*>)/).map(part => (part.startsWith("<") || !needs(part) ? part : runs(part, tags))).join("");
  return restore(done, atoms, tags);
}
