// وصّل, the whole board: English words in one column, their meanings (shuffled differently) in the other.
// Tap an English word (it is spoken) and a meaning, in either order. Same pair → both lock green. Different pair →
// both flash red, the picks clear and the wrong count goes up. When the last pair locks, onResult is called once
// (check.ts: right / close / done, never wrong).
import { useEffect, useState } from "react";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { useCapabilities } from "../_core/capabilities";
import type { ExerciseViewProps } from "../_core/view";
import type { MatchItem } from "./kind";
import { boardResult, isPair } from "./check";
import { Mixed } from "@ui/Mixed/Mixed";
import { directionOf } from "@ui/text/direction";
import css from "./View.module.css";

const FLASH_MS = 450;
type Side = "en" | "ar";
type CellState = "idle" | "picked" | "right" | "wrong";

export default function MatchView({ item, onResult, revealed = false }: ExerciseViewProps<MatchItem>) {
  const { speak } = useCapabilities();
  const [pick, setPick] = useState<{ en: number | null; ar: number | null }>({ en: null, ar: null });
  const [matched, setMatched] = useState<number[]>([]);
  const [flash, setFlash] = useState<{ en: number; ar: number } | null>(null);
  const [missed, setMissed] = useState<string[]>([]);   // English words tapped with a wrong meaning, one per slip
  const wrong = missed.length;
  const done = matched.length === item.pairs.length;
  const together = item.pairs.map((_p, k) => k);   // the answer: every word beside its own meaning

  useEffect(() => {
    if (!flash) return undefined;
    const t = setTimeout(() => setFlash(null), FLASH_MS);
    return () => clearTimeout(t);
  }, [flash]);

  const tap = (side: Side, k: number) => {
    if (done || matched.includes(k)) return;
    if (side === "en") void speak(item.pairs[k]?.[0] ?? "", { rate: 0.85 });
    const next = { ...pick, [side]: k };
    if (next.en === null || next.ar === null) { setPick(next); setFlash(null); return; }
    setPick({ en: null, ar: null });
    if (isPair(next.en, next.ar)) {
      const m = [...matched, next.en];
      setMatched(m);
      if (m.length === item.pairs.length) onResult(boardResult(wrong, missed));
    } else {
      setMissed([...missed, item.pairs[next.en]?.[0] ?? ""]);
      setFlash({ en: next.en, ar: next.ar });
    }
  };

  const stateOf = (side: Side, k: number): CellState =>
    revealed || matched.includes(k) ? "right" : flash?.[side] === k ? "wrong" : pick[side] === k ? "picked" : "idle";

  return (
    <Card tone={done ? "right" : "plain"}>
      <p data-src={__FILE__} className={css.prompt}>{revealed ? "كل كلمة ومعناها قصادها" : "دوس على كلمة، وبعدين على معناها"}</p>
      <div className={css.board}>
        <Column item={item} side="en" order={revealed ? together : item.left} label="الكلمات" stateOf={stateOf} onTap={tap} />
        <Column item={item} side="ar" order={revealed ? together : item.right} label="المعاني" stateOf={stateOf} onTap={tap} />
      </div>
      {done && (
        <p className={css.feedback} role="status">
          <Icon name="circle-check" />
          <span>{wrong === 0 ? "ممتاز، كلها صح من أول مرة" : "خلصت التوصيل"}</span>
        </p>
      )}
    </Card>
  );
}

interface ColumnProps {
  item: MatchItem;
  side: Side;
  order: number[];
  label: string;
  stateOf: (side: Side, k: number) => CellState;
  onTap: (side: Side, k: number) => void;
}

/** one column of the board; the English side is LTR, a meaning follows the script it is mostly written in */
function Column({ item, side, order, label, stateOf, onTap }: ColumnProps) {
  return (
    <div data-src={__FILE__} className={css.col} role="group" aria-label={label}>
      {order.map(k => {
        const state = stateOf(side, k), text = item.pairs[k]?.[side === "en" ? 0 : 1] ?? "";
        return (
          <button
            key={k}
            type="button"
            className={`${css.cell} ${css[state] ?? ""}`}
            lang={side === "en" ? "en" : undefined}
            dir={side === "en" ? "ltr" : directionOf(text)}
            data-state={state}
            aria-pressed={state === "picked"}
            disabled={state === "right"}
            onClick={() => onTap(side, k)}
          >
            {side === "en" ? text : <Mixed text={text} />}
          </button>
        );
      })}
    </div>
  );
}
