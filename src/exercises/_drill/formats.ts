// The 7 ways one sentence can be asked, so the same rule repeats without feeling repeated.
// The question is built once (random parts included), so a redraw never changes it.
import type { IconName } from "@ui/Icon/Icon";
import { pickOne, shuffle, type Rnd } from "../_core/random";
import { NOTHING, optionLabel, withOption, type DrillSentence } from "./item";

export type Format = "mcq" | "tf" | "spot" | "type" | "order" | "listen" | "translate";

export const FORMATS: Record<Format, { weight: number; icon: IconName; name: string }> = {
  mcq: { weight: 3, icon: "target", name: "اختار الصح" },
  tf: { weight: 2, icon: "scale", name: "صح ولا غلط؟" },
  spot: { weight: 2, icon: "search", name: "طلّع الغلطة" },
  type: { weight: 2, icon: "keyboard", name: "اكتبها إنت" },
  order: { weight: 1, icon: "list-ordered", name: "رتّب الجملة" },
  listen: { weight: 2, icon: "ear", name: "اسمع واختار اللي اتقال" },
  translate: { weight: 2, icon: "languages", name: "ترجمها" },
};

export interface Option { text: string; right: boolean }
export type Question =
  | { format: "mcq"; options: Option[] }
  | { format: "listen"; options: Option[] }
  | { format: "translate"; options: Option[] }
  | { format: "tf"; shown: string; isRight: boolean }
  | { format: "spot"; tokens: { text: string; bad: boolean }[] }
  | { format: "type" }
  | { format: "order" };

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);

/** which formats this sentence can be asked in */
export function eligible(p: DrillSentence, canSpeak: boolean): Format[] {
  const n = words(p.full).length;
  const rule: Partial<Record<Format, boolean>> = {
    type: words(p.answer).length <= 4 && p.answer !== NOTHING,
    order: n >= 4 && n <= 13 && p.ar !== "",
    listen: canSpeak,
    translate: p.ar !== "",
  };
  return (Object.keys(FORMATS) as Format[]).filter(f => rule[f] !== false);
}

/** weighted pick, never the same format twice in a row */
export function pickFormat(p: DrillSentence, last: Format | null, canSpeak: boolean, rnd: Rnd = Math.random): Format {
  const ok = eligible(p, canSpeak).filter(f => f !== last);
  let r = rnd() * ok.reduce((s, f) => s + FORMATS[f].weight, 0);
  for (const f of ok) { r -= FORMATS[f].weight; if (r <= 0) return f; }
  return ok[0] ?? "mcq";
}

function choices(p: DrillSentence, whole: boolean, rnd: Rnd): Option[] {
  const wrong = shuffle(p.wrong, rnd).slice(0, whole ? 2 : 3);
  const text = (o: string) => (whole ? withOption(p, o) : optionLabel(o));
  return shuffle([{ text: text(p.answer), right: true }, ...wrong.map(o => ({ text: text(o), right: false }))], rnd);
}

export function buildQuestion(p: DrillSentence, format: Format, rnd: Rnd = Math.random): Question {
  const wrong = pickOne(p.wrong, rnd) ?? "";
  if (format === "mcq") return { format, options: choices(p, false, rnd) };
  if (format === "listen" || format === "translate") return { format, options: choices(p, true, rnd) };
  if (format === "tf") {
    const isRight = rnd() < 0.5;
    return { format, isRight, shown: isRight ? p.full : withOption(p, wrong) };
  }
  if (format === "spot") {
    const plain = (s: string) => words(s).map(text => ({ text, bad: false }));
    return { format, tokens: [...plain(p.pre), { text: wrong, bad: true }, ...plain(p.post)] };
  }
  return { format };
}
