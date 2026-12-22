// Pure: a mixed Arabic/English title → pieces, so every English run (words plus the spaces and signs between them)
// can be its own lang="en" dir="ltr" element and bidi never reorders it inside the Arabic line.
// A run must contain a Latin letter: a bare number ("3 أسئلة") stays in the Arabic text.

export interface Run { text: string; en: boolean }

const WORD = "[A-Za-z0-9][A-Za-z0-9'’%#@_-]*";
const RUN = new RegExp(`${WORD}(?:[ ,./!?:;+=*·–—→&]+${WORD})*`, "g");

export function englishRuns(text: string): Run[] {
  const out: Run[] = [];
  let at = 0;
  for (const m of text.matchAll(RUN)) {
    if (!/[A-Za-z]/.test(m[0])) continue;
    if (m.index > at) out.push({ text: text.slice(at, m.index), en: false });
    out.push({ text: m[0], en: true });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at), en: false });
  return out;
}
