// Text hygiene for Arabic + English content, applied by the SERVER to everything it stores or serves.
// Why here and not "ask the AI to write it right": whatever model (or person) uploads, the stored text is already clean.
//
//   normalizeText(s)      one string  -> {text, fixes}
//   normalizeContent(obj) every string inside a lesson / unit / track object -> {data, fixes, summary}
//   BIDI_VER              version of these rules, stored on every row (content.bidi_ver). When the rules improve, bump it:
//                         rows with an older version are re-normalized when they are read, and normalize_content backfills them.
//
// Only MECHANICAL, meaning-preserving corrections live here (a rule that could change meaning is a validator error instead):
//   C1  invisible direction / zero-width characters (LRM RLM LRE RLE PDF LRO RLO LRI RLI FSI PDI ALM ZWSP BOM): removed.
//       The renderer isolates English runs itself; hand-placed marks fight it and break search / answer matching.
//   C2  no-break space -> space.            C3  <bdi> <bdo> <font>, dir= lang= style= attributes, &lrm; &rlm;: removed.
//   W8  Arabic-Indic and Persian digits -> 0-9 (one numeral system).
//   W2  Latin ? , ; after an Arabic word -> Arabic ؟ ، ؛ (spaces before it removed).
//   W2b "هل نحتاج Cache?" -> "هل نحتاج Cache؟" (an Arabic sentence ending in ONE English word).
//   S1  no space before ، ؛ ؟ and one space after them;  S2  runs of spaces/tabs -> one space; ends trimmed.
// Not fixable by a machine (reported by the validator with the fix spelled out): W1 "English الـ English" word order.
export const BIDI_VER = 1;

const AR = "ء-يٱ-ۓ";                                   // Arabic letters (not tatweel)
const MARKS = "[\\u064B-\\u0652]*";
const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\u061C\uFEFF]/g;
const ENTITY_MARKS = /&(?:lrm|rlm|#x?0*(?:8206|8207|200e|200f|8234|8235|8236|8237|8238|8294|8295|8296|8297|8298|8299|202a|202b|202c|202d|202e|2066|2067|2068|2069));/gi;
const SKIP_TAGS = /<\/?(?:bdi|bdo|font)\b[^>]*>/gi;
const ATTRS = /\s+(?:dir|lang|style)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const hasAr = new RegExp(`[${AR}]`);

function make() {
  const fixes = [];
  const rep = (s, re, to, rule) => s.replace(re, (...a) => {
    const m = a[0], out = typeof to === "function" ? to(...a) : to;
    if (out !== m) fixes.push({ rule, before: m.length > 40 ? "…" + m.slice(-40) : m, after: out.length > 40 ? "…" + out.slice(-40) : out });
    return out;
  });
  return { fixes, rep };
}

// text OUTSIDE tags / entities
function fixSegment(seg, rep) {
  let s = seg;
  s = rep(s, INVISIBLE, "", "C1");
  s = rep(s, /\u00A0/g, " ", "C2");
  s = rep(s, /[\u0660-\u0669\u06F0-\u06F9]/g, d => String((d.charCodeAt(0) & 0xF) % 16 > 9 ? d : d.charCodeAt(0) >= 0x6F0 ? d.charCodeAt(0) - 0x6F0 : d.charCodeAt(0) - 0x660), "W8");
  if (hasAr.test(s)) {
    s = rep(s, new RegExp(`([${AR}]${MARKS})[ \\t]*([?;,])`, "g"), (m, a, p) => a + ({ "?": "؟", ";": "؛", ",": "،" })[p], "W2");
    s = rep(s, new RegExp(`([${AR}]${MARKS} [A-Za-z][\\w'’-]*)\\?(?=\\s|$|[${AR}])`, "g"), (m, a) => a + "؟", "W2b");
  }
  s = rep(s, /[ \t]+([،؛؟])/g, (m, p) => p, "S1");
  s = rep(s, /([،؛؟])(?=[A-Za-z0-9\u0621-\u064A])/g, (m, p) => p + " ", "S1");
  s = rep(s, /[ \t]{2,}/g, " ", "S2");
  return s;
}

export function normalizeText(input) {
  if (typeof input !== "string") return { text: input, fixes: [] };
  const { fixes, rep } = make();
  let s = input.normalize("NFC");
  if (/[<&]/.test(s)) {
    s = rep(s, ENTITY_MARKS, "", "C1");
    s = rep(s, SKIP_TAGS, "", "C3");
    s = rep(s, /<[^>]*>/g, t => t.replace(ATTRS, ""), "C3");
    s = s.split(/(<[^>]*>|&[#a-z0-9]+;)/i).map(p => (p[0] === "<" || p[0] === "&") ? p : fixSegment(p, rep)).join("");
  } else s = fixSegment(s, rep);
  const t = s.trim();
  if (t !== s) { fixes.push({ rule: "S2", before: "(edge space)", after: "" }); s = t; }
  return { text: s, fixes };
}

/** every string inside obj (any depth), including array items and object values; keys and non-strings are untouched */
export function normalizeContent(obj) {
  const all = [];
  const walk = (v, path) => {
    if (typeof v === "string") { const r = normalizeText(v); r.fixes.forEach(f => all.push({ path, ...f })); return r.text; }
    if (Array.isArray(v)) return v.map((x, i) => walk(x, `${path}[${i}]`));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, path ? `${path}.${k}` : k)]));
    return v;
  };
  const data = walk(obj, "");
  const by_rule = {}; all.forEach(f => { by_rule[f.rule] = (by_rule[f.rule] || 0) + 1; });
  return { data, fixes: all, summary: all.length ? { count: all.length, by_rule, examples: all.slice(0, 8) } : null };
}
