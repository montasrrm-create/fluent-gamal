// Writing rules for text that mixes Arabic and English (the part no renderer can fix).
// Used by the content validator (MCP uploads), scripts/bidi-scan.mjs (built-in data) and the tests.
// Rendering (isolating English runs) is done in the browser: js/common.js bidiHTML + the bidi observer.
//
//   W2  Latin ? , ; right after an Arabic word: use ؟ ، ؛ (an Arabic sentence takes Arabic punctuation).
//   W2b An Arabic sentence that ends on ONE English word + "?": "هل نحتاج Cache?" → "هل نحتاج Cache؟".
//   W1  English word + الـ + English word ("عن Architecture الـSystem"): readers see the two words reversed;
//       keep the term whole: "عن الـSystem Architecture".
//   W8  Arabic-Indic digits (٠-٩) next to English or Latin digits: one numeral system, Latin digits.
const AR = "ء-يٱ-ۓـ";
const RULES = [
  { rule: "W2", re: new RegExp(`[${AR}][\\u064B-\\u0652]*[?;,]`, "g"), fix: m => m.slice(0, -1) + ({ "?": "؟", ";": "؛", ",": "،" })[m.slice(-1)] },
  // only ONE English word glued to the Arabic sentence; a quoted English question ("So what?", "How about you?") keeps its "?"
  { rule: "W2b", re: new RegExp(`[${AR}][\\u064B-\\u0652]* [A-Za-z][\\w'’-]*\\?(?=\\s|$|[${AR}])`, "g"), fix: m => m.slice(0, -1) + "؟" },
  { rule: "W1", re: /[A-Za-z]{2,}\s+(?:ال|الـ)\s?[A-Za-z]{2,}/g },
  { rule: "W8", re: /[٠-٩]/g, fix: d => String(d.charCodeAt(0) - 0x660) },
];
const strip = s => String(s).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");

/** problems in one string: [{rule, at}] (empty when fine or when the string has no Arabic) */
export function bidiLint(text) {
  const t = strip(text);
  if (!new RegExp(`[${AR}]`).test(t)) return [];
  const out = [];
  for (const { rule, re } of RULES) for (const m of t.matchAll(re)) out.push({ rule, at: m[0].slice(-40) });
  return out;
}

/** the same string with the safe automatic fixes applied (W2, W2b, W8); tags and entities are left alone */
export function bidiFix(text) {
  let s = String(text);
  if (!new RegExp(`[${AR}]`).test(strip(s))) return s;
  return s.split(/(<[^>]*>|&[#a-z0-9]+;)/i).map(part => {
    if (part.startsWith("<") || part.startsWith("&")) return part;
    for (const { rule, re, fix } of RULES) if (fix && rule !== "W1") part = part.replace(re, fix);
    return part;
  }).join("");
}
