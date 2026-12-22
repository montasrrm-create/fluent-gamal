// Pure: an OLD lesson object (data/*.js, lessons uploaded before the rebuild) → this step's data.
// Old shape: skill {name, title, html, terms?: [[en, ar], …]}. Malformed terms are dropped.
import type { SkillData } from "./kind";

type Term = [string, string];

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function pairs(v: unknown): Term[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((x: unknown): Term[] =>
    Array.isArray(x) && typeof x[0] === "string" && typeof x[1] === "string" ? [[x[0].trim(), x[1].trim()]] : []);
}

export function fromLegacy(L: Record<string, unknown>): SkillData | undefined {
  const s = L.skill;
  if (!isRecord(s) || typeof s.name !== "string" || typeof s.title !== "string" || typeof s.html !== "string") return undefined;
  const terms = pairs(s.terms);
  return {
    name: s.name.trim(),
    title: s.title.trim(),
    html: s.html.trim(),
    ...(terms.length ? { terms } : {}),
  };
}
