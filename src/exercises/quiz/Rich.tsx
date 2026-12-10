// Renders whitelisted rich HTML as real elements (no dangerouslySetInnerHTML): parseRich() → Preact nodes.
// class="en" / "formula" pieces are English: lang="en" dir="ltr", which also isolates them inside Arabic text.
// Candidate for src/ui/Rich (the old app's rich() had the same job).
import { h, type ComponentChildren } from "preact";
import { Icon } from "@ui/Icon/Icon";
import { parseRich, type RichNode } from "./richParse";
import css from "./Rich.module.css";

const TONE = { "circle-x": css.bad, "circle-check": css.ok, "triangle-alert": css.warn, lightbulb: css.warn };

function render(nodes: RichNode[]): ComponentChildren[] {
  return nodes.map((n, k) => {
    if (n.kind === "text") return n.text;
    if (n.kind === "icon") return <span key={k} class={`${css.icon} ${TONE[n.name] ?? ""}`}><Icon name={n.name} /></span>;
    const english = n.classes.length > 0;
    const props = {
      key: k,
      class: n.classes.map(c => css[c] ?? "").join(" ") || undefined,
      lang: english ? "en" : undefined,
      dir: english ? "ltr" : undefined,
    };
    return n.tag === "br" ? h("br", { key: k }) : h(n.tag, props, ...render(n.children));
  });
}

/** rich Arabic text (an explanation, a tip); `html` must already have passed the rich() schema */
export function Rich({ html }: { html: string }) {
  return <div data-src={__FILE__} class={css.rich} lang="ar" dir="rtl">{render(parseRich(html))}</div>;
}
