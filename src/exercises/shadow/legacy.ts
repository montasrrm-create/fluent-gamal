// Old lesson (data/*.js) → this step's data. Old field: `shadow: string[]` (English sentences, no meaning).
// Pure; undefined when there is nothing to convert. Extra sentences beyond the schema's 10 are dropped.
import type { ShadowData } from "./kind";

export function fromLegacy(L: Record<string, unknown>): ShadowData | undefined {
  if (!Array.isArray(L.shadow)) return undefined;
  const seen = new Set<string>();
  const items: ShadowData["items"] = [];
  for (const s of L.shadow as unknown[]) {
    if (typeof s !== "string") continue;
    const en = s.trim();
    if (!en || seen.has(en.toLowerCase())) continue;
    seen.add(en.toLowerCase());
    items.push({ en });
  }
  return items.length ? { items: items.slice(0, 10) } : undefined;
}
