// Which schema problems stop a screen from working, and which are only the author's business.
// Uploads are judged strictly (server/modules/authoring); a learner who opens a lesson never pays for a sentence that is
// too long, a list with one row too many, or a field this version of the app does not know yet.
import type { z } from "zod";

/** params of a check about style, not shape: plain text, emoji, which language */
export const STYLE = { style: true };

type Issue = z.core.$ZodIssue;
const isStyle = (i: Issue): boolean => i.code === "custom" && (i.params as { style?: unknown } | undefined)?.style === true;
export const harmless = (i: Issue): boolean => i.code === "too_big" || i.code === "unrecognized_keys" || isStyle(i);

/** @returns the data as it is when nothing in it stops the screen, else the problems that do */
export function readable<T>(schema: z.ZodType<T>, raw: unknown): { ok: true; data: T } | { ok: false; error: z.ZodError<T> } {
  const r = schema.safeParse(raw);
  if (r.success) return { ok: true, data: r.data };
  return r.error.issues.every(harmless) ? { ok: true, data: raw as T } : { ok: false, error: r.error };
}
