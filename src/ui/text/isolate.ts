// Mixed Arabic + English: the "other" script is isolated, one <bdi> per RUN, so the browser never reorders it.
// In a right-to-left box every English run is isolated; in a left-to-right box every Arabic run. One per run, because
// separate isolates side by side are laid out in the box's direction: word by word, "find out" shows as "out find".
// A run is the words plus the neutral characters between them, ACROSS <b>, <i>, <span>… and entities. Idempotent.
import { ATOM, countAtoms, HAS_ARABIC, NEEDS_RTL } from "./chars";
import { arabicRuns, englishRuns } from "./runs";
import { cutAtoms, markEntities, restore, TagTable } from "./tags";
import { LINE_BREAK } from "./tidy";
import { wrapRun } from "./wrap";

export type Dir = "rtl" | "ltr";

const stripTags = (s: string) => s.replace(/<[^>]*>/g, "");
const EN_BOX_WITH_ARABIC = /<span class="en">((?:(?!<\/span>)[\s\S])*[\u0600-\u06FF](?:(?!<\/span>)[\s\S])*)<\/span>/g;

/** does the text hold both scripts? (an isolated English atom counts as English) */
function isMixed(s: string, atoms: string[], dir: Dir): boolean {
  if (dir === "rtl") return HAS_ARABIC.test(s);
  return /[A-Za-z]/.test(s.replaceAll(ATOM, "")) || (s.includes(ATOM) && atoms.some(a => /[A-Za-z]/.test(stripTags(a))));
}

/** "+15", "-5%": in an Arabic line the sign would jump to the other side of its number. "10 - 5 = 5" is an expression, not this */
const SIGNED = /(?<=^|[\s(>])(?<!<bdi>)(?<![\d=÷×*+]\s)([+\-−]\d+(?:[.,]\d+)*%?)(?=$|[\s)<.،؛؟!:])(?!\s*[=÷×*+])/g;

/** a percentage isolated by an earlier pass is opened again, so a second pass sees what the first one saw */
const DONE_PERCENT = /<bdi>(\d[\d.,]*%)<\/bdi>/g;

/** dir: the direction of the box the HTML is shown in. Every line is its own world: no run crosses a line mark */
export const isolate = (html: string, dir: Dir = "rtl"): string => html.split(LINE_BREAK).map(line => isolateLine(line, dir)).join(LINE_BREAK);

function isolateLine(source: string, dir: Dir): string {
  // an English box that holds Arabic is a left-to-right region of its own: "bars (سطور) / bars (سجن)" stays in order
  const html = dir === "ltr" ? source
    : source.replace(DONE_PERCENT, "$1").replace(SIGNED, "<bdi>$1</bdi>").replace(EN_BOX_WITH_ARABIC, (_all, inner: string) => `<span class="en" dir="ltr">${isolate(inner, "ltr")}</span>`);
  if (!(dir === "ltr" ? HAS_ARABIC : NEEDS_RTL).test(stripTags(html))) return html;
  const atoms: string[] = [], tags = new TagTable();
  const s = markEntities(cutAtoms(html, atoms)).replace(/<[^>]*>/g, t => tags.mark(t));
  const mixed = isMixed(s, atoms, dir);
  const needs = (x: string) => (dir === "ltr" ? HAS_ARABIC.test(x) : NEEDS_RTL.test(x) || countAtoms(x) > 1);
  const runs = !mixed ? wrapRun : dir === "ltr" ? arabicRuns : englishRuns;
  const done = s.split(/(<[^>]*>)/).map(part => (part.startsWith("<") || !needs(part) ? part : runs(part, tags))).join("");
  return restore(done, atoms, tags);
}
