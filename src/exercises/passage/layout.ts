// Pure: an analysed paragraph → what is drawn, in order: plain text, words, and the space inside a unit
// (so a highlighted unit whose words are neighbours looks like one piece; a whole sentence keeps its commas inside).
import type { Para } from "./shared/types";

export type Piece =
  | { type: "text"; text: string }
  | { type: "joint"; text: string; unit: number }
  | { type: "word"; text: string; unit: number; token: number };

function between(para: Para, from: number, to: number, unit: number): Piece[] {
  if (to <= from) return [];
  const text = para.text.slice(from, to);
  return [unit >= 0 && (para.units[unit]?.sentence !== undefined || /^[\s-]+$/.test(text)) ? { type: "joint", text, unit } : { type: "text", text }];
}

export function pieces(para: Para): Piece[] {
  const out: Piece[] = [];
  let at = 0, previous = -1;
  para.tokens.forEach((t, token) => {
    const unit = para.unitOf[token] ?? -1;
    if (unit < 0) return;
    out.push(...between(para, at, t.start, unit === previous ? unit : -1));
    out.push({ type: "word", text: t.text, unit, token });
    at = t.end;
    previous = unit;
  });
  return [...out, ...between(para, at, para.text.length, -1)];
}
