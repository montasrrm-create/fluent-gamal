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

/** three endings: right · not right · the learner asked to see it (no red: nothing was answered) */
const LOOK = { good: { icon: "circle-check", box: css.good }, shown: { icon: "eye", box: "" }, bad: { icon: "circle-x", box: css.bad } } as const;

interface Props { p: DrillSentence; good: boolean; shown: boolean; track: string; rule: string; last: boolean; onNext: () => void }

export function Feedback({ p, good, shown, track, rule, last, onNext }: Props) {
  const { speak } = useCapabilities();
  const praise = useMemo(() => pickOne([...PRAISE, ...(TRACK_PRAISE[track] ? [TRACK_PRAISE[track]] : [])]) ?? "صح", []);
  const end = good ? "good" : shown ? "shown" : "bad", words = { good: praise, shown: "الإجابة الصح", bad: "مش دي" }[end];
  return (
    <div data-src={__FILE__} className={`${css.feedback} ${LOOK[end].box ?? ""}`} role="status">
      <p className={css.verdict}><Icon name={LOOK[end].icon} /><b><Mixed text={words} /></b></p>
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
