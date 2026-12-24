// Old-format lesson → this step's data. Field: `shadow: {en, ar?, why}[]`; older lessons have plain English sentences.
// Pure; undefined when there is nothing to convert. Extra sentences beyond the schema's 10 are dropped.
import { whyIn } from "../_core/legacyWhy";
import type { ShadowData } from "./kind";

export function fromLegacy(L: Record<string, unknown>): ShadowData | undefined {
  if (!Array.isArray(L.shadow)) return undefined;
  const seen = new Set<string>();
  const items: ShadowData["items"] = [];
  for (const s of L.shadow as unknown[]) {
    const row = typeof s === "string" ? { en: s } : s as { en?: unknown; ar?: unknown } | null;
    if (typeof row?.en !== "string") continue;
    const en = row.en.trim(), ar = "ar" in row && typeof row.ar === "string" ? row.ar.trim() : "";
    if (!en || seen.has(en.toLowerCase())) continue;
    seen.add(en.toLowerCase());
    items.push({ en, ...(ar ? { ar } : {}), ...whyIn(row) });
  }
  return items.length ? { items: items.slice(0, 10) } : undefined;
}
