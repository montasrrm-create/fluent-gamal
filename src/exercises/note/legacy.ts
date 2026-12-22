// Pure: an OLD lesson object (data/*.js, lessons uploaded before the rebuild) → this step's data.
// Old shape: note {title, html, ex?: [English sentence, …]}. Empty or malformed examples are dropped.
import type { NoteData } from "./kind";

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export function fromLegacy(L: Record<string, unknown>): NoteData | undefined {
  const n = L.note;
  if (!isRecord(n) || typeof n.title !== "string" || typeof n.html !== "string") return undefined;
  const examples = Array.isArray(n.ex)
    ? n.ex.flatMap((e: unknown) => (typeof e === "string" && e.trim() ? [e.trim()] : []))
    : [];
  return {
    title: n.title.trim(),
    html: n.html.trim(),
    ...(examples.length ? { examples } : {}),
  };
}
