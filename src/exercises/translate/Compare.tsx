// The comparison box shown after «قارن بالأصلية»: no right/wrong wording (another wording can be right too),
// the lesson's translation with a speak button, then its words marked hit / missed in the learner's answer.
import { Icon } from "@ui/Icon/Icon";
import { useCapabilities } from "../_core/capabilities";
import type { TranslateCheck } from "./check";
import css from "./View.module.css";

/** "very close" from this score up; below it only "this is the original translation" */
const CLOSE_AT = 85;

export function Compare({ reference, result }: { reference: string; result: TranslateCheck }) {
  const { speak } = useCapabilities();
  return (
    <div data-src={__FILE__} class={css.compare} aria-live="polite">
      <p class={css.head}>
        <Icon name="languages" />
        <span>{result.score >= CLOSE_AT ? "قريبة جدًا من الترجمة الأصلية" : "دي الترجمة الأصلية، قارن بيها إجابتك"}</span>
      </p>
      <button type="button" class={css.sayLine} onClick={() => void speak(reference, { rate: 0.9 })}>
        <Icon name="volume-2" label="اسمع الترجمة" />
        <span lang="en" dir="ltr">{reference}</span>
      </button>
      <p class={css.hint}>الكلمات اللي متعلّم عليها مختلفة أو ناقصة في إجابتك:</p>
      <p class={css.words} lang="en" dir="ltr">
        {result.reference.map((w, i) => (
          <span key={i} class={w.hit ? css.hit : css.miss}>{w.word}</span>
        ))}
      </p>
      <p class={css.note}>لو قلتها بطريقة تانية بنفس المعنى تبقى صح برضه</p>
    </div>
  );
}
