// Pure: in an Arabic explanation, a line that is a whole English example becomes a left-to-right line of its own, so its
// words, its full stop and its wrapping are English. Lines are what <br> and the text engine's line marks separate.
import type { RichNode } from "./richParse";

type El = Extract<RichNode, { kind: "el" }>;
const textOf = (n: RichNode): string => (n.kind === "text" ? n.text : n.kind === "el" ? n.children.map(textOf).join("") : "");
const isBreak = (n: RichNode): boolean => n.kind === "el" && (n.tag === "br" || n.classes.includes("ln"));
const AR = /[\u0600-\u06FF]/;
const MIN_WORDS = 3;

/** "$100,000 = a hundred thousand dollars": it starts with a sum, but the words are English ("1. Present perfect" is a heading) */
const startsWithSum = (text: string): boolean => /^[$€£]?\d/.test(text) && !/^\d+[.)-]/.test(text) && (text.match(/[A-Za-z]{2,}/g) ?? []).length >= MIN_WORDS;

const isExample = (line: RichNode[]): boolean => {
  const text = line.map(textOf).join("").trim();
  const words = text.split(/\s+/).length;
  return (startsWithSum(text) || /^["“]?[A-Z]/.test(text) ? words >= MIN_WORDS : /^["“]?[a-z]/.test(text) && words >= 5 && !/[=+→]/.test(text)) && !AR.test(text) && line.every(n => n.kind !== "el" || !BLOCK.has(n.tag));
};
const BLOCK = new Set(["p", "div", "ul", "ol", "li"]);
const example = (children: RichNode[]): El => ({ kind: "el", tag: "span", classes: ["ex"], dir: "ltr", children });

function splitLines(nodes: RichNode[]): RichNode[] {
  const out: RichNode[] = [];
  let line: RichNode[] = [];
  const end = () => { if (line.length) out.push(...(isExample(line) ? [example(line)] : line)); line = []; };
  for (const n of nodes) {
    if (isBreak(n)) { end(); out.push(n); } else line.push(n);
  }
  end();
  // a block line needs no <br> beside it
  const isEx = (n: RichNode | undefined) => n?.kind === "el" && n.classes.includes("ex");
  return out.filter((n, i) => !(n.kind === "el" && n.tag === "br" && (isEx(out[i - 1]) || isEx(out[i + 1]))));
}

/** nothing changes in a text that holds no Arabic */
export function exampleLines(nodes: RichNode[]): RichNode[] {
  if (!nodes.some(n => AR.test(textOf(n)))) return nodes;
  const walk = (list: RichNode[]): RichNode[] => splitLines(list.map(n =>
    (n.kind === "el" && BLOCK.has(n.tag) && !n.classes.includes("formula") ? { ...n, children: walk(n.children) } : n)));
  return walk(nodes);
}
