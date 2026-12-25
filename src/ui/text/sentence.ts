// Pure: who owns the mark after the last English word, the Arabic sentence or the English one?
import { isTagMark } from "./chars";
import type { TagTable } from "./tags";

/** where a run stands: the character before it, and the rest of the text after it */
export interface Around { before: string; rest: string }

const TAIL = /( ?…[.!?]*|[.!?…:;,]+)[\uE100-\uF8FF]*$/;
const ABBREVIATION = /[A-Za-z]\.[A-Za-z]$|\betc$/;
const OPENING = /^(?:We|You|He|She|It|They|This|That|There|What|Who|Why|How|Are|Is|Do|Does|Did|Can|Could|Will|Would)$/;
const VERB = /(?<![\p{L}\d/\\.@_-])(?:I|you|he|she|it|we|they|is|are|was|were|am|does|did|has|had|have|will|would|can|could|should|must|\p{L}+['’](?:s|re|m|ll|ve|d|t))(?![\p{L}\d/\\@_-])/u;

/** a whole English sentence, not a name or a button ("Create new project"): a capital, enough words, and a pronoun or a
 *  helping verb, or a full stop inside it already */
function isSentence(said: string, min: number): boolean {
  const words = said.replace(/^["“]/, "").match(/[\p{L}\d][\p{L}\d'’]*/gu) ?? [], first = words[0] ?? "";
  if (words.length < min || !/^\p{Lu}/u.test(first) || words.filter(w => /^\p{Ll}/u.test(w)).length < 2) return false;
  return /[a-z][.!?] \p{Lu}/u.test(said) || OPENING.test(first) || VERB.test(said);
}

/** the run is all there is between its brackets or quotes: «So what?», (Really?) */
const fills = ({ before, rest }: Around): boolean => (before === "«" && rest.startsWith("»")) || (before === "(" && rest.startsWith(")"));

/** the run ends a box marked English (a ":" or "," there still leads to the Arabic after it), or its ? ! closes a title in bold or italics */
function closesEnglishBox(mark: string, after: string, tags: TagTable): boolean {
  if (!isTagMark(after) || /[:;,]$/.test(mark)) return false;
  const tag = tags.of(after);
  if (!tag.close || tag.mate < 0) return false;
  return /class="(?:[^"]* )?en[ "]/.test(tags.of(tags.opener(after)).html) || (/[?!]$/.test(mark) && /^(?:b|strong|i|em|q)$/.test(tag.name));
}

/** a dot that belongs to the word (U.S., etc.), or the blank of a pattern ("the more…, the more…") */
const partOfTheWords = (mark: string, said: string): boolean =>
  (mark.startsWith(".") && ABBREVIATION.test(said)) || (/^ ?(?:…|\.{3})/.test(mark) && /…|\.{3}/.test(said));

const endsItsSentence = (mark: string, said: string): boolean => /[.!?…]$/.test(mark) && isSentence(said, /[!?]$/.test(mark) ? 3 : 4);

/** before a closing quote, alone between brackets, or at the end of an English box */
const enclosed = (mark: string, around: Around, tags: TagTable): boolean =>
  /^["”’']/.test(around.rest) || fills(around) || closesEnglishBox(mark, around.rest.charAt(0), tags);

/** "هدوّر على Vercel." — the mark ends the ARABIC sentence, so it stays outside the isolate and shows on the word's left, where the
 *  reader goes next. It is the English's own only when `enclosed`, `partOfTheWords`, or after a whole English sentence.
 *  → where the mark starts, or -1 when it stays with the English */
export function sentenceEnd(run: string, around: Around, tags: TagTable): number {
  const tail = TAIL.exec(run);
  if (!tail) return -1;
  const mark = tail[1] ?? "", said = run.slice(0, tail.index).replace(/[\uE100-\uF8FF]/g, "").trim();
  return enclosed(mark, around, tags) || partOfTheWords(mark, said) || endsItsSentence(mark, said) ? -1 : tail.index;
}
