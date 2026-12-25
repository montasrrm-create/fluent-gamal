// The fixed rules that check a lab answer: same answer in, same result out, no network, no model.
import type { Answer, ChoiceQ, FieldsQ, MatchQ, OrderQ, Question, WriteQ } from "./types.ts";

/** one checked piece: an option, a field, a pair, a place in the order, or a criterion of the rubric */
export interface Part { at: number; ok: boolean; note?: string }
export interface Grade {
  ok: boolean;
  /** 0..1, how much of it is right */
  share: number;
  parts: Part[];
  /** tick-all questions: right options still missing */
  missing?: number;
  /** writing that is too short to check: words still needed */
  short?: number;
}

/** `$post_id`, "post_id", post_id() and Post_ID are the same answer */
export const plainTerm = (s: string): string => s.toLowerCase().replace(/[‘’“”"'`$]/g, "").replace(/\(\s*\)/g, "")
  .replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\s+/g, " ").replace(/^[\s.,;:!?]+|[\s.,;:!?]+$/g, "");
const same = (given: string, list: string[]): boolean => list.some(a => plainTerm(a) === plainTerm(given));

const summary = (parts: Part[], total: number): Grade => {
  const right = parts.filter(p => p.ok).length;
  return { ok: right === total, share: total ? right / total : 0, parts };
};
const part = (at: number, ok: boolean, note?: string): Part => (note ? { at, ok, note } : { at, ok });

export const isMulti = (q: ChoiceQ): boolean => q.options.filter(o => o.right).length > 1;
function gradeChoice(q: ChoiceQ, picks: number[]): Grade {
  const counted = isMulti(q) ? [...new Set(picks)].sort((a, b) => a - b) : picks.slice(-1);
  const parts = counted.flatMap(at => { const o = q.options[at]; return o ? [part(at, !!o.right, o.why)] : []; });
  const rights = q.options.filter(o => o.right).length, hit = parts.filter(p => p.ok).length, extra = parts.length - hit;
  return { ok: hit === rights && !extra, share: Math.max(0, hit - extra) / rights, parts, ...(hit < rights ? { missing: rights - hit } : {}) };
}
function gradeFields(q: FieldsQ, texts: string[]): Grade {
  return summary(q.fields.map((f, at) => {
    const given = texts[at] ?? "", ok = same(given, f.accept);
    return part(at, ok, ok ? f.why : f.wrong?.find(w => same(given, w.is))?.why);
  }), q.fields.length);
}
const gradeMatch = (q: MatchQ, placed: (number | null)[]): Grade =>
  summary(q.pairs.map((p, at) => { const ok = q.pairs[placed[at] ?? -1]?.right === p.right; return part(at, ok, ok ? p.why : undefined); }), q.pairs.length);
const gradeOrder = (q: OrderQ, placed: (number | null)[]): Grade =>
  summary(q.items.map((item, at) => part(at, q.items[placed[at] ?? -1] === item)), q.items.length);

export const countWords = (text: string): number => (text.match(/[A-Za-z0-9_$'’.()-]*[A-Za-z][A-Za-z0-9_$'’.()-]*/g) ?? []).length;
/** is the term in the text as whole words? A space also matches a hyphen, "expir*" matches any ending */
export function hasTerm(text: string, term: string): boolean {
  const body = plainTerm(term.replace(/\*$/, "")).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s-]+");
  return body !== "" && new RegExp(`(?<![a-z0-9_])${body}${term.endsWith("*") ? "" : "(?![a-z0-9_])"}`).test(plainTerm(text));
}
function gradeWrite(q: WriteQ, text: string): Grade {
  const words = countWords(text);
  if (words < q.words) return { ok: false, share: 0, parts: [], short: q.words - words };
  return summary(q.criteria.map((c, at) => {
    const ok = c.need.every(group => group.some(term => hasTerm(text, term)));
    return part(at, ok, ok ? undefined : c.tip);
  }), q.criteria.length);
}

const texts = (a: Answer): string[] => (Array.isArray(a) ? a.map(x => (typeof x === "string" ? x : "")) : []);
const places = (a: Answer): (number | null)[] => (Array.isArray(a) ? a.map(x => (typeof x === "number" ? x : null)) : []);

/** whatever was saved is accepted: an answer of another shape is an empty one */
export function grade(q: Question, answer: Answer): Grade {
  switch (q.type) {
    case "choice": return gradeChoice(q, places(answer).filter(x => x !== null));
    case "fields": return gradeFields(q, texts(answer));
    case "match": return gradeMatch(q, places(answer));
    case "order": return gradeOrder(q, places(answer));
    case "write": return gradeWrite(q, typeof answer === "string" ? answer : "");
  }
}
/** the full right answer, shown by «وريني الإجابة» */
export function rightAnswer(q: Question): Answer {
  switch (q.type) {
    case "choice": return q.options.flatMap((o, i) => (o.right ? [i] : []));
    case "fields": return q.fields.map(f => f.accept[0] ?? "");
    case "match": return q.pairs.map((_p, i) => i);
    case "order": return q.items.map((_x, i) => i);
    case "write": return q.model;
  }
}
/** is there something to check? */
export function isFilled(q: Question, answer: Answer): boolean {
  if (typeof answer === "string") return answer.trim() !== "";
  if (q.type === "choice") return answer.length > 0;
  const size = q.type === "fields" ? q.fields.length : q.type === "match" ? q.pairs.length : q.type === "order" ? q.items.length : 0;
  return size > 0 && Array.from({ length: size }, (_x, i) => answer[i]).every(x => x !== undefined && x !== null && x !== "");
}
