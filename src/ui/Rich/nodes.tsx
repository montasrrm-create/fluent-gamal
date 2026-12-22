// The parsed node tree → real elements (no dangerouslySetInnerHTML). Shared by Rich (HTML) and Mixed (plain text).
import { createElement, type ReactNode } from "react";
import { Icon } from "@ui/Icon/Icon";
import type { RichNode } from "./richParse";
import css from "./Rich.module.css";

const TONE = { "circle-x": css.bad, "circle-check": css.ok, "triangle-alert": css.warn, lightbulb: css.warn };

const textOf = (nodes: RichNode[]): string => nodes.map(n => (n.kind === "text" ? n.text : n.kind === "el" ? textOf(n.children) : "")).join("");

/** an isolated run in English says so, for screen readers and fonts */
const isEnglishRun = (n: Extract<RichNode, { kind: "el" }>) => {
  if (n.tag !== "bdi") return false;
  const text = textOf(n.children);
  return /[A-Za-z]/.test(text) && !/[\u0600-\u06FF]/.test(text);
};

export function renderNodes(nodes: RichNode[]): ReactNode[] {
  return nodes.map((n, k) => {
    if (n.kind === "text") return n.text;
    if (n.kind === "icon") return <span key={k} className={`${css.icon} ${TONE[n.name] ?? ""}`}><Icon name={n.name} /></span>;
    if (n.tag === "br") return createElement("br", { key: k });
    const english = (n.classes.includes("en") || n.classes.includes("ex"));
    return createElement(n.tag, {
      key: k,
      className: n.classes.map(c => css[c] ?? "").join(" ") || undefined,
      lang: english || isEnglishRun(n) ? "en" : undefined,
      dir: n.dir ?? (english ? "ltr" : undefined),
    }, ...renderNodes(n.children));
  });
}
