// The feedback box after «خلّصت المهمة»: always encouraging (there is no wrong answer). Counts, the lesson words
// used, one or two to try adding, the lesson's example, and a tip to read it aloud.
import { Icon } from "@ui/Icon/Icon";
import { sentencesAr, wordsAr, type MissionCheck } from "./check";
import { TextBlock } from "@ui/Mixed/Mixed";
import css from "./View.module.css";

const EnList = ({ words }: { words: string[] }) => <span className={css.words} lang="en" dir="ltr">{words.join(", ")}</span>;

export function Feedback({ result, example }: { result: MissionCheck; example?: string | undefined }) {
  return (
    <div data-src={__FILE__} className={css.feedback} aria-live="polite">
      <p className={css.head}>
        <Icon name="circle-check" />
        <span>برافو، كتبت {wordsAr(result.words)} بالإنجليزي في {sentencesAr(result.sentences)}</span>
      </p>
      {result.used.length > 0
        ? <p className={css.line}>استخدمت من كلمات الدرس: <EnList words={result.used} /></p>
        : result.suggest.length > 0 && <p className={css.line}>لسه مااستخدمتش كلمات الدرس، وده عادي.</p>}
      {result.suggest.length > 0 && <p className={css.line}>جرّب تدخّل كمان: <EnList words={result.suggest} /></p>}
      {example && <div className={css.example}>
        <p className={css.label}>مثال يساعدك:</p>
        <TextBlock text={example} className={css.exampleText} />
      </div>}
      <p className={css.note}>اقرا اللي كتبته بصوت عالي مرتين، ده بيثبّت الكلام أكتر من أي تصحيح.</p>
    </div>
  );
}
