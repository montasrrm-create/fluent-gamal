// Pure: [shown|glossary word] links inside the passage, for what automatic matching cannot see
// ([picked|pick up] it [up|pick up]). Only brackets WITH a bar are links: code like items[0] stays text.

export interface Link { start: number; end: number; key: string }

const LINK = /\[([^\]|[]*)\|([^\]|[]*)\]/g;

export function parseMarkup(raw: string): { text: string; links: Link[]; stray: boolean } {
  const links: Link[] = [];
  let text = "", at = 0;
  for (const m of raw.matchAll(LINK)) {
    text += raw.slice(at, m.index);
    const shown = m[1] ?? "";
    links.push({ start: text.length, end: text.length + shown.length, key: (m[2] ?? "").trim() });
    text += shown;
    at = m.index + m[0].length;
  }
  text += raw.slice(at);
  return { text, links, stray: /\[[^\]]*\||\|[^[]*\]/.test(raw.replace(LINK, "")) };
}
