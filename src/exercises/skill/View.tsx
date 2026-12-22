// المهارة, the whole step: «مهارة الدرس · name», the title, the Arabic explanation (Rich, never innerHTML),
// the skill's English terms as a small glossary (each term can be heard, a bit slower) and «فهمت».
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { Rich } from "@ui/Rich/Rich";
import { SpeakButton } from "../_core/SpeakButton";
import type { ContentViewProps } from "../_core/view";
import type { SkillData } from "./kind";
import { Mixed } from "@ui/Mixed/Mixed";
import css from "./View.module.css";

const TERM_RATE = 0.85;

export default function SkillView({ data, onDone }: ContentViewProps<SkillData>) {
  const terms = data.terms ?? [];
  return (
    <div data-src={__FILE__} class={css.skill} lang="ar" dir="rtl">
      <p class={css.eyebrow}>
        <Icon name="sparkles" />
        <span>مهارة الدرس</span>
        <span aria-hidden="true">·</span>
        <span><Mixed text={data.name} /></span>
      </p>
      <h2 class={css.title}><Mixed text={data.title} /></h2>
      <Card><Rich html={data.html} /></Card>
      {terms.length > 0 && (
        <Card>
          <h3 class={css.termsHead}>مصطلحات المهارة بالإنجليزي</h3>
          <ul class={css.terms}>
            {terms.map(([en, ar]) => (
              <li key={en} class={css.term}>
                <SpeakButton text={en} rate={TERM_RATE} label={`اسمع ${en}`} />
                <span class={css.words}>
                  <span class={css.en} lang="en" dir="ltr">{en}</span>
                  <span class={css.ar}>{ar}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Button variant="primary" block icon="circle-check" onClick={onDone}>فهمت</Button>
    </div>
  );
}
