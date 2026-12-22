// The parsed node tree → real elements (no dangerouslySetInnerHTML). Shared by Rich (HTML) and Mixed (plain text).
import { createElement, type ReactNode } from "react";
import { Icon } from "@ui/Icon/Icon";
import type { RichNode } from "./richParse";
import css from "./Rich.module.css";

const TONE = { "circle-x": css.bad, "circle-check": css.ok, "triangle-alert": css.warn, lightbulb: css.warn };

const textOf = (nodes: RichNode[]): string => nodes.map(n => (n.kind === "text" ? n.text : n.kind === "el" ? textOf(n.children) : "")).join("");

/** a short English phrase or a sum stays on one line: cut in two, its halves would sit at opposite ends of an Arabic line */
const WHOLE_MAX = 22;

/** an isolated run in English says so, for screen readers and fonts */
const isEnglishRun = (n: Extract<RichNode, { kind: "el" }>) => isLtrRun(n) && /[A-Za-z]/.test(textOf(n.children));

/** an isolated run with no Arabic: English, or a sum ("60 ÷ 400 = 15%") */
function isLtrRun(n: Extract<RichNode, { kind: "el" }>): boolean {
  return n.tag === "bdi" && !/[\u0600-\u06FF]/.test(textOf(n.children));
}

/** class, language and direction of one element */
function attributes(n: Extract<RichNode, { kind: "el" }>) {
  const english = n.classes.includes("en") || n.classes.includes("ex"), run = isEnglishRun(n);
  const whole = isLtrRun(n) && textOf(n.children).length <= WHOLE_MAX ? css.whole : "";
  return {
    className: [...n.classes.map(c => css[c]), whole].filter(Boolean).join(" ") || undefined,
    lang: english || run ? "en" : undefined,
    dir: n.dir ?? (english ? "ltr" : undefined),
  };
}

export function renderNodes(nodes: RichNode[]): ReactNode[] {
  return nodes.map((n, k) => {
    if (n.kind === "text") return n.text;
    if (n.kind === "icon") return <span key={k} className={`${css.icon} ${TONE[n.name] ?? ""}`}><Icon name={n.name} /></span>;
    if (n.tag === "br") return createElement("br", { key: k });
    return createElement(n.tag, { key: k, ...attributes(n) }, ...renderNodes(n.children));
  });
}
