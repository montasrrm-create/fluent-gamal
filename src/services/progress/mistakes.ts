// «غلطاتك» and «سبتها لبعدين»: the open entries of S.mist as typed questions.
import type { Mistake } from "@schema/mistake";
import type { MistEntry, State } from "./state";

export interface OpenMistake { key: string; mistake: Mistake; skipped: boolean; ok: number; at: number }

const str = (v: unknown): v is string => typeof v === "string" && v !== "";

/** an entry that can be asked again, or null (cleared, or saved by a version that kept too little) */
function toMistake(v: MistEntry): Mistake | null {
  if (v.gone) return null;
  const opts = v["opts"];
  if (v.t === "mcq") return Array.isArray(opts) && opts.length > 1 && str(v["a"]) ? (v as unknown as Mistake) : null;
  return (v.t === "order" || v.t === "say") && str(v["en"]) ? (v as unknown as Mistake) : null;
}

/** newest first */
export function openMistakes(s: State): OpenMistake[] {
  return Object.entries(s.mist).flatMap(([key, v]) => {
    const mistake = toMistake(v);
    return mistake ? [{ key, mistake, skipped: v.skip === 1, ok: v.ok ?? 0, at: v.at ?? 0 }] : [];
  }).sort((a, b) => b.at - a.at);
}
