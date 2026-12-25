// Matching and ordering are one action: put each card in its place. Tap a card → it goes to the lit place; tap a filled
// place → its card goes back. After a check the right ones stay, the wrong ones say so.
import { useMemo, useState } from "react";
import { Icon } from "@ui/Icon/Icon";
import { TextBlock } from "@ui/Mixed/Mixed";
import { Rich } from "@ui/Rich/Rich";
import { directionOf } from "@ui/text/direction";
import { mixed } from "./shared/key";
import type { MatchQ, OrderQ } from "./shared/types";
import type { QuestionState } from "./useQuestion";
import css from "./Lab.module.css";

type Slots = (number | null)[];
const cardsOf = (q: MatchQ | OrderQ): string[] => (q.type === "match" ? q.pairs.map(p => p.right) : q.items);
interface Props { q: MatchQ | OrderQ; state: QuestionState; name: string }

function Slot({ card, lit, tone, disabled, onTap }: { card: string | null; lit: boolean; tone: "right" | "wrong" | null; disabled: boolean; onTap: () => void }) {
  return (
    <button type="button" className={`${css.slot} ${lit ? css.lit : ""} ${tone ? css[tone] : ""}`} disabled={disabled} aria-current={lit ? "true" : undefined} onClick={onTap}
      dir={card ? directionOf(card) : "rtl"}>
      {card ? <TextBlock text={card} as="span" className={css.card} /> : <span className={css.empty}>{lit ? "دوس على الكارت اللي مكانه هنا" : "فاضي"}</span>}
      {tone && <Icon name={tone === "right" ? "circle-check" : "circle-x"} label={tone === "right" ? "صح" : "غلط"} />}
    </button>
  );
}

const Place = ({ q, at }: { q: MatchQ | OrderQ; at: number }) =>
  q.type === "match" ? <TextBlock text={q.pairs[at]?.left ?? ""} as="span" className={css.label} /> : <b className={css.number}>{at + 1}</b>;

export function PlaceAnswer({ q, state, name }: Props) {
  const cards = cardsOf(q), order = useMemo(() => mixed(cards.length, name), [name]);
  const slots: Slots = cards.map((_c, i) => { const v = Array.isArray(state.value) ? state.value[i] : null; return typeof v === "number" ? v : null; });
  const [chosen, setChosen] = useState<number | null>(null);
  const lit = state.settled ? -1 : chosen !== null && slots[chosen] === null ? chosen : slots.indexOf(null);
  const was = Array.isArray(state.checked?.value) ? state.checked.value : [];
  const partOf = (i: number) => (slots[i] !== null && was[i] === slots[i] ? state.checked?.grade.parts[i] : undefined);
  const put = (at: number, card: number | null) => { setChosen(card === null ? at : null); state.change(slots.map((x, i) => (i === at ? card : x))); };
  return (
    <div data-src={__FILE__} className={css.stack}>
      <ol className={css.places}>
        {slots.map((card, i) => {
          const part = partOf(i), tone = part ? (part.ok ? "right" : "wrong") : null;
          return (
            <li key={i} className={q.type === "match" ? css.pair : css.place}>
              <Place q={q} at={i} />
              <Slot card={card === null ? null : cards[card] ?? ""} lit={i === lit} tone={tone} disabled={state.settled || tone === "right"}
                onTap={() => { if (card === null) setChosen(i); else put(i, null); }} />
              {part?.note && <div className={css.noteOk}><Rich html={part.note} /></div>}
            </li>
          );
        })}
      </ol>
      {!state.settled && slots.includes(null) && (
        <div className={css.bank} role="group" aria-label="الكروت">
          {order.filter(k => !slots.includes(k)).map(k => (
            <button key={k} type="button" className={css.bankCard} dir={directionOf(cards[k] ?? "")} onClick={() => put(lit, k)}><TextBlock text={cards[k] ?? ""} as="span" className={css.card} /></button>
          ))}
        </div>
      )}
    </div>
  );
}
