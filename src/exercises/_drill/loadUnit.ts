// A grammar unit by id, ready to play: fetched, converted when it is in the old format, validated.
import { GrammarUnit } from "@schema/grammar";
import { readable } from "@schema/tolerant";
import type { Content, ContentError } from "@services/content/content";
import { unitFromLegacy } from "./legacyUnit";

export type UnitLoaded = { ok: true; unit: GrammarUnit } | { ok: false; error: ContentError };

export async function loadUnit(content: Content, id: string): Promise<UnitLoaded> {
  const r = await content.grammar(id);
  if (!r.ok) return r;
  if (r.body.format === "legacy") {
    const u = unitFromLegacy(r.body.data);
    return u.ok ? u : { ok: false, error: "bad_data" };
  }
  const u = readable(GrammarUnit, r.body.data);
  return u.ok ? { ok: true, unit: u.data } : { ok: false, error: "bad_data" };
}
