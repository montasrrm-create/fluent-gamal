// Old lesson (data/*.js) → this step's data. Old field: `translate: {ar, en}[]`.
// Pure; undefined when there is nothing to convert.
import { whyIn } from "../_core/legacyWhy";
import type { TranslateData } from "./kind";

type Item = TranslateData["items"][number];

function toItem(t: unknown): Item | undefined {
  if (typeof t !== "object" || t === null) return undefined;
  const { ar, en } = t as Record<string, unknown>;
  if (typeof ar !== "string" || typeof en !== "string") return undefined;
  const a = ar.trim(), e = en.trim();
  return a && e ? { ar: a, en: e, ...whyIn(t) } : undefined;
}

export function fromLegacy(L: Record<string, unknown>): TranslateData | undefined {
  if (!Array.isArray(L.translate)) return undefined;
  const items = L.translate.map(toItem).filter((t): t is Item => t !== undefined);
  return items.length ? { items } : undefined;
}
