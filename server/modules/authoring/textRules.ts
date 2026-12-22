// What a piece of text may contain. Pure.
export const ARABIC = /[\u0600-\u06FF]/;
// eslint-disable-next-line no-misleading-character-class -- joiners and keycaps are single characters here
export const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u200D\u20E3]/u;
/** the app turns these 4 markers into icons; the only symbols allowed, and only in rich-HTML fields */
export const RICH_MARKERS = /❌\uFE0F?|✅\uFE0F?|✔\uFE0F?|⚠\uFE0F?|💡/gu;
const TAGS = ["b", "i", "em", "strong", "br", "span", "div", "p", "ul", "ol", "li", "small", "code", "s"];
const CLASSES = ["en", "formula"];

export const plainProblems = (text: string, max: number): string[] => [
  ...(text.length > max ? [`too long (${text.length} > ${max} characters)`] : []),
  ...(/[<>]/.test(text) ? ["plain text only, no HTML tags or < > characters"] : []),
  ...(EMOJI.test(text) ? ["no emoji allowed (the UI uses icons, never emoji)"] : []),
  ...(text !== text.trim() ? ["remove leading/trailing spaces"] : []),
];

function attributeProblem(tag: string, closing: boolean, attrs: string): string | null {
  if (!attrs) return null;
  const classes = /^class\s*=\s*(["'])([a-z ]+)\1$/.exec(attrs)?.[2];
  if (!closing && classes?.split(" ").filter(Boolean).every(c => CLASSES.includes(c))) return null;
  return `attributes not allowed on <${tag}> except class="en" or class="formula" (got: ${attrs.slice(0, 60)})`;
}
export function richProblems(html: string): string[] {
  const out: string[] = [];
  for (const [, slash, name = "", rest = ""] of html.matchAll(/<\s*(\/?)\s*([a-zA-Z0-9]+)([^>]*)>/g)) {
    const tag = name.toLowerCase();
    const problem = TAGS.includes(tag) ? attributeProblem(tag, !!slash, rest.trim().replace(/\/$/, "").trim())
      : `tag <${tag}> not allowed (allowed: ${TAGS.join(", ")})`;
    if (problem) out.push(problem);
  }
  if (/<[^>]*$|^[^<]*>/.test(html.replace(/<[^<>]*>/g, ""))) out.push("unbalanced < or > (write &lt; / &gt; for literal signs)");
  return out;
}
/** paragraphs with 3+ sentences running on over 260 characters */
export function wallOfText(html: string): { sentences: number; near: string }[] {
  return html.split(/<\/?(?:p|br|div|ul|ol|li)\b[^>]*>/i).flatMap(block => {
    const line = block.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
    const sentences = (line.match(/[^\s.][.؟!](?=\s|$)/g) ?? []).length;
    return line.length > 260 && sentences >= 3 ? [{ sentences, near: line.slice(0, 40) }] : [];
  });
}
