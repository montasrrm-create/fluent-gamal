// Rich Arabic text (an explanation, a rule, a tip): whitelisted HTML (@schema/text rich()) laid out for reading:
// one sentence per line, formula lines in their own direction, every English run isolated, markers as icons.
import { useMemo } from "react";
import { isolate } from "../text/isolate";
import { formulaLines, tidy } from "../text/tidy";
import { renderNodes } from "./nodes";
import { exampleLines } from "./lines";
import { parseRich } from "./richParse";
import css from "./Rich.module.css";

export function Rich({ html }: { html: string }) {
  const nodes = useMemo(() => exampleLines(parseRich(isolate(formulaLines(tidy(html))))), [html]);
  return <div data-src={__FILE__} className={css.rich} lang="ar" dir="rtl">{renderNodes(nodes)}</div>;
}
