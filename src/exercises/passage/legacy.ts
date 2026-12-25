// Pure: the `passage` field of an uploaded lesson → this step's data. The upload shape is the step's shape;
// a glossary row may also be a short pair ["en", "ar"]. Checking is the schema's job, nothing is dropped here.
import type { PassageData } from "./kind";

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const trimmed = (v: unknown): unknown => (typeof v === "string" ? v.trim() : v);

function entry(row: unknown): unknown {
  const o = Array.isArray(row) ? { en: row[0] as unknown, ar: row[1] as unknown } : row;
  if (!isRecord(o)) return o;
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.map(trimmed) : trimmed(v)]));
}

export function fromLegacy(L: Record<string, unknown>): PassageData | undefined {
  const p = L.passage;
  if (!isRecord(p) || typeof p.text !== "string") return undefined;
  const glossary = Array.isArray(p.glossary) ? p.glossary.map(entry) : [];
  const sentences = Array.isArray(p.sentences) ? { sentences: p.sentences.map(entry) } : {};
  return { title: trimmed(p.title), text: p.text.replace(/\r\n?/g, "\n").trim(), glossary, ...sentences } as PassageData;
}
