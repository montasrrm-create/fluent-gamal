// Text hygiene done by the SERVER, whatever wrote the text: invisible direction marks, <bdi>/dir/style, Arabic-Indic digits,
// Latin ? , ; after Arabic words, Markdown marks and spacing, and the «.»/«:» after a short English ending of an Arabic line (W6). Applied before storing and again when serving. Idempotent.
import { isEnglishSentence } from "../shared/_schema/englishSentence.gen.ts";
export const BIDI_VER = 3;   // 3: rule W6
export interface Fix { rule: string; before: string; after: string }
export interface Normalized<T> { data: T; fixes: (Fix & { path: string })[]; summary: FixSummary | null }
export interface FixSummary { count: number; by_rule: Record<string, number>; rules: Record<string, string>; examples: (Fix & { path: string })[] }

const AR = "ء-يٱ-ۓ";                                   // Arabic letters (not tatweel)
const MARKS = "[\\u064B-\\u0652]*";
const HAS_ARABIC = new RegExp(`[${AR}]`);
const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\u061C\uFEFF]/g;
const ENTITY_MARKS = /&(?:lrm|rlm|#x?0*(?:8206|8207|200e|200f|8234|8235|8236|8237|8238|8294|8295|8296|8297|8298|8299|202a|202b|202c|202d|202e|2066|2067|2068|2069));/gi;
const SKIP_TAGS = /<\/?(?:bdi|bdo|font)\b[^>]*>/gi;
const ATTRS = /\s+(?:dir|lang|style)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const ARABIC_MARK: Record<string, string> = { "?": "؟", ";": "؛", ",": "،" };
const digit = (d: string) => { const c = d.charCodeAt(0); return String(c >= 0x6F0 ? c - 0x6F0 : c - 0x660); };

/** said next to each code in the answer, so nobody has to open the guide to know what was changed */
const RULE_MEANING: Record<string, string> = {
  C1: "invisible direction marks removed", C2: "non-breaking space turned into a space", C3: "dir/lang/style attributes and <bdi> removed",
  M1: "Markdown turned into plain text", S1: "spacing around Arabic punctuation", S2: "extra spaces removed",
  W2: "Latin ? ; , in an Arabic sentence turned into ؟ ؛ ،", W6: "«.» or «:» dropped after the English words that end an Arabic line (it would show on the far left)",
  W8: "Arabic digits turned into 0-9",
};
const ruleMeaning = (code: string): string => RULE_MEANING[code.replace(/[a-z]$/, "")] ?? code;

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

/** W6: an Arabic line that ends with a few English words and then «.» or «:». No renderer can put that mark where both
 *  readers expect it: it lands on the far left, glued to the English («:have / has + V3»). The mark says nothing the line
 *  does not, so it goes. A whole English sentence keeps its own mark («زي: I found a bug in the code.»). */
const LINE_END = /([.:])((?:\s*<\/(?:b|strong|em|i|span|q|u)>)*)[ \t]*(?=<\/(?:p|li|h[1-6]|div|td|blockquote)>|<br\s*\/?>|\n|$)/gi;
const LINE_START = /<(?:p|li|h[1-6]|div|td|blockquote|br)\b[^>]*>|\n/gi;
const ENGLISH_END = /([A-Za-z0-9][A-Za-z0-9 /+'’()&,.-]*)["”»']?$/;
/** a «:» right before a list or a formula introduces it, so it stays */
const LIST_NEXT = /^(?:\s|<\/(?:b|strong|em|i|span|q|u|p|div)>|<br\s*\/?>)*(?:<(?:ul|ol)\b|<div[^>]*formula|• )/i;
const ABBREVIATION = /(?:\betc|\be\.g|\bi\.e|\bvs|\b[A-Z]\.[A-Z]|\.)$/;
/** the lines of text (HTML or plain) whose final mark W6 drops: [index of the mark, the line as read] */
export function englishEndings(text: string): [number, string][] {
  const out: [number, string][] = [];
  for (const m of text.matchAll(LINE_END)) {
    const at = m.index ?? 0, line = lineBefore(text, at), mark = m[1] ?? "";
    if (endsInEnglishFragment(line, mark) && !(mark === ":" && LIST_NEXT.test(text.slice(at + 1)))) out.push([at, line + mark]);
  }
  return out;
}
/** the text of the line that ends at `at`, without tags */
function lineBefore(text: string, at: number): string {
  let start = 0;
  for (const o of text.slice(0, at).matchAll(LINE_START)) start = (o.index ?? 0) + o[0].length;
  return text.slice(start, at).replace(/<[^>]*>/g, "").replace(/&[#a-z0-9]+;/gi, " ").trimEnd();
}
/** an Arabic line whose last words are a few English ones: not an abbreviation, and not a whole sentence ending in its own
 *  full stop (the app's text engine keeps that dot with the English: the same isEnglishSentence) */
function endsInEnglishFragment(line: string, mark: string): boolean {
  const en = ENGLISH_END.exec(line), fragment = (en?.[1] ?? "").trim();
  if (!en || !/[A-Za-z]/.test(fragment)) return false;
  const before = line.slice(0, en.index).trimEnd();
  // «(Who + Action + Detail).»: the closing bracket already separates the mark from the English
  if (before.endsWith("(") && fragment.endsWith(")")) return false;
  return HAS_ARABIC.test(before) && !/[A-Za-z0-9]$/.test(before) && !(mark === "." && isEnglishSentence(fragment, 4)) && !ABBREVIATION.test(fragment);
}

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
  let s = /[<&]/.test(nfc) ? fixer.html(nfc) : fixer.segment(nfc);
  for (const [at, line] of englishEndings(s).reverse()) { s = s.slice(0, at) + s.slice(at + 1); fixer.fixes.push({ rule: "W6", before: short(line), after: short(line.slice(0, -1)) }); }
  const text = s.trim();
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
  return { data, fixes, summary: fixes.length ? { count: fixes.length, by_rule, rules: Object.fromEntries(Object.keys(by_rule).map(r => [r, ruleMeaning(r)])), examples: fixes.slice(0, 8) } : null };
}
