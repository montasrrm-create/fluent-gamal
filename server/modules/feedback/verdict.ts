// The AI's reply → the short verdict the lesson shows. Anything that is not a clear Arabic verdict is refused (next model tries).
import { isObject, type JsonObject } from "../../core/http/request.ts";
import { ARABIC, clean } from "./answer.ts";

export interface Verdict { status: "correct" | "close" | "wrong"; fixed: string; note: string; wrong: string; right: string }
const LIMITS = { fixed: 700, note: 260, part: 80 };

/** models answer {response: string | object}; take the first {...} */
function jsonIn(out: unknown): JsonObject | null {
  const r = isObject(out) && "response" in out ? out.response : out;
  if (typeof r !== "string") return isObject(r) ? r : null;
  const m = /\{[\s\S]*\}/.exec(r.replace(/```(?:json)?/g, ""));
  if (!m) return null;
  try { const o: unknown = JSON.parse(m[0]); return isObject(o) ? o : null; } catch { return null; }
}
function mistake(r: JsonObject): { wrong: string; right: string } {
  const wrong = clean(r.wrong).slice(0, LIMITS.part), right = clean(r.right).slice(0, LIMITS.part);
  const useful = wrong && right && wrong.toLowerCase() !== right.toLowerCase() && !ARABIC.test(wrong + right);
  return useful ? { wrong, right } : { wrong: "", right: "" };
}
export function parseVerdict(out: unknown): Verdict | null {
  const r = jsonIn(out);
  if (!r) return null;
  const status = String(r.status).toLowerCase(), note = clean(r.note).slice(0, LIMITS.note);
  if ((status !== "correct" && status !== "close" && status !== "wrong") || !ARABIC.test(note)) return null;
  const fixed = clean(r.fixed).slice(0, LIMITS.fixed), right = status === "correct";
  return { status, fixed: right || ARABIC.test(fixed) ? "" : fixed, note: note.replace(/\p{Extended_Pictographic}/gu, "").trim(),
    ...(right ? { wrong: "", right: "" } : mistake(r)) };
}
