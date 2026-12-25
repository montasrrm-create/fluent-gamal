// What the lab is (first step), and the task itself: open on the first step, one tap away on the others.
import type { Lab } from "@exercises/_lab/lab";
import { Badge } from "@ui/Badge/Badge";
import { Icon } from "@ui/Icon/Icon";
import { Mixed, TextBlock } from "@ui/Mixed/Mixed";
import { countedNoun } from "@ui/text/count";
import css from "./Lab.module.css";

export function LabHead({ lab }: { lab: Lab }) {
  return (
    <header data-src={__FILE__} className={css.headBox}>
      <h1 className={css.title}><Mixed text={lab.ar} /></h1>
      <p className={css.meta}><Badge>{lab.lvl}</Badge><span>{countedNoun(lab.min, "دقيقة", "دقايق")}</span><span>{countedNoun(lab.steps.length, "خطوة", "خطوات")}</span></p>
      <TextBlock text={lab.intro} className={css.soft} />
    </header>
  );
}

export function LabTask({ lab, open }: { lab: Lab; open: boolean }) {
  return (
    <details data-src={__FILE__} className={css.task} open={open}>
      <summary><Icon name="briefcase-business" /><b>المهمة</b></summary>
      <div className={css.taskBody} lang="en" dir="ltr">
        <b>{lab.task.title}</b>
        {lab.task.text.split(/\n\s*\n/).map(p => <p key={p}>{p}</p>)}
      </div>
      {lab.words && <dl className={css.words}>{lab.words.map(w => <div key={w.en}><dt lang="en" dir="ltr">{w.en}</dt><dd><Mixed text={w.ar} /></dd></div>)}</dl>}
    </details>
  );
}
