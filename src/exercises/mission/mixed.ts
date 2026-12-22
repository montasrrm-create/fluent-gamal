// Pure: split text that mixes Arabic and English into runs, so each English run can be isolated (lang="en" dir="ltr")
// inside Arabic. An English run starts at a Latin letter and ends at the last Latin letter, digit or closing mark
// before the next Arabic letter; spaces and Arabic punctuation around it stay in the Arabic runs.
export interface Run { en: boolean; text: string }

const ARABIC = /[؀-ۿ]/;

export const hasArabic = (s: string): boolean => ARABIC.test(s);

export function splitScripts(s: string): Run[] {
  const runs: Run[] = [];
  const push = (en: boolean, text: string) => { if (text) runs.push({ en, text }); };
  let last = 0;
  for (const m of s.matchAll(/[A-Za-z][^؀-ۿ]*/g)) {
    let piece = m[0].replace(/[^A-Za-z0-9.!?…'"’)]+$/, "");
    if (piece.endsWith(")") && !piece.includes("(")) piece = piece.replace(/[)\s]+$/, "");
    push(false, s.slice(last, m.index));
    push(true, piece);
    last = m.index + piece.length;
  }
  push(false, s.slice(last));
  return runs;
}
