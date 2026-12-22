// Pure: Arabic explanations are read line by line. Every sentence, list item and English example starts on its own line,
// whatever the author (or an AI) wrote and wherever the tags are. lines.ts decides WHERE; this file cuts the HTML there,
// closing the open inline tags before the cut and opening them again after it.
// The break is written as <span class="ln"></span> (Rich draws it as a line with a little space).
import { wordsThenArabic } from "./direction";
import { AR, cutsOf, type Cut } from "./lines";

const INLINE = /^<\/?(?:b|strong|i|em|u|small|span|code|s|bdi)\b/i;
export const LINE_BREAK = '<span class="ln"></span>';
const TOKEN = /<span class="ln"><\/span>|<div class="formula">[\s\S]*?<\/div>|<[^>]*>|&[a-z0-9#]+;|[^<]/gi;
const ENTITY: Record<string, string> = { "&quot;": '"', "&amp;": "&", "&#39;": "'", "&laquo;": "«", "&raquo;": "»" };

/** one line of the source: inline tags and characters only. `plain` has exactly one character per character token */
interface Line { tokens: string[]; plain: string }
const isTag = (t: string) => t.length > 1 && t.startsWith("<");

function plainOf(tokens: string[]): string {
  let code = 0, out = "";
  for (const t of tokens) {
    if (isTag(t)) { if (/^<code/i.test(t)) code++; else if (/^<\/code/i.test(t)) code--; continue; }
    const c = t.length > 1 ? ENTITY[t] ?? "\u00A0" : t;
    out += code && /[.:?!\s—–-]/.test(c) ? "x" : c;                                      // code is never cut
  }
  return out;
}

const nameOf = (tag: string) => /^<\/?([a-z0-9]+)/i.exec(tag)?.[1] ?? "";

function write({ tokens }: Line, cuts: Cut[]): string {
  const open: string[] = [];
  let out = "", at = 0, k = 0;
  for (const t of tokens) {
    if (isTag(t)) { if (t.startsWith("</")) open.pop(); else open.push(t); out += t; continue; }
    const cut = cuts[k];
    if (cut && at === cut.from) out += (cut.colon ? ":" : "") + [...open].reverse().map(o => `</${nameOf(o)}>`).join("") + LINE_BREAK + open.join("");
    if (!cut || at < cut.from) out += t;
    at++;
    if (cut && at >= cut.to) k++;
  }
  return out.replace(/<(b|strong|i|em|u|small|code|s|bdi|span)(?: class="en")?><\/\1>/g, "");  // a tag closed right at the cut
}

function once(html: string): string {
  const enter = !/<(?:p|br|li|div)\b/i.test(html);
  let out = "", line: string[] = [];
  const end = () => { const plain = plainOf(line); out += write({ tokens: line, plain }, cutsOf(plain, enter)); line = []; };
  for (const t of html.match(TOKEN) ?? []) {
    if (isTag(t) && (t === LINE_BREAK || !INLINE.test(t))) { end(); out += t; } else line.push(t);
  }
  end();
  return out;
}

/** <p class="en"> that is really an Arabic line about English words: it reads right to left like its neighbours */
const unboxArabic = (html: string): string => html.replace(/<(p|div|li) class="en">([\s\S]*?)<\/\1>/g, (all, tag: string, body: string) => {
  const plain = body.replace(/<[^>]*>/g, ""), arabic = (plain.match(/[\u0600-\u06FF]/g) ?? []).length, latin = (plain.match(/[A-Za-z]/g) ?? []).length;
  return arabic * 2 > latin || wordsThenArabic(plain) ? `<${tag}>${body}</${tag}>` : all;                          // a short gloss after a sentence stays
});

/** a new line can show another one (a list after a heading), so it goes on until nothing changes */
export function tidy(html: string): string {
  if (!AR.test(html)) return html;                                                       // an English text is not an explanation
  let now = unboxArabic(html);
  for (let i = 0; i < 5; i++) { const next = once(now); if (next === now) break; now = next; }
  return now;
}

/** a formula box holds several lines; each line's direction comes from what it says, never from the box: with Arabic
 *  it reads right to left (and its arrow points the way it reads), purely English reads left to right */
export function formulaLines(html: string): string {
  return html.replace(/(<div class="formula">)([\s\S]*?)(<\/div>)/g, (all, open: string, body: string, close: string) => {
    if (/<div|class="fl"/.test(body)) return all;
    return open + body.split(/<br\s*\/?>/i).map(line => {
      if (!line.replace(/<[^>]*>|&[a-z]+;|\s/g, "")) return line;
      const rtl = AR.test(line.replace(/<[^>]*>/g, ""));
      return `<span class="fl" dir="${rtl ? "rtl" : "ltr"}">${rtl ? line.replace(/→/g, "←") : line}</span>`;
    }).join("") + close;
  });
}
