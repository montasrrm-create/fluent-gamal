// «ليه؟» of an old-format question. Shared by the converters (gaps, order, translate).
import { escapeText } from "./normalize";

/** the author's explanation: 3rd element of a row, or the `why` field of an object */
export function whyIn(row: unknown): { why?: string } {
  const w = Array.isArray(row) ? (row as unknown[])[2] : row && typeof row === "object" ? (row as Record<string, unknown>)["why"] : undefined;
  return typeof w === "string" && w.trim() ? { why: w.trim() } : {};
}

const rows = (v: unknown) => (Array.isArray(v) ? v : []).filter((w): w is [string, string] => Array.isArray(w) && typeof w[0] === "string" && typeof w[1] === "string");

/** the lesson word an inflected form belongs to: the story links it as [gave up|give up] */
function baseOf(form: string, story: unknown): string {
  const text = story && typeof story === "object" ? (story as Record<string, unknown>)["text"] : undefined;
  for (const m of (typeof text === "string" ? text : "").matchAll(/\[([^\]|]+)\|([^\]]+)\]/g)) {
    if (m[1]?.toLowerCase() === form) return (m[2] ?? form).toLowerCase();
  }
  return form;
}

/** no explanation: the meaning of the answer from the lesson's own words, when it is one of them */
export function meaningWhy(answer: string, L: Record<string, unknown>): { why?: string } {
  const form = answer.toLowerCase(), base = baseOf(form, L["story"]);
  const w = [...rows(L["words"]), ...rows(L["gloss"])].find(x => x[0].toLowerCase() === base);
  if (!w) return {};
  const from = base === form ? "" : ` من <b>${escapeText(w[0])}</b>`;
  return { why: `<b>${escapeText(answer)}</b>${from} = ${escapeText(w[1])}، وده المعنى اللي الجملة محتاجاه.` };
}
