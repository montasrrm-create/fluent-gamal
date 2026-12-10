// Numbers as words, so "$50,000" and "fifty thousand dollars" compare equal (speech engines write digits).
const SMALL = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const BIG: [number, string][] = [[1e9, "billion"], [1e6, "million"], [1e3, "thousand"]];

export function numberWords(n: number): string {
  if (n < 20) return SMALL[n] ?? String(n);
  if (n < 100) return `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${SMALL[n % 10]}` : ""}`;
  if (n < 1000) return `${SMALL[Math.floor(n / 100)]} hundred${n % 100 ? ` ${numberWords(n % 100)}` : ""}`;
  for (const [v, w] of BIG) if (n >= v) return `${numberWords(Math.floor(n / v))} ${w}${n % v ? ` ${numberWords(n % v)}` : ""}`;
  return String(n);
}

/** "$5" → "five dollars", "5%" → "five percent", "3.5" → "three point five" */
export function spellNumbers(s: string): string {
  return s.replace(/\$\s?(\d[\d,]*(?:\.\d+)?)/g, "$1 dollars")
    .replace(/(\d[\d,]*(?:\.\d+)?)\s?%/g, "$1 percent")
    .replace(/\d[\d,]*(?:\.\d+)?/g, m => {
      const [i = "", d] = m.replace(/,/g, "").split(".");
      const n = Number(i);
      if (!Number.isFinite(n) || n >= 1e12) return m;
      return numberWords(n) + (d ? ` point ${d.split("").map(x => SMALL[Number(x)]).join(" ")}` : "");
    });
}
