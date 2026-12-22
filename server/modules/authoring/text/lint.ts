// Writing rules for text that mixes Arabic and English (the part no renderer can fix).
//   W2  Latin ? , ; right after an Arabic word: use ؟ ، ؛
//   W2b An Arabic sentence that ends on ONE English word + "?": "هل نحتاج Cache?" → "هل نحتاج Cache؟"
//   W1  English word + الـ + English word: readers see the two words reversed; keep the term whole: "عن الـSystem Architecture"
//   W8  Arabic-Indic digits (٠-٩): one numeral system, Latin digits
const AR = "ء-يٱ-ۓـ";
export type LintRule = "W1" | "W2" | "W2b" | "W8";
const ARABIC_MARK: Record<string, string> = { "?": "؟", ";": "؛", ",": "،" };
const RULES: { rule: LintRule; re: RegExp; fix?: (m: string) => string }[] = [
  { rule: "W2", re: new RegExp(`[${AR}][\\u064B-\\u0652]*[?;,]`, "g"), fix: m => m.slice(0, -1) + (ARABIC_MARK[m.slice(-1)] ?? "") },
  // only ONE English word glued to the Arabic sentence; a quoted English question ("So what?") keeps its "?"
  { rule: "W2b", re: new RegExp(`[${AR}][\\u064B-\\u0652]* [A-Za-z][\\w'’-]*\\?(?=\\s|$|[${AR}])`, "g"), fix: m => m.slice(0, -1) + "؟" },
  { rule: "W1", re: /[A-Za-z]{2,}\s+(?:ال|الـ)\s?[A-Za-z]{2,}/g },
  { rule: "W8", re: /[٠-٩]/g, fix: d => String(d.charCodeAt(0) - 0x660) },
];
const HAS_ARABIC = new RegExp(`[${AR}]`);
const strip = (s: string) => s.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");

/** problems in one string (empty when fine or when it has no Arabic) */
export function bidiLint(text: string): { rule: LintRule; at: string }[] {
  const t = strip(text);
  if (!HAS_ARABIC.test(t)) return [];
  return RULES.flatMap(({ rule, re }) => [...t.matchAll(re)].map(m => ({ rule, at: m[0].slice(-40) })));
}
/** the same string with the safe automatic fixes applied; tags and entities are left alone */
export function bidiFix(text: string): string {
  if (!HAS_ARABIC.test(strip(text))) return text;
  return text.split(/(<[^>]*>|&[#a-z0-9]+;)/i).map(part => part.startsWith("<") || part.startsWith("&") ? part
    : RULES.reduce((s, { re, fix }) => fix ? s.replace(re, fix) : s, part)).join("");
}
