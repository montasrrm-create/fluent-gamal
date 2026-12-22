// Plain text that may be Arabic, English or both, always in the right order.
//   <Mixed text>      → inline, for titles, labels and buttons; `dir` = the direction of the box around it (Arabic)
//   <TextBlock text>  → its own block: direction from the content; Arabic paragraphs get one sentence per line
import { useMemo } from "react";
import { renderNodes } from "../Rich/nodes";
import { exampleLines } from "../Rich/lines";
import { parseRich } from "../Rich/richParse";
import { directionOf, escapeHtml } from "../text/direction";
import { isolate, type Dir } from "../text/isolate";
import { tidy } from "../text/tidy";

const nodesOf = (text: string, dir: Dir, prose: boolean) => {
  const html = escapeHtml(text);
  return renderNodes(exampleLines(parseRich(isolate(prose ? tidy(html) : html, dir))));
};

/** always one element: loose pieces inside a flex row would be spaced (and wrapped) as separate items */
export function Mixed({ text, dir = "rtl" }: { text: string; dir?: Dir }) {
  return <span>{useMemo(() => nodesOf(text, dir, false), [text, dir])}</span>;
}

interface BlockProps { text: string; className?: string | undefined; as?: "p" | "div" | "span" }

export function TextBlock({ text, className: cls, as: Tag = "p" }: BlockProps) {
  const dir = directionOf(text);
  const nodes = useMemo(() => nodesOf(text, dir, dir === "rtl"), [text]);
  return <Tag data-src={__FILE__} className={cls} lang={dir === "rtl" ? "ar" : "en"} dir={dir}>{nodes}</Tag>;
}
