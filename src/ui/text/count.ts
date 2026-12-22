/** جملة → جملتين، سؤال → سؤالين */
const dual = (one: string): string => (one.endsWith("ة") ? `${one.slice(0, -1)}تين` : `${one}ين`);

// Arabic counted nouns: two is a word of its own («جملتين»);: 2–10 take the plural, everything else the singular («5 جمل», «12 جملة»).
export function countedNoun(n: number, one: string, many: string): string {
  if (n === 2 && !one.includes(" ")) return dual(one);
  return `${n} ${n >= 2 && n <= 10 ? many : one}`;
}
