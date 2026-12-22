// Pure: the story markup → paragraphs of text and linked terms. Never HTML: the View turns pieces into elements.
// Markup (same as the old lessons): paragraphs are split by a blank line; a linked term is [shown] or [shown|key],
// where key is a glossary entry's English (compared case-insensitively). Anything else in [ ] | is an error.

export type Piece =
  | { kind: "text"; text: string }
  | { kind: "term"; shown: string; key: string };

export type Paragraph = Piece[];

/** one link: [shown] or [shown|key]; neither part may contain [ ] | */
const LINK = /\[([^\]|[]+)(?:\|([^\]|[]+))?\]/g;
const PARAGRAPH_BREAK = /\n\s*\n/;

/** the glossary key a link points to: lower-case, so "[Brave]" finds ["brave", …] */
export const termKey = (s: string): string => s.trim().toLowerCase();

/** one paragraph → its pieces, in reading order */
export function parseParagraph(p: string): Paragraph {
  const pieces: Paragraph = [];
  let at = 0;
  for (const m of p.matchAll(LINK)) {
    const start = m.index;
    if (start > at) pieces.push({ kind: "text", text: p.slice(at, start) });
    const shown = m[1] ?? "";
    pieces.push({ kind: "term", shown, key: termKey(m[2] ?? shown) });
    at = start + m[0].length;
  }
  if (at < p.length) pieces.push({ kind: "text", text: p.slice(at) });
  return pieces;
}

/** steps written in one paragraph ("1. Sign up… 2. Make sure…") → one line each */
function steps(p: string): string[] {
  if (!/(?:^|\s)1\. .*\s2\. /.test(p)) return [p];
  return p.split(/\s+(?=\d{1,2}\. ["“[]?[A-Z])/);
}

/** the whole story → paragraphs (blank lines between paragraphs; single line breaks become spaces) */
export const parseStory = (text: string): Paragraph[] =>
  text.split(PARAGRAPH_BREAK)
    .map(p => p.trim().replace(/\s*\n\s*/g, " "))
    .filter(p => p.length > 0)
    .flatMap(steps)
    .map(parseParagraph);

/** what is read aloud / shown without markup */
export const plainText = (para: Paragraph): string =>
  para.map(x => (x.kind === "text" ? x.text : x.shown)).join("");

/** every linked key in the story, in order, without repeats */
export function linkedKeys(text: string): string[] {
  const keys = parseStory(text).flat().flatMap(x => (x.kind === "term" ? [x.key] : []));
  return [...new Set(keys)];
}

/** markup mistakes an author can make: stray brackets or bars, spaces just inside [ ] or next to | */
export function markupProblems(text: string): string[] {
  const problems: string[] = [];
  if (/[[\]|]/.test(text.replace(LINK, ""))) {
    problems.push('stray "[", "]" or "|": a linked term is exactly [shown] or [shown|glossary word]');
  }
  for (const m of text.matchAll(LINK)) {
    const parts = [m[1] ?? "", ...(m[2] === undefined ? [] : [m[2]])];
    if (parts.some(s => s !== s.trim() || s.trim() === "")) problems.push(`"${m[0]}" has spaces next to [ ] or |`);
  }
  return problems;
}
