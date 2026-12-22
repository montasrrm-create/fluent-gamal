// The meaning of a tapped word, in a card that floats over the page. The text under it never moves: nothing is added
// to the sentence, nothing scrolls. A word in the lower half of the screen opens the card at the top, so it is never covered.
import { Button } from "@ui/Button/Button";
import { TextBlock } from "@ui/Mixed/Mixed";
import { useCapabilities } from "./capabilities";
import { SLOW_RATE, SpeakButton } from "./SpeakButton";
import css from "./MeaningCard.module.css";

export type CardSide = "top" | "bottom";
/** where the card goes for the element that was tapped */
export const sideFor = (tapped: Element): CardSide =>
  tapped.getBoundingClientRect().bottom > window.innerHeight * 0.55 ? "top" : "bottom";

interface Props { word: string; meaning: string; note?: string | undefined; side: CardSide; onClose: () => void }

export function MeaningCard({ word, meaning, note, side, onClose }: Props) {
  const { speak } = useCapabilities();
  return (
    <div data-src={__FILE__} data-card className={`${css.card} ${css[side]}`} role="region" aria-label="معنى الكلمة">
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
