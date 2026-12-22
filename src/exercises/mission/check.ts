// Pure: feedback on an open task without AI. There is no wrong answer: once the learner writes MIN_WORDS English
// words the verdict is "done", with counts, the lesson words they used and one or two they could still add.
import type { Verdict } from "@schema/result";
import type { MissionItem } from "./kind";

/** at least this many English words before giving feedback (fewer = a gentle nudge, no verdict) */
export const MIN_WORDS = 3;
/** how many unused lesson words to suggest */
const SUGGEST = 2;
/** words allowed between the parts of a phrase: "gave it up", "took him for granted" */
const GAP = 2;

export interface MissionCheck {
  verdict: Verdict;
  /** English words written */
  words: number;
  /** sentences written (at least 1) */
  sentences: number;
  /** lesson words used, as written in the lesson */
  used: string[];
  /** lesson words to try next */
  suggest: string[];
}

const ARABIC = /[؀-ۿ]/;

/** lowercase English tokens; curly apostrophes become straight */
export const tokens = (s: string): string[] => s.toLowerCase().replace(/[‘’]/g, "'").match(/[a-z0-9]+(?:'[a-z]+)*/g) ?? [];

/** English words in the answer (Arabic words are not counted) */
export const countWords = (answer: string): number => answer.split(/\s+/).filter(w => /[a-z]/i.test(w)).length;

/** sentences: pieces between . ! ? … or line breaks that have an English letter; at least 1 when there is text */
export function countSentences(answer: string): number {
  const n = answer.split(/[.!?…]+|\n+/).filter(p => /[a-z]/i.test(p)).length;
  return Math.max(n, answer.trim() ? 1 : 0);
}

const IRREGULAR: Record<string, string[]> = {
  be: ["am", "is", "are", "was", "were", "been", "being"], have: ["has", "had"], do: ["does", "did", "done"],
  go: ["goes", "went", "gone"], give: ["gave", "given"], get: ["got", "gotten"], take: ["took", "taken"],
  come: ["came"], find: ["found"], stand: ["stood"], make: ["made"], run: ["ran"], break: ["broke", "broken"],
  bring: ["brought"], think: ["thought"], fall: ["fell", "fallen"], grow: ["grew", "grown"], hold: ["held"],
  keep: ["kept"], leave: ["left"], show: ["shown"], speak: ["spoke", "spoken"], tell: ["told"], say: ["said"],
  see: ["saw", "seen"], buy: ["bought"], catch: ["caught"], pay: ["paid"], sell: ["sold"], send: ["sent"],
  spend: ["spent"], lose: ["lost"], win: ["won"], write: ["wrote", "written"], know: ["knew", "known"],
  feel: ["felt"], meet: ["met"], begin: ["began", "begun"], choose: ["chose", "chosen"], drive: ["drove", "driven"],
  eat: ["ate", "eaten"], fight: ["fought"], forget: ["forgot", "forgotten"], hear: ["heard"], lead: ["led"],
  mean: ["meant"], rise: ["rose", "risen"], wear: ["wore", "worn"], throw: ["threw", "thrown"], blow: ["blew", "blown"],
  sit: ["sat"], stick: ["stuck"], teach: ["taught"], understand: ["understood"], wake: ["woke", "woken"],
  bear: ["bore", "born"], build: ["built"], deal: ["dealt"], light: ["lit"], shake: ["shook", "shaken"],
};

/** the base forms a token could come from by a regular ending: gives→give, stopped→stop, tried→try, making→make */
function stems(t: string): string[] {
  const out: string[] = [];
  const undouble = (s: string) => (s.length > 2 && s[s.length - 1] === s[s.length - 2] ? [s, s.slice(0, -1)] : [s]);
  if (t.endsWith("'s")) out.push(t.slice(0, -2));
  if (t.endsWith("ies") || t.endsWith("ied")) out.push(t.slice(0, -3) + "y");
  if (t.endsWith("es")) out.push(t.slice(0, -2));
  if (t.endsWith("s")) out.push(t.slice(0, -1));
  if (t.endsWith("ed")) out.push(...undouble(t.slice(0, -2)), t.slice(0, -1));
  if (t.endsWith("ing")) out.push(...undouble(t.slice(0, -3)), t.slice(0, -3) + "e");
  return out;
}

/** is token `t` the word `base` or one of its inflections (short words like "a", "i" must match exactly) */
export function sameWord(base: string, t: string): boolean {
  if (t === base) return true;
  if (base.length < 3) return false;
  return (IRREGULAR[base]?.includes(t) ?? false) || stems(t).includes(base);
}

/** a lesson word → its alternatives as token lists: "catch up (with)" → [["catch","up"]]; "grow / growth" → two */
export const patterns = (entry: string): string[][] =>
  entry.replace(/\([^)]*\)/g, " ").split("/").map(tokens).filter(p => p.length > 0);

/** does the token list contain the phrase, its words in order with at most GAP words between them? */
function hasPhrase(text: string[], phrase: string[]): boolean {
  const [head, ...rest] = phrase;
  if (!head) return false;
  return text.some((t, i) => {
    if (!sameWord(head, t)) return false;
    let at = i;
    for (const p of rest) {
      const next = text.slice(at + 1, at + 2 + GAP).findIndex(x => sameWord(p, x));
      if (next < 0) return false;
      at += next + 1;
    }
    return true;
  });
}

/** has the answer used this lesson word (any alternative, case-insensitive, whole words, inflected)? */
export const usesWord = (answer: string, entry: string): boolean => {
  const text = tokens(answer);
  return patterns(entry).some(p => hasPhrase(text, p));
};

/** null = not enough English yet (the View shows nudge()) */
export function checkMission(item: MissionItem, answer: string): MissionCheck | null {
  const words = countWords(answer);
  if (words < MIN_WORDS) return null;
  const lesson = item.words ?? [];
  const used = lesson.filter(w => usesWord(answer, w));
  return {
    verdict: used.length >= 2 ? "right" : "done",
    words,
    sentences: countSentences(answer),
    used,
    suggest: lesson.filter(w => !used.includes(w)).slice(0, SUGGEST),
  };
}

/** the gentle Arabic nudge when there is not enough English yet */
export const nudge = (answer: string): string =>
  ARABIC.test(answer) ? "اكتبها بالإنجليزي، ولو جملة واحدة صغيرة" : `اكتب جملة كاملة الأول (${MIN_WORDS} كلمات على الأقل)`;

/** Egyptian Arabic counts: 12 كلمة / 5 كلمات, جملة واحدة / جملتين / 3 جمل */
export function wordsAr(n: number): string {
  if (n === 1) return "كلمة واحدة";
  if (n === 2) return "كلمتين";
  return n <= 10 ? `${n} كلمات` : `${n} كلمة`;
}
export function sentencesAr(n: number): string {
  if (n === 1) return "جملة واحدة";
  if (n === 2) return "جملتين";
  return n <= 10 ? `${n} جمل` : `${n} جملة`;
}

/** the mic's text goes after what is already written */
export const appendHeard = (text: string, heard: string): string => (text.trim() ? `${text.trimEnd()} ${heard}` : heard);
