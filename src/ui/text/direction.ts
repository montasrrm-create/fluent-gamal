// Which way a block of plain text reads: its first strong letter decides, and a block that is mostly Arabic is Arabic
// even when it starts with an English word ("night / light: كلهم بيتنطقوا «ايت»").
import type { Dir } from "./isolate";

export function directionOf(text: string): Dir {
  const first = /[A-Za-z\u0600-\u06FF]/.exec(text)?.[0];
  if (!first) return "rtl";
  if (!/[A-Za-z]/.test(first)) return "rtl";
  const ar = (text.match(/[\u0621-\u064A]/g) ?? []).length, en = (text.match(/[A-Za-z]/g) ?? []).length;
  return ar >= 4 && ar / (ar + en) >= 0.3 ? "rtl" : "ltr";
}

export const escapeHtml = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
