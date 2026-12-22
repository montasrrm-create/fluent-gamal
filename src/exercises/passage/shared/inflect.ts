// Pure: the written forms of a word (gives, gave, giving…). Over-generating a form nobody writes is harmless,
// missing one means a phrasal verb is not recognised.
import { IRREGULAR } from "./irregular.ts";

/** words that are never a verb at the start of a unit ("in order to", "a lot of"): not inflected */
const FIXED = new Set(("a an the in on at of for to by with from as and or but if so than that this these those it its he she we they " +
  "not no all any each more most such very just only also up down out off over under into").split(" "));

export function plural(w: string): string[] {
  if (/(s|x|z|ch|sh)$/.test(w)) return [`${w}es`];
  if (/[^aeiou]y$/.test(w)) return [`${w.slice(0, -1)}ies`];
  return w.endsWith("o") ? [`${w}s`, `${w}es`] : [`${w}s`];
}

/** stop → stopp, plan → plann: added before -ed and -ing (the plain form is kept as well) */
const doubled = (w: string): string[] => (/[^aeiou][aeiou][^aeiouwxy]$|^[aeiou][^aeiouwxy]$|qu[aeiou][^aeiouwxy]$/.test(w) ? [w + w.slice(-1)] : []);

function past(w: string): string[] {
  if (w.endsWith("e")) return [`${w}d`];
  if (/[^aeiou]y$/.test(w)) return [`${w.slice(0, -1)}ied`];
  return [w, ...doubled(w)].map(stem => `${stem}ed`);
}

function ing(w: string): string[] {
  if (w.endsWith("ie")) return [`${w.slice(0, -2)}ying`];
  if (/[^eoy]e$/.test(w)) return [`${w.slice(0, -1)}ing`];
  return [w, ...doubled(w)].map(stem => `${stem}ing`);
}

/** the word itself and every regular and irregular form of it */
export function inflections(word: string): string[] {
  if (FIXED.has(word) || !/^[a-z]{2,}$/.test(word)) return [word];
  return [...new Set([word, ...plural(word), ...past(word), ...ing(word), ...(IRREGULAR.get(word) ?? [])])];
}
