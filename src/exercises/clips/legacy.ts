// Old lesson `clips: [{title, yt, start, end, html, terms}]` → this step's data. Pure; undefined = nothing to convert.
import { Clips, type ClipsData } from "./kind";

export function fromLegacy(L: Record<string, unknown>): ClipsData | undefined {
  if (!Array.isArray(L["clips"])) return undefined;
  const items = L["clips"].filter(c => Clips.shape.items.element.safeParse(c).success);
  const r = Clips.safeParse({ items });
  return r.success ? r.data : undefined;
}
