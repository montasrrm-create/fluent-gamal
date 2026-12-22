// Arabic counted nouns: 2–10 take the plural, everything else the singular («5 جمل», «12 جملة»).
export const countedNoun = (n: number, one: string, many: string): string => `${n} ${n >= 2 && n <= 10 ? many : one}`;
