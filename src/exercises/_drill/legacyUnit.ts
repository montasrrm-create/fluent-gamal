// A grammar unit in the authoring format (content/grammar, uploaded units) → GrammarUnit. Old item: [sentence, wrong[], ar, why?].
import { GrammarUnit } from "@schema/grammar";
import { readable } from "@schema/tolerant";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

function item(x: unknown): Record<string, unknown>[] {
  if (!Array.isArray(x)) return [];
  const [sentence, wrong, ar, why] = x as unknown[];
  return [{ sentence, wrong, ar: str(ar), ...(str(why) ? { why: str(why) } : {}) }];
}

export type UnitResult = { ok: true; unit: GrammarUnit } | { ok: false; errors: string[] };

export function unitFromLegacy(u: Record<string, unknown>): UnitResult {
  const r = readable(GrammarUnit, {
    id: u["id"], track: str(u["t"]), lvl: u["lvl"] ?? u["level"], title: str(u["ar"]), titleEn: str(u["en"]),
    ...(str(u["hook"]) ? { hook: str(u["hook"]) } : {}),
    rule: str(u["rule"]), examples: list(u["ex"]).filter(e => typeof e === "string"), items: list(u["items"]).flatMap(item),
  });
  return r.ok ? { ok: true, unit: r.data } : { ok: false, errors: r.error.issues.map(i => `${i.path.join(".")}: ${i.message}`) };
}
