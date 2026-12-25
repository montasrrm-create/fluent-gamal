// Text hygiene done by the SERVER, whatever wrote the text: invisible direction marks, <bdi>/dir/style, Arabic-Indic digits,
// Latin ? , ; after Arabic words, Markdown marks and spacing. Applied before storing and again when serving. Idempotent.
export const BIDI_VER = 2;
export interface Fix { rule: string; before: string; after: string }
export interface Normalized<T> { data: T; fixes: (Fix & { path: string })[]; summary: FixSummary | null }
export interface FixSummary { count: number; by_rule: Record<string, number>; examples: (Fix & { path: string })[] }

const AR = "ء-يٱ-ۓ";                                   // Arabic letters (not tatweel)
const MARKS = "[\\u064B-\\u0652]*";
const HAS_ARABIC = new RegExp(`[${AR}]`);
const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\u061C\uFEFF]/g;
const ENTITY_MARKS = /&(?:lrm|rlm|#x?0*(?:8206|8207|200e|200f|8234|8235|8236|8237|8238|8294|8295|8296|8297|8298|8299|202a|202b|202c|202d|202e|2066|2067|2068|2069));/gi;
const SKIP_TAGS = /<\/?(?:bdi|bdo|font)\b[^>]*>/gi;
const ATTRS = /\s+(?:dir|lang|style)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const ARABIC_MARK: Record<string, string> = { "?": "؟", ";": "؛", ",": "،" };
const digit = (d: string) => { const c = d.charCodeAt(0); return String(c >= 0x6F0 ? c - 0x6F0 : c - 0x660); };

/** text OUTSIDE tags and entities: [rule, pattern, replacement], in order */
const ALWAYS_FIRST: [string, RegExp, (...m: string[]) => string][] = [
  ["C1", INVISIBLE, () => ""], ["C2", /\u00A0/g, () => " "], ["W8", /[\u0660-\u0669\u06F0-\u06F9]/g, digit]];
const IN_ARABIC: typeof ALWAYS_FIRST = [
  ["W2", new RegExp(`([${AR}]${MARKS})[ \\t]*([?;,])`, "g"), (_m, a, p) => (a ?? "") + (ARABIC_MARK[p ?? ""] ?? "")],
  ["W2c", new RegExp(`([A-Za-z0-9%)»"'])[ \\t]*([;,])(?=\\s+(?:و|ف|ب|ل|ك)?[${AR}])`, "g"), (_m, a, p) => (a ?? "") + (ARABIC_MARK[p ?? ""] ?? "")],
  ["W2b", new RegExp(`([${AR}]${MARKS} [A-Za-z][\\w'’-]*)\\?(?=\\s|$|[${AR}])`, "g"), (_m, a) => `${a}؟`]];
const ALWAYS_LAST: typeof ALWAYS_FIRST = [
  ["S1", /[ \t]+([،؛؟])/g, (_m, p) => p ?? ""], ["S1", /([،؛؟])(?=[A-Za-z0-9\u0621-\u064A])/g, (_m, p) => `${p} `], ["S2", /[ \t]{2,}/g, () => " "]];

/** Markdown that a model wrote out of habit: the app shows HTML or plain text, so the marks would appear as they are.
 *  Only in Arabic text (an English code example may need them); "2 ** 3" has spaces inside and stays. */
const MARKDOWN: typeof ALWAYS_FIRST = [
  ["M1", /([.؟!:،])\s*(?:\\n)+\s*/g, (_m, p) => `${p}\n`],
  ["M1", /\*\*(?=\S)([^*\n]+?)(?<=\S)\*\*/g, (_m, x) => x ?? ""],
  ["M1", /`([^`\n]+)`/g, (_m, x) => x ?? ""],
  ["M1", /(^|\n)[ \t]*#{1,4} +/g, (_m, start) => start ?? ""],
  ["M1", /(^|\n)[ \t]*[-*] +(?=\S)/g, (_m, start) => `${start}• `]];

const short = (s: string) => s.length > 40 ? "…" + s.slice(-40) : s;

class Fixer {
  readonly fixes: Fix[] = [];
  replace(s: string, rule: string, re: RegExp, to: (...m: string[]) => string): string {
    return s.replace(re, (...a: string[]) => {
      const out = to(...a), m = a[0] ?? "";
      if (out !== m) this.fixes.push({ rule, before: short(m), after: short(out) });
      return out;
    });
  }
  segment(text: string): string {
    const run = (s: string, rules: typeof ALWAYS_FIRST) => rules.reduce((x, [rule, re, to]) => this.replace(x, rule, re, to), s);
    const s = run(text, ALWAYS_FIRST);
    return run(HAS_ARABIC.test(s) ? run(s, IN_ARABIC) : s, ALWAYS_LAST);
  }
  markdown(text: string): string {
    if (!HAS_ARABIC.test(text)) return text;
    return MARKDOWN.reduce((x, [rule, re, to]) => this.replace(x, rule, re, to), text);
  }
  html(text: string): string {
    let s = this.replace(text, "C1", ENTITY_MARKS, () => "");
    s = this.replace(s, "C3", SKIP_TAGS, () => "");
    s = this.replace(s, "C3", /<[^>]*>/g, t => (t ?? "").replace(ATTRS, ""));
    return s.split(/(<[^>]*>|&[#a-z0-9]+;)/i).map(p => p.startsWith("<") || p.startsWith("&") ? p : this.segment(p)).join("");
  }
}
export function normalizeText(input: string): { text: string; fixes: Fix[] } {
  const fixer = new Fixer(), nfc = fixer.markdown(input.normalize("NFC"));
  const s = /[<&]/.test(nfc) ? fixer.html(nfc) : fixer.segment(nfc), text = s.trim();
  if (text !== s) fixer.fixes.push({ rule: "S2", before: "(edge space)", after: "" });
  return { text, fixes: fixer.fixes };
}
/** every string inside obj (any depth); keys and non-strings are untouched */
export function normalizeContent<T>(obj: T): Normalized<T> {
  const fixes: (Fix & { path: string })[] = [];
  const walk = (v: unknown, path: string): unknown => {
    if (typeof v === "string") { const r = normalizeText(v); fixes.push(...r.fixes.map(f => ({ path, ...f }))); return r.text; }
    if (Array.isArray(v)) return v.map((x, i) => walk(x, `${path}[${i}]`));
    // a code sample is shown as it was written: its spaces are its layout
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "code" && typeof x === "string" ? x : walk(x, path ? `${path}.${k}` : k)]));
    return v;
  };
  const data = walk(obj, "") as T, by_rule: Record<string, number> = {};
  for (const f of fixes) by_rule[f.rule] = (by_rule[f.rule] ?? 0) + 1;
  return { data, fixes, summary: fixes.length ? { count: fixes.length, by_rule, examples: fixes.slice(0, 8) } : null };
}
