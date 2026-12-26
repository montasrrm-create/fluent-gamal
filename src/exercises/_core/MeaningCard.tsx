// The meaning of a tapped word, in a sheet at the bottom: first line the word, its meaning and two small buttons to hear
// it; under it the whole explanation (the part learners love: explain everything), scrolling inside the sheet. The sheet
// is as tall as its content (at most half the screen); the page makes room under itself and brings the word above it,
// so nothing is ever covered. Closes with a tap outside, Escape, or pulling the handle down.
import { useEffect, useLayoutEffect, useRef } from "react";
import { Button } from "@ui/Button/Button";
import { TextBlock } from "@ui/Mixed/Mixed";
import { useCapabilities } from "./capabilities";
import { SLOW_RATE } from "./SpeakButton";
import { makeRoomFor, sheetPlace, type Place } from "@ui/layers/place";
import css from "./MeaningCard.module.css";

export type CardSide = Place & { anchor: Element | null };
/** where the sheet goes for the element that was tapped */
export const sideFor = (tapped: Element | null | undefined): CardSide => sheetPlace(tapped ?? null);

/** Escape, or a tap anywhere but the card and the words themselves (a word opens its own meaning), closes it */
function useCloseFromOutside(onClose: () => void) {
  const latest = useRef(onClose);
  useEffect(() => { latest.current = onClose; });
  useEffect(() => {
    const tap = (e: MouseEvent) => { if (!(e.target instanceof Element && e.target.closest("[data-card], [role=button]"))) latest.current(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") latest.current(); };
    document.addEventListener("click", tap);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("click", tap); document.removeEventListener("keydown", key); };
  }, []);
}

interface Props { word: string; meaning: string; note?: string | undefined; side: CardSide; onClose: () => void }

/** pulling the handle down by more than this closes the sheet */
const PULL = 48;

export function MeaningCard({ word, meaning, note, side, onClose }: Props) {
  const { speak } = useCapabilities();
  const box = useRef<HTMLDivElement>(null), from = useRef<number | null>(null);
  useCloseFromOutside(onClose);
  useLayoutEffect(() => {
    const h = box.current?.offsetHeight ?? 0;
    return makeRoomFor(h, side.offset, side.anchor);
  }, [side, word, note]);
  return (
    <div data-src={__FILE__} data-card ref={box} className={css.sheet} style={{ insetBlockEnd: side.offset, maxBlockSize: side.max }} role="region" aria-label="معنى الكلمة">
      <button type="button" className={css.handle} aria-label="اقفل" onClick={onClose}
        onPointerDown={e => { from.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerUp={e => { if (from.current !== null && e.clientY - from.current > PULL) onClose(); from.current = null; }} />
      <div className={css.head}>
        <strong className={css.word} lang="en" dir="ltr">{word}</strong>
        <span className={css.sounds}>
          <Button size="sm" icon="volume-2" label="اسمع" onClick={() => void speak(word)} />
          <Button size="sm" icon="snail" label="اسمع ببطء" onClick={() => void speak(word, { rate: SLOW_RATE })} />
        </span>
        <TextBlock text={meaning} className={css.meaning} />
      </div>
      {note && <div className={css.body}><TextBlock text={note} className={css.note} /></div>}
    </div>
  );
}
