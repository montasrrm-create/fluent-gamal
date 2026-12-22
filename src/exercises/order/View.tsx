// رتّب الجملة, one item: the Arabic meaning, an answer line and the shuffled English word tiles.
// Tap a bank tile → it goes to the first free slot of the answer line; tap an answer tile → it goes back (its slot
// stays free, so the other words keep their places). When every tile is placed the answer is checked:
// right → speak the sentence; wrong → mark the misplaced tiles, the learner moves them and it is checked again.
import { useState } from "react";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { useCapabilities } from "../_core/capabilities";
import type { ExerciseViewProps } from "../_core/view";
import type { OrderItem } from "./kind";
import { checkOrder, rightLine } from "./check";
import { isFull, placeTile, removeTile, type Slots } from "./slots";
import { Tile, type TileState } from "@ui/Tile/Tile";
import { Mixed } from "@ui/Mixed/Mixed";
import css from "./View.module.css";

export default function OrderView({ item, onResult, revealed = false }: ExerciseViewProps<OrderItem>) {
  const { speak } = useCapabilities();
  const [placed, setPlaced] = useState<Slots>([]);    // tile indices (or holes), in answer order
  const [marked, setMarked] = useState<number[]>([]); // tiles that sat in a wrong place at the last check
  const [tries, setTries] = useState(0);
  const [solved, setSolved] = useState(false), open = solved || revealed;
  const shown = revealed ? rightLine(item) : placed;

  const check = (line: number[]) => {
    const r = checkOrder(item, line.map(t => item.tiles[t] ?? ""));
    const n = tries + 1;
    setTries(n);
    if (r.verdict === "right") { setSolved(true); void speak(item.en); }
    setMarked(r.wrongAt.map(k => line[k] ?? -1));
    onResult({ verdict: r.verdict, tries: n });
  };
  const place = (t: number) => {
    const next = placeTile(placed, t);
    setPlaced(next);
    if (isFull(next, item.tiles.length)) check(next);
  };
  const unplace = (t: number) => {
    setPlaced(removeTile(placed, t));
    setMarked(marked.filter(x => x !== t));
  };
  const reset = () => { setPlaced([]); setMarked([]); };
  const lineState = (t: number): TileState => (open ? "right" : marked.includes(t) ? "wrong" : "idle");

  return (
    <Card tone={solved ? "right" : "plain"}>
      <div data-src={__FILE__} className={css.head}>
        <p className={css.meaning}><Mixed text={item.ar} /></p>
        {!open && (
          <button type="button" className={css.reset} onClick={reset} disabled={!placed.length} aria-label="من الأول" title="من الأول">
            <Icon name="rotate-ccw" />
          </button>
        )}
      </div>
      <div className={css.line} lang="en" dir="ltr" aria-label="الإجابة">
        {shown.map((t, k) => (t === null
          ? <span key={`hole-${k}`} className={css.hole} aria-hidden="true" />
          : <Tile key={t} state={lineState(t)} disabled={open} onTap={() => unplace(t)}>{item.tiles[t]}</Tile>))}
      </div>
      {!open && (
        <div className={css.bank} lang="en" dir="ltr" aria-label="الكلمات">
          {item.tiles.map((w, t) => <Tile key={t} state={placed.includes(t) ? "used" : "idle"} onTap={() => place(t)}>{w}</Tile>)}
        </div>
      )}
      <Feedback solved={solved} wrong={marked.length > 0 && !open} near={marked.length <= Math.max(2, item.tiles.length / 2)} />
    </Card>
  );
}

function Feedback({ solved, wrong, near }: { solved: boolean; wrong: boolean; near: boolean }) {
  if (!solved && !wrong) return null;
  return (
    <p data-src={__FILE__} className={`${css.feedback} ${solved ? css.ok : css.bad}`} role="status">
      <Icon name={solved ? "circle-check" : "circle-x"} />
      <span>{solved ? "ممتاز" : `${near ? "قريب" : "لسه مش مترتبة"}. دوس على الكلمات الحمرا ترجّعها، وحطها في مكانها الصح`}</span>
    </p>
  );
}
