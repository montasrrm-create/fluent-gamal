// Old lesson (data/*.js, server/modules/authoring) → this step's data. Pure.
// Old `order` items were {en, ar}; older built-ins used ["en", "ar"] or a bare string (no Arabic: dropped).
import { whyIn } from "../_core/legacyWhy";
import type { OrderData } from "./kind";

type Sentence = OrderData["items"][number];

function sentenceOf(o: unknown): Sentence | undefined {
  const [en, ar] = Array.isArray(o) ? [o[0], o[1]]
    : o && typeof o === "object" ? [(o as Record<string, unknown>).en, (o as Record<string, unknown>).ar] : [];
  if (typeof en !== "string" || typeof ar !== "string") return undefined;
  const s = { en: en.trim().replace(/\s+/g, " "), ar: ar.trim() };
  return s.en && s.ar ? { ...s, ...whyIn(o) } : undefined;
}

export function fromLegacy(L: Record<string, unknown>): OrderData | undefined {
  if (!Array.isArray(L.order)) return undefined;
  const items = L.order.map(sentenceOf).filter((s): s is Sentence => s !== undefined).slice(0, 6);
  return items.length ? { items } : undefined;
}
