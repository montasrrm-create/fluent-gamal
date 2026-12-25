// The character classes of the isolation engine (isolate.ts). While runs are found, private-use characters stand for
// markup: U+E003 = an atom (a piece already isolated), U+E004 = an isolated number, U+E010-E015 = entities, U+E100+ = one per inline tag.
export const ATOM = "\uE003";
export const NUMBER_ATOM = "\uE004";
export const TAG_BASE = 0xE100;
export const ENTITY: Record<string, string> = { "&amp;": "\uE010", "&lt;": "\uE011", "&gt;": "\uE012", "&nbsp;": "\uE015" };
export const ENTITY_BACK: Record<string, string> = Object.fromEntries(Object.entries(ENTITY).map(([k, v]) => [v, k]));

const T = "\\uE100-\\uF8FF";
const EN0 = "A-Za-z0-9$€£\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u024F\\uE003\\uE004";   // (× and ÷ sit among the accented letters: not letters)
                                 // an English word starts with these
const EN = `${EN0}'’%°#@_\\-\\uE010-\\uE012${T}`;                                 // …and continues with these
const EN_SEP = ` \\uE015,.\\/!?:;…()\\[\\]+=*|·•–—→÷×−<>"“”‘\\-${T}`;            // between words of the same run
export const AR_LETTERS = "\\u0621-\\u064A\\u066E-\\u06D3\\u06FA-\\u06FF";
const AR = `${AR_LETTERS}\\u0640\\u064B-\\u065F\\u0670\\u0660-\\u06690-9${T}`;
const AR_SEP = ` \\uE015،؛؟«»,.:!()\\-–—/${T}`;

/** a sign glued to the start of a word or a number belongs to it: .NET, @name, #1, ~/docs, /start, +18, -er; also after an Arabic
 *  prefix (الـ.NET). A sound between two slashes (/y/) stays between them */
export const GLUED = `(?:(?<![A-Za-z0-9.…\\u0600-\\u06FF])(?:--|[+.@#~]?\\/(?![^\\s\\/]*\\/(?![A-Za-z0-9]))|[+.@#~])|(?<=\\u0640|(?:^|[^\\u0600-\\u06FF])[\\u0600-\\u06FF]{1,3})[.@#+]|-)`;
/** …and to its end: C++, A+, 5+ ("be+فعل" is a pattern: its plus stands between the two) */
const PLUS = "\\+{1,2}(?![A-Za-z0-9+\\u0600-\\u06FF])";

/** a word, or the name of a function with its empty brackets: get_option() */
const WORD = `[${EN0}][${EN}]*(?:\\(\\))?`;
/** English words with the neutral characters between them, across tags; group 1 = the punctuation that ends the run */
export const EN_RUN = new RegExp(`[${T}]*["“]?${GLUED}?${WORD}(?:[${EN_SEP}]+(?:[@#~]?${WORD}|\\[[${AR_LETTERS} ]{1,40}\\]))*(?:${PLUS})?((?: ?…[.!?]*|[.!?…:;,]+)["”]?(?![A-Za-z0-9])|["”](?![A-Za-z0-9]))?`, "g");
// eslint-disable-next-line no-misleading-character-class -- the class lists Arabic vowel marks on purpose
export const AR_RUN = new RegExp(`[${T}]*«?[${AR_LETTERS}][${AR}]*(?:[${AR_SEP}0-9]*[${AR_SEP}][${AR_SEP}0-9]*[${AR_LETTERS}][${AR}]*)*([؟!.…»]+)?`, "g");

export const HAS_ARABIC = /[\u0600-\u06FF]/;
/** text that needs isolating in a right-to-left box: English, a number with a sign (10%, +18, $500, 5+: the sign jumps to its other side), a number
 *  that ends a clause ("50."), a number written in groups (100 123), or an expression */
export const NEEDS_RTL = /[A-Za-z]|\d[%+]|[+#$€£\-−]\d|\d \d|\d[.!?:;,](?![\d.])|\d%?\s*[÷×=+<>*−–/:-]\s*\d/;

export const isTagMark = (c: string | undefined): boolean => c !== undefined && c >= "\uE100" && c <= "\uF8FF";
export const countAtoms = (s: string): number => s.split(ATOM).length - 1;
export const countNumbers = (s: string): number => s.split(NUMBER_ATOM).length - 1;
