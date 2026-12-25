// The meaning of a tapped word, in a card that floats over the page. The text under it never moves: nothing is added
// to the sentence, nothing scrolls. ui/layers/place.ts puts the card between the bars, on the side away from the word,
// and no taller than the room there, so it never covers the word or a bar.
import { useEffect, useRef } from "react";
import { Button } from "@ui/Button/Button";
import { TextBlock } from "@ui/Mixed/Mixed";
import { useCapabilities } from "./capabilities";
import { SLOW_RATE, SpeakButton } from "./SpeakButton";
import { placeAwayFrom, placeStyle, type Place } from "@ui/layers/place";
import css from "./MeaningCard.module.css";

export type CardSide = Place;
/** where the card goes for the element that was tapped */
export const sideFor = (tapped: Element | null | undefined): CardSide => placeAwayFrom(tapped ?? null);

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

export function MeaningCard({ word, meaning, note, side, onClose }: Props) {
  const { speak } = useCapabilities();
  useCloseFromOutside(onClose);
  return (
    <div data-src={__FILE__} data-card className={css.card} style={placeStyle(side)} role="region" aria-label="معنى الكلمة">
      <div className={css.head}>
        <strong className={css.word} lang="en" dir="ltr">{word}</strong>
        <SpeakButton text={word} />
        <Button icon="snail" label="اسمع ببطء" onClick={() => void speak(word, { rate: SLOW_RATE })} />
        <Button variant="ghost" icon="x" label="اقفل" onClick={onClose} />
      </div>
      <TextBlock text={meaning} className={css.meaning} />
      {note && <TextBlock text={note} className={css.note} />}
    </div>
  );
}
