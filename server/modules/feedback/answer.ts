// The learner's answer: checked, cleaned and turned into a cache key.
import { sha256hex } from "../../core/crypto/encoding.ts";
import { badRequest, HttpError } from "../../core/http/errors.ts";
import { isObject, type JsonObject } from "../../core/http/request.ts";

export const CHECK_VERSION = "v5";
const LIMITS = { answer: 700, ar: 300, ref: 300, q: 400, hint: 300 };
export const ARABIC = /[؀-ۿ]/;

export interface Answer { mode: "translate" | "mission"; answer: string; lvl: string; style?: "slang"; ar?: string; ref?: string; q?: string; hint?: string }

// eslint-disable-next-line no-control-regex -- control characters are exactly what is removed here
export const clean = (s: unknown): string => String(s ?? "").replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").replace(/[ \t]+/g, " ").trim();

const CONTRACTIONS: Record<string, string> = { "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are", "he's": "he is", "she's": "she is",
  "it's": "it is", "that's": "that is", "don't": "do not", "doesn't": "does not", "didn't": "did not", "can't": "cannot", "won't": "will not", "isn't": "is not", "aren't": "are not" };
/** same words, ignoring case, punctuation and contractions */
export const loose = (s: unknown): string => clean(s).toLowerCase().replace(/[’‘`´]/g, "'")
  .replace(new RegExp(`\\b(${Object.keys(CONTRACTIONS).join("|")})\\b`, "g"), m => CONTRACTIONS[m] ?? m)
  .replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();

function translation(b: JsonObject, base: Answer): Answer {
  const ar = clean(b.ar), ref = clean(b.ref);
  if (!ARABIC.test(ar) || ar.length > LIMITS.ar) throw badRequest("bad_ar");
  if (ref.length > LIMITS.ref) throw badRequest("bad_ref");
  return { ...base, ar, ref };
}
function mission(b: JsonObject, base: Answer): Answer {
  const q = clean(b.q), hint = clean(b.hint);
  if (!q || q.length > LIMITS.q || hint.length > LIMITS.hint) throw badRequest("bad_q");
  return { ...base, q, hint };
}
function refuseUnusable(answer: string): void {
  if (!answer) throw badRequest("empty");
  if (answer.length > LIMITS.answer) throw new HttpError(413, "too_long");
  if (!/[A-Za-z]/.test(answer)) throw new HttpError(422, "not_english");
}
export function readAnswer(body: unknown): Answer {
  if (!body || typeof body !== "object") throw badRequest("bad_request");
  const b = isObject(body) ? body : {};
  if (b.mode !== "translate" && b.mode !== "mission") throw badRequest("bad_mode");
  const base: Answer = { mode: b.mode, answer: clean(b.answer), lvl: /^(A1|A2|B1|B2)\+?$/.test(String(b.lvl || "")) ? String(b.lvl) : "B1" };
  if (b.style === "slang") base.style = "slang";                 // street-slang lessons: judged as natural slang
  refuseUnusable(base.answer);
  return b.mode === "translate" ? translation(b, base) : mission(b, base);
}
export const isExact = (i: Answer): boolean => i.mode === "translate" && !!i.ref && loose(i.answer) === loose(i.ref);

/** "i'm happy" and "I am happy." share one entry: one correction for everyone who writes it */
export async function answerKey(i: Answer): Promise<string> {
  const hex = await sha256hex(JSON.stringify([CHECK_VERSION, i.mode, i.lvl, i.ar || "", i.ref || "", i.q || "", i.hint || "", loose(i.answer) || i.answer, ...(i.style ? [i.style] : [])]));
  return `${CHECK_VERSION}/${hex}`;
}
