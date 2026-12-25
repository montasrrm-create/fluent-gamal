// The name an answer is saved under: made from what is asked, not from its place. Moving a question or rewriting an
// explanation keeps the learner's answer; changing the question itself makes it a new, unanswered one.
import { rightAnswer } from "./grade.ts";
import type { Question } from "./types.ts";

const asked = (q: Question): unknown => {
  switch (q.type) {
    case "choice": return q.options.map(o => o.text);
    case "fields": return q.fields.map(f => f.label);
    case "match": return q.pairs.map(p => [p.left, p.right]);
    case "order": return q.items;
    case "write": return q.criteria.map(c => c.name);
  }
};
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}
export const keyOf = (q: Question): string => hash(JSON.stringify([q.type, q.q, asked(q), q.type === "write" ? "" : rightAnswer(q)])).toString(36);
/** 0..n-1 mixed, always the same for the same name, and never left in order */
export function mixed(n: number, name: string): number[] {
  const all = Array.from({ length: n }, (_x, i) => i).sort((a, b) => hash(`${name}:${a}`) - hash(`${name}:${b}`));
  return n > 1 && all.every((x, i) => x === i) ? [...all.slice(1), 0] : all;
}
