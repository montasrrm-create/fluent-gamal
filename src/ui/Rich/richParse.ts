// Pure: whitelisted rich HTML (see @schema/text rich()) → a small node tree, so it renders WITHOUT innerHTML.
// A regex tokenizer, no DOMParser: allowed tags become elements, unknown tags are dropped (their text stays, as text),
// attributes other than class="en"/"formula" are ignored, the markers ❌ ✅ ✔ ⚠ 💡 become icons, entities are decoded.
// Candidate for src/ui (every type with an explanation needs it).

export type RichTag = "b" | "i" | "em" | "strong" | "br" | "span" | "div" | "p" | "ul" | "ol" | "li" | "small" | "code" | "s";
export type RichClass = "en" | "formula";
export type RichIcon = "circle-x" | "circle-check" | "triangle-alert" | "lightbulb";

export type RichNode =
  | { kind: "text"; text: string }
  | { kind: "icon"; name: RichIcon }
  | { kind: "el"; tag: RichTag; classes: RichClass[]; children: RichNode[] };

type El = Extract<RichNode, { kind: "el" }>;

const TAGS = new Set<string>(["b", "i", "em", "strong", "br", "span", "div", "p", "ul", "ol", "li", "small", "code", "s"]);
const isTag = (t: string): t is RichTag => TAGS.has(t);

const MARKERS = /(❌️?|✅️?|✔️?|⚠️?|💡)/u;
const ICON_OF: Record<string, RichIcon> = { "❌": "circle-x", "✅": "circle-check", "✔": "circle-check", "⚠": "triangle-alert", "💡": "lightbulb" };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " " };

/** decode the named entities above and numeric ones (&#39; &#x27;) */
export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] !== "#") return ENTITIES[e.toLowerCase()] ?? m;
    const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : m;
  });
}

/** class="en formula" → ["en", "formula"]; anything else is ignored */
function classesOf(attrs: string): RichClass[] {
  const m = /class\s*=\s*(["'])([^"']*)\1/i.exec(attrs);
  if (!m) return [];
  return (m[2] ?? "").split(/\s+/).filter((c): c is RichClass => c === "en" || c === "formula");
}

/** text (already outside tags) → text and icon nodes; Arabic-Indic digits become Latin (one numeral system) */
function textNodes(raw: string): RichNode[] {
  const text = decodeEntities(raw).replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660));
  return text.split(MARKERS).filter(Boolean).map((part): RichNode => {
    const icon = ICON_OF[part.replace(/️/g, "")];
    return icon ? { kind: "icon", name: icon } : { kind: "text", text: part };
  });
}

/** close the innermost open element named `tag` (and everything opened inside it); stray closers are ignored */
function closeTag(stack: El[], tag: string): void {
  for (let k = stack.length - 1; k > 0; k--) if (stack[k]?.tag === tag) { stack.length = k; return; }
}

/** append, joining a text node to a text node just before it */
function append(into: RichNode[], nodes: RichNode[]): void {
  for (const n of nodes) {
    const prev = into[into.length - 1];
    if (n.kind === "text" && prev?.kind === "text") prev.text += n.text; else into.push(n);
  }
}

export function parseRich(html: string): RichNode[] {
  const root: El = { kind: "el", tag: "div", classes: [], children: [] };
  const stack: El[] = [root];
  const top = (): El => stack[stack.length - 1] ?? root;
  let last = 0;
  for (const m of html.matchAll(/<\s*(\/?)\s*([a-zA-Z0-9]+)([^<>]*)>/g)) {
    append(top().children, textNodes(html.slice(last, m.index)));
    last = m.index + m[0].length;
    const closing = m[1] === "/", tag = (m[2] ?? "").toLowerCase(), attrs = m[3] ?? "";
    if (!isTag(tag)) continue;
    if (closing) { closeTag(stack, tag); continue; }
    const el: El = { kind: "el", tag, classes: classesOf(attrs), children: [] };
    top().children.push(el);
    if (tag !== "br" && !/\/\s*$/.test(attrs)) stack.push(el);
  }
  append(top().children, textNodes(html.slice(last)));
  return root.children;
}
