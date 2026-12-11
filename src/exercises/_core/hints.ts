// Hint helpers shared by types: give a nudge without the answer.

/** "I want to go home" → "I w___ t_ g_ h___": first letter of every word, the rest as blanks */
export const initials = (sentence: string): string =>
  sentence.split(" ").map(w => w.replace(/^([^A-Za-z]*[A-Za-z])([A-Za-z']*)/, (_, first: string, rest: string) => first + "_".repeat(rest.length))).join(" ");
