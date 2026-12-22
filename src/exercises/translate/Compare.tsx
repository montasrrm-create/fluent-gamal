// The comparison box shown after «قارن بالأصلية»: no right/wrong wording (another wording can be right too),
// the lesson's translation with a speak button, then its words marked hit / missed in the learner's answer.
import { Icon } from "@ui/Icon/Icon";
import { WordDiff } from "@ui/WordDiff/WordDiff";
import { SpeakButton } from "../_core/SpeakButton";
import type { TranslateCheck } from "./check";
import css from "./View.module.css";

/** "very close" from this score up; below it only "this is the original translation" */
const CLOSE_AT = 85;

export function Compare({ reference, result }: { reference: string; result: TranslateCheck }) {
  return (
    <div data-src={__FILE__} className={css.compare} aria-live="polite">
      <p className={css.head}>
        <Icon name="languages" />
        <span>{result.score >= CLOSE_AT ? "قريبة جدًا من الترجمة الأصلية" : "دي الترجمة الأصلية، قارن بيها إجابتك"}</span>
      </p>
      <SpeakButton text={reference} look="line" rate={0.9} label="اسمع الترجمة" />
      <p className={css.hint}>الكلمات اللي متعلّم عليها مختلفة أو ناقصة في إجابتك:</p>
      <WordDiff words={result.reference} />
      <p className={css.note}>لو قلتها بطريقة تانية بنفس المعنى تبقى صح برضه</p>
    </div>
  );
}
