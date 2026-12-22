// Answer comparison helpers shared by exercise checkers. Pure functions, unit-tested.

/** lowercase, unify quotes, drop punctuation at the ends and extra spaces */
export function normalizeAnswer(s: string): string {
  return s.toLowerCase()
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .replace(/^[\s"'.,!?;:]+|[\s"'.,!?;:]+$/g, "");
}

export const sameAnswer = (a: string, b: string): boolean => normalizeAnswer(a) === normalizeAnswer(b);

/** plain text → safe inside rich HTML */
export const escapeText = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
