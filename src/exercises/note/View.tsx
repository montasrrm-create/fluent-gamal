// الفكرة, the whole step: the title, the Arabic explanation (Rich, never innerHTML), the English examples
// (each one is a button that reads it aloud) and «فهمت».
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { Rich } from "@ui/Rich/Rich";
import { SpeakButton } from "../_core/SpeakButton";
import type { ContentViewProps } from "../_core/view";
import type { NoteData } from "./kind";
import { Mixed } from "@ui/Mixed/Mixed";
import css from "./View.module.css";

export default function NoteView({ data, onDone }: ContentViewProps<NoteData>) {
  const examples = data.examples ?? [];
  return (
    <div data-src={__FILE__} className={css.note} lang="ar" dir="rtl">
      <p className={css.eyebrow}><Icon name="lightbulb" /><span>الفكرة</span></p>
      <h2 className={css.title}><Mixed text={data.title} /></h2>
      <Card>
        <div className={css.body}>
          <Rich html={data.html} />
          {examples.length > 0 && (
            <ul className={css.examples} aria-label="أمثلة">
              {examples.map(e => <li key={e}><SpeakButton look="line" text={e} /></li>)}
            </ul>
          )}
        </div>
      </Card>
      <Button variant="primary" block icon="circle-check" onClick={onDone}>فهمت</Button>
    </div>
  );
}
