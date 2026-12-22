// After every drill answer: right or not, the whole sentence (tap = hear it), its meaning, «ليه؟» and the rule.
import { useMemo } from "react";
import { Button } from "@ui/Button/Button";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { Rich } from "@ui/Rich/Rich";
import { Why } from "@ui/Why/Why";
import { useCapabilities } from "../_core/capabilities";
import { pickOne } from "../_core/random";
import { optionLabel, type DrillSentence } from "./item";
import css from "./Drill.module.css";

const PRAISE = ["صح", "تمام كده", "برافو", "وحش"];
/** a line from the rule's own world, only on that track */
const TRACK_PRAISE: Record<string, string> = { hp: "التعويذة اشتغلت", st: "Deal!", br: "Bars!", sl: "No cap!" };

interface Props { p: DrillSentence; good: boolean; track: string; rule: string; last: boolean; onNext: () => void }

export function Feedback({ p, good, track, rule, last, onNext }: Props) {
  const { speak } = useCapabilities();
  const praise = useMemo(() => pickOne([...PRAISE, ...(TRACK_PRAISE[track] ? [TRACK_PRAISE[track]] : [])]) ?? "صح", []);
  return (
    <div data-src={__FILE__} className={`${css.feedback} ${good ? css.good : css.bad}`} role="status">
      <p className={css.verdict}><Icon name={good ? "circle-check" : "circle-x"} /><b><Mixed text={good ? praise : "مش دي"} /></b></p>
      <button type="button" className={css.say} onClick={() => void speak(p.full)} aria-label={`اسمع: ${p.full}`}>
        <Icon name="volume-2" />
        <span lang="en" dir="ltr">{p.pre}<b className={css.answer}>{optionLabel(p.answer)}</b>{p.post}</span>
      </button>
      {p.ar && <p className={css.hint}><Mixed text={p.ar} /></p>}
      <Why html={p.why} />
      {!(good && p.why) && (
        <details className={css.rule}>
          <summary><Icon name="book-open" /> راجع القاعدة</summary>
          <Rich html={rule} />
        </details>
      )}
      {!good && !last && <p className={css.hint}>السؤال ده هيرجعلك تاني بعد شوية.</p>}
      <Button variant="primary" block icon={last ? "flag" : "chevron-left"} onClick={onNext}>{last ? "النتيجة" : "كمّل"}</Button>
    </div>
  );
}
