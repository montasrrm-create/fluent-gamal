// Reading SQL text safely: rewrites must never touch what is inside a string, a quoted name or a comment.
export interface Piece { kind: "code" | "quoted" | "comment"; text: string }

/** index just after the closing quote; a doubled quote stays inside, an unclosed one runs to the end */
function endOfQuote(sql: string, from: number, quote: string): number {
  for (let i = from + 1; i < sql.length; i++) {
    if (sql[i] !== quote) continue;
    if (sql[i + 1] !== quote) return i + 1;
    i++;
  }
  return sql.length;
}
function special(sql: string, i: number): { kind: Piece["kind"]; end: number } | null {
  const ch = sql[i] as string;
  if (ch === "'" || ch === '"') return { kind: "quoted", end: endOfQuote(sql, i, ch) };
  const two = sql.slice(i, i + 2);
  if (two === "--") { const nl = sql.indexOf("\n", i); return { kind: "comment", end: nl < 0 ? sql.length : nl }; }
  if (two === "/*") { const close = sql.indexOf("*/", i + 2); return { kind: "comment", end: close < 0 ? sql.length : close + 2 }; }
  return null;
}
export function pieces(sql: string): Piece[] {
  const out: Piece[] = [];
  let start = 0, i = 0;
  const push = (kind: Piece["kind"], end: number) => { if (end > start) out.push({ kind, text: sql.slice(start, end) }); start = end; };
  while (i < sql.length) {
    const found = special(sql, i);
    if (!found) { i++; continue; }
    push("code", i);
    push(found.kind, found.end);
    i = found.end;
  }
  push("code", sql.length);
  return out;
}
export const mapCode = (sql: string, rewrite: (code: string) => string): string =>
  pieces(sql).map(p => p.kind === "code" ? rewrite(p.text) : p.text).join("");

const isEmpty = (statement: string) => pieces(statement).every(p => p.kind === "comment" || (p.kind === "code" && !p.text.trim()));

/** a schema file → its statements */
export function splitStatements(sql: string): string[] {
  const out: string[] = [];
  let current = "";
  for (const p of pieces(sql)) {
    const parts = p.kind === "code" ? p.text.split(";") : [p.text];
    parts.forEach((part, i) => {
      if (i > 0) { out.push(current); current = ""; }
      current += part;
    });
  }
  out.push(current);
  return out.map(s => s.trim()).filter(s => !isEmpty(s));
}
