// The card fixed at the bottom of the screen for the tapped unit: the English unit, hearing it (normal and
// slow), its Arabic meaning and the author's note.
import { Button } from "@ui/Button/Button";
import { TextBlock } from "@ui/Mixed/Mixed";
import { useCapabilities } from "../_core/capabilities";
import { SLOW_RATE, SpeakButton } from "../_core/SpeakButton";
import type { Unit } from "./shared/types";
import css from "./MeaningCard.module.css";

export function MeaningCard({ unit, onClose }: { unit: Unit; onClose: () => void }) {
  const { speak } = useCapabilities();
  return (
    <div data-src={__FILE__} data-card className={css.card} role="region" aria-label="معنى الكلمة">
      <div className={css.head}>
        <strong className={css.unit} lang="en" dir="ltr">{unit.label}</strong>
        <SpeakButton text={unit.label} />
        <Button icon="snail" label="اسمع ببطء" onClick={() => void speak(unit.label, { rate: SLOW_RATE })} />
        <Button variant="ghost" icon="x" label="اقفل" onClick={onClose} />
      </div>
      <TextBlock text={unit.ar} className={css.meaning} />
      {unit.note && <TextBlock text={unit.note} className={css.note} />}
    </div>
  );
}
