// Old lesson (data/*.js) → this step's data. Pure; undefined when there is nothing to convert.
// Old field: `gaps: [sentence with "___", answer][]`. The choices are not stored: kind.ts builds them from all the
// answers of the step, exactly like js/lesson.js did, so nothing has to be invented here.
// Kept: 3–10 sentences with exactly one "___" and an answer without "_"; fewer than 3, or fewer than
// 2 different answers (no real choice) → undefined.
// A sentence uploaded without «ليه؟» gets the meaning of its answer from the lesson's own words.
import { meaningWhy, whyIn } from "../_core/legacyWhy";
import type { GapsData } from "./kind";

type Gap = GapsData["items"][number];

function toGap(g: unknown, L: Record<string, unknown>): Gap | undefined {
  const [text, answer] = Array.isArray(g) ? [g[0], g[1]]
    : g && typeof g === "object" ? [(g as Record<string, unknown>).text, (g as Record<string, unknown>).answer] : [];
  if (typeof text !== "string" || typeof answer !== "string") return undefined;
  const t = text.trim().replace(/\s+/g, " "), a = answer.trim().replace(/\s+/g, " ");
  if (!t || !a || a.includes("_") || t.split("___").length !== 2) return undefined;
  return { text: t, answer: a, ...(whyIn(g).why ? whyIn(g) : meaningWhy(a, L)) };
}

export function fromLegacy(L: Record<string, unknown>): GapsData | undefined {
  if (!Array.isArray(L.gaps)) return undefined;
  const items = L.gaps.map(g => toGap(g, L)).filter((g): g is Gap => g !== undefined).slice(0, 10);
  if (items.length < 3 || new Set(items.map(g => g.answer)).size < 2) return undefined;
  return { items };
}
