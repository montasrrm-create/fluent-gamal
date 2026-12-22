// Pure: Arabic explanations are read line by line. A sentence that ends inside a paragraph starts the next one on its
// own line, whatever the author (or an AI) wrote. Only between sentences, never inside bold/English pieces or a formula.
// The break is written as <span class="ln"></span> (Rich draws it as a line with a little space).
const INLINE = /^(b|strong|i|em|u|small|span|code|s|bdi)$/;
const AR = /[\u0600-\u06FF]/;
export const LINE_BREAK = '<span class="ln"></span>';

interface Walk { depth: number; box: boolean; line: string; out: string }

/** a tag: track nesting; a block tag starts a new line */
function onTag(w: Walk, t: string): void {
  const m = /^<(\/?)([a-z0-9]+)/i.exec(t), tag = (m?.[2] ?? "").toLowerCase(), closing = m?.[1] === "/";
  if (tag === "div") w.box = closing ? false : /class="formula"/.test(t) || w.box;
  if (tag === "span" && /class="ln"/.test(t)) w.line = "";
  if (INLINE.test(tag)) w.depth = Math.max(0, w.depth + (closing ? -1 : 1)); else w.line = "";
  w.out += t;
}

/** may a new line start after `said` and before `rest`? */
function breaksHere(said: string, rest: string, mark: string): boolean {
  if (!rest || !AR.test(said) || !AR.test(rest) || said.endsWith(".")) return false;   // English text and "..." stay
  const word = (said.split(/\s+/).pop() ?? "").replace(/^[«("“]+/, "");
  return !(mark.startsWith(".") && word.length < 2);                                   // "د. أحمد"
}

/** an English example that closes an Arabic line ("...خلصت: We sold 4,000 units.") starts on its own line */
function exampleSplit(text: string, tail: string): [string, string] | null {
  const ex = /^([^]*[\u0600-\u06FF][^]*?):[ \n]+([^\u0600-\u06FF]+)$/.exec(text);
  const example = (ex?.[2] ?? "") + tail;
  if (!ex || AR.test(tail) || example.trim().split(/\s+/).length < 3 || !/^[A-Z"“]/.test(example)) return null;
  return [ex[1] ?? "", ex[2] ?? ""];
}

/** text outside every inline tag; `tail` = what is left of this visible line after it */
function onText(w: Walk, t: string, tail: string): void {
  let from = 0;
  for (const m of t.matchAll(/([.؟!]["»”)]?)[ \n]+/g)) {
    const end = m.index + m[0].length, mark = m[1] ?? "";
    if (!breaksHere((w.line + t.slice(from, m.index)).trim(), (t.slice(end) + tail).trim(), mark)) continue;
    w.out += t.slice(from, m.index) + mark + LINE_BREAK;
    from = end;
    w.line = "";
  }
  const last = t.slice(from), ex = exampleSplit(last, tail);
  if (ex) { w.out += `${ex[0]}:${LINE_BREAK}${ex[1]}`; w.line = ex[1]; return; }
  w.line += last;
  w.out += last;
}

export function tidy(html: string): string {
  const tokens = html.match(/<[^>]*>|[^<]+/g) ?? [];
  const w: Walk = { depth: 0, box: false, line: "", out: "" };
  tokens.forEach((t, i) => {
    if (t.startsWith("<")) { onTag(w, t); return; }
    if (w.depth || w.box) { w.line += t; w.out += t; return; }
    // a block tag ends the line, so nothing is added before </p>, <br>, <li>…
    const tail = (tokens.slice(i + 1).join("").split(/<\/?(?:p|br|div|ul|ol|li)\b/i)[0] ?? "").replace(/<[^>]*>/g, "");
    onText(w, t, tail);
  });
  return w.out;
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
