// Validate a whole lesson: the lesson schema, then each step's data with its own type's schema.
// Every problem is one line "path: message", e.g. "steps[3] (gaps).items[1].text: must contain exactly one ___".
// Used by the server (upload / MCP), the content scripts and the tests: one validator for everything.
import type { z } from "zod";
import { Lesson } from "@schema/lesson";
import { KINDS } from "./kinds.gen";

export interface Validation { ok: boolean; errors: string[] }

export const lines = (prefix: string, e: z.ZodError) =>
  e.issues.map(i => `${prefix}${i.path.map(p => (typeof p === "number" ? `[${p}]` : `.${String(p)}`)).join("")}: ${i.message}`);

export function validateLesson(raw: unknown): Validation {
  const base = Lesson.safeParse(raw);
  if (!base.success) return { ok: false, errors: lines("", base.error).map(l => l.replace(/^\./, "")) };
  const errors: string[] = [];
  base.data.steps.forEach((step, i) => {
    const kind = (KINDS as Record<string, (typeof KINDS)[keyof typeof KINDS]>)[step.type];
    if (!kind) { errors.push(`steps[${i}].type: unknown type "${step.type}" (known: ${Object.keys(KINDS).join(", ")})`); return; }
    const r = kind.schema.safeParse(step.data);
    if (!r.success) errors.push(...lines(`steps[${i}] (${step.type}).data`, r.error));
  });
  return { ok: errors.length === 0, errors };
}
