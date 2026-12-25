// Inline tags as single characters, so a run can cross "<b>…</b>" and still be found by one regular expression.
import { ATOM, NUMBER_ATOM, ENTITY, ENTITY_BACK, TAG_BASE, isTagMark } from "./chars";

const INLINE = /^<(\/?)(b|strong|i|em|u|small|span|mark|sup|sub|a|abbr|q|s)\b[^>]*>$/i;
const MAX_TAGS = 6000;

export interface Tag { html: string; close: boolean; name: string; mate: number }

export class TagTable {
  private readonly tags: Tag[] = [];
  private readonly stack: number[] = [];

  /** an inline tag → its mark; a block tag stays as it is */
  mark(html: string): string {
    const m = INLINE.exec(html);
    if (!m || this.tags.length > MAX_TAGS) return html;
    const k = this.tags.length, tag: Tag = { html, close: m[1] === "/", name: (m[2] ?? "").toLowerCase(), mate: -1 };
    this.tags.push(tag);
    if (tag.close) this.pair(k, tag); else this.stack.push(k);
    return String.fromCharCode(TAG_BASE + k);
  }

  private pair(k: number, tag: Tag): void {
    for (let j = this.stack.length - 1; j >= 0; j--) {
      const at = this.stack[j] ?? -1, open = this.tags[at];
      if (!open || open.name !== tag.name) continue;
      tag.mate = at;
      open.mate = k;
      this.stack.length = j;
      return;
    }
  }

  of(mark: string): Tag { return this.tags[mark.charCodeAt(0) - TAG_BASE] as Tag; }
  /** the mark that opens again what `mark` closes */
  opener(mark: string): string {
    const t = this.of(mark);
    return t.mate >= 0 ? String.fromCharCode(TAG_BASE + t.mate) : `<${t.name}>`;
  }
}

/** end of the element that starts at `from` (nesting-aware), -1 when it never closes */
function elementEnd(html: string, name: string, from: number): number {
  const re = new RegExp(`<(/?)${name}\\b[^>]*>`, "gi");
  re.lastIndex = from;
  let depth = 0;
  for (let t = re.exec(html); t; t = re.exec(html)) {
    depth += t[1] ? -1 : 1;
    if (!depth) return re.lastIndex;
  }
  return -1;
}

/** cut out <bdi>/<code>/<kbd>/<svg> and already-isolated English boxes so they are never wrapped twice */
export function cutAtoms(html: string, atoms: string[]): string {
  const open = /<(bdi|code|kbd|svg)\b[^>]*>|<(span) class="en" dir="ltr">/gi;
  let out = "", i = 0;
  for (let m = open.exec(html); m; m = open.exec(html)) {
    const end = elementEnd(html, (m[1] ?? m[2] ?? "").toLowerCase(), m.index);
    if (end < 0) break;                                    // unclosed: leave the rest as it is
    const atom = html.slice(m.index, end), isNumber = /^<bdi/i.test(atom) && !/\p{L}/u.test(atom.replace(/<[^>]*>|&\w+;/g, ""));
    out += html.slice(i, m.index) + (isNumber ? NUMBER_ATOM : ATOM);
    atoms.push(atom);
    i = open.lastIndex = end;
  }
  return out + html.slice(i);
}

export const markEntities = (s: string): string =>
  s.replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&(?:amp|lt|gt|nbsp);/g, m => ENTITY[m] ?? m);

/** marks → the HTML they stand for */
export function restore(s: string, atoms: string[], tags: TagTable): string {
  let at = 0;
  return s.replace(/[\uE003\uE004\uE010-\uE015\uE100-\uF8FF]/g, c =>
    (c === ATOM || c === NUMBER_ATOM ? atoms[at++] ?? "" : isTagMark(c) ? tags.of(c).html : ENTITY_BACK[c] ?? c));
}
