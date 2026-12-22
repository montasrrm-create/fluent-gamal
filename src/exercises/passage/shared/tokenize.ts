// Pure: a paragraph → its words. Punctuation is never part of a word; an apostrophe or a dot inside one is
// (don't, it's, e.g.). A hyphen splits ("well-known" = well + known) so each part can be tapped.
import type { Token } from "./types.ts";

const WORD = /(?:\p{L}\.){2,}|[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;
const POSSESSIVE = /^(.{2,})['’]s$/;

/** the lookup form of a written word or unit part */
export const keyOf = (s: string): string => s.toLowerCase().replace(/’/g, "'");

export function tokenize(text: string): Token[] {
  return [...text.matchAll(WORD)].map(m => {
    const word = m[0], start = m.index, key = keyOf(word), base = POSSESSIVE.exec(key)?.[1];
    return { text: word, start, end: start + word.length, key, alt: base, number: /^\p{N}+$/u.test(word) };
  });
}

/** the words of a glossary English unit ("state-of-the-art" → 4 words) */
export const wordsOf = (en: string): string[] => tokenize(en).map(t => t.key);

/** paragraphs: blank line between; a single line break inside one is just a space */
export const paragraphsOf = (text: string): string[] =>
  text.replace(/\r\n?/g, "\n").split(/\n\s*\n/).map(p => p.trim()).filter(p => p.length > 0);
