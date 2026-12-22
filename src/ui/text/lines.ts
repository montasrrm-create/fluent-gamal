// Pure: where one line of a mixed explanation may be cut. Works on the plain text of a line (no tags), so an author, or
// any AI, may put bold, code or English pieces anywhere and the rules still see whole sentences.
export const AR = /[\u0600-\u06FF]/;
export interface Cut { from: number; to: number; colon?: boolean }

const words = (s: string) => (s.match(/[A-Za-z0-9][^\s]*/g) ?? []).length;
/** a complete English sentence at the start of `s`: a capital, 3 words or more, and no Arabic before it ends */
const EXAMPLE = /^["“]?[A-Z][^\u0600-\u06FF]*?(?:[.?!]["”]?(?=\s|$)|$)/;
const startsExample = (rest: string): boolean => words(EXAMPLE.exec(rest)?.[0] ?? "") >= 3;
/** after ":" a longer piece of English that fills the rest of the line is an example too, whatever letter it starts with */
const fillsLine = (rest: string): boolean => /^["“]?[a-z]/.test(rest) && !AR.test(rest) && words(rest) >= 5 && !/[=+→]/.test(rest);
const isExample = (line: string): boolean => !AR.test(line) && words(line) >= 3;

const PAIRS: [RegExp, RegExp][] = [[/«/g, /»/g], [/\(/g, /\)/g], [/“/g, /”/g]];
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;
/** inside a quote or brackets a new sentence stays where it is */
const isOpen = (said: string): boolean => PAIRS.some(([a, b]) => count(said, a) > count(said, b)) || count(said, /"/g) % 2 === 1;

/** «كلمة Shh! معناها»: the mark is part of an English word the Arabic sentence is about, so the sentence goes on */
const markOfWord = (said: string, rest: string): boolean => /[A-Za-z][?!]$/.test(said) && AR.test(said) && !startsExample(rest);

/** "د. أحمد", "12. الخطوة": this full stop does not end a sentence; «من غير s.» does */
function isShortDot(said: string, bare: string): boolean {
  const word = (bare.split(/\s+/).pop() ?? "").replace(/^[«("“]+/, "");
  return /\.["»”)]?$/.test(said) && ((word.length < 2 && !/[a-z]/.test(word)) || /^\d+$/.test(word));
}

/** may a new line start after the sentence `said` (it includes its mark) and before `rest`? */
function endsSentence(said: string, rest: string): boolean {
  const bare = said.replace(/[.؟?!]["»”)]?$/, "");
  if (!rest || bare.endsWith(".") || isOpen(said) || markOfWord(said, rest)) return false;                       // "..." stays
  if (isShortDot(said, bare)) return false;
  if (isExample(said)) return AR.test(rest) || startsExample(rest);
  return AR.test(said) && (AR.test(rest) || startsExample(rest));
}

/** 1) after a sentence  2) after ": " or " — " that introduces an English example  3) where the author pressed Enter */
const PLACES = /([.؟?!]["»”)]?)(\s+)|(:|\s[—–-])(\s+)|(\s*\n\s*)/g;

/** "1. … 2. … 3. …" and "• … • …" written in one paragraph: one line each */
function listCuts(text: string): Cut[] {
  const cuts: Cut[] = [];
  if (/(?:^|[:.؟?!]\s+)\s*1[.)] /.test(text)) {
    let next = 1;
    for (const m of text.matchAll(/(^|\s+)(\d{1,2})[.)] (?=\S)/g)) {
      if (Number(m[2]) !== next) continue;
      next++;
      if (m.index > 0) cuts.push({ from: m.index, to: m.index + (m[1] ?? "").length });
    }
    if (next < 3) return [];                                                            // a lone "1." is not a list
  }
  for (const m of text.matchAll(/(\s+)(?=[•▪●] )/g)) if (m.index > 0) cuts.push({ from: m.index, to: m.index + m[0].length });
  return cuts;
}

/** does ": " or " — " introduce an English example here? */
const opensExample = (said: string, rest: string): boolean => AR.test(said) && !isOpen(said) && (startsExample(rest) || fillsLine(rest));

/** the cut at one place of PLACES, or null when the line goes on there */
function cutAt(m: RegExpExecArray, said: string, rest: string, enter: boolean): Cut | null {
  const mark = m[1] ?? "", cut: Cut = { from: m.index + mark.length, to: m.index + m[0].length };
  if (!rest || !said) return null;
  if (m[3]) return opensExample(said, rest) ? { ...cut, colon: true } : null;
  if (enter && m[0].includes("\n")) return cut;
  return mark && endsSentence(said, rest) ? cut : null;
}

/** the pieces of white space that become line ends, in order. `enter`: a typed line end counts (no tags make the lines) */
export function cutsOf(text: string, enter: boolean): Cut[] {
  const items = listCuts(text), cuts = [...items];
  let from = 0;
  for (const m of text.matchAll(PLACES)) {
    from = Math.max(from, ...items.filter(c => c.to <= m.index).map(c => c.to));
    const said = text.slice(from, m.index + (m[1]?.length ?? 0)).trim();
    const cut = cutAt(m, said, text.slice(m.index + m[0].length).trim(), enter);
    if (cut) { cuts.push(cut); from = cut.to; }
  }
  cuts.sort((a, b) => a.from - b.from);
  return cuts.filter((c, i) => i === 0 || c.from >= (cuts[i - 1]?.to ?? 0));
}
