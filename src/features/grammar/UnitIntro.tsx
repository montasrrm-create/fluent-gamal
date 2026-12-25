// One grammar unit before playing: the hook, the rule, examples to hear, how well it is known, and «يلا نلعب».
import type { Track } from "@schema/catalog";
import type { GrammarUnit } from "@schema/grammar";
import { SpeakButton } from "@exercises/_core/SpeakButton";
import { unitStars } from "@services/progress/gram";
import type { State } from "@services/progress/state";
import { Badge } from "@ui/Badge/Badge";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Mixed } from "@ui/Mixed/Mixed";
import { Rich } from "@ui/Rich/Rich";
import { Stars } from "@ui/Stars/Stars";
import { TrackIcon } from "@ui/TrackIcon/TrackIcon";
import { countedNoun } from "@ui/text/count";
import css from "./UnitIntro.module.css";

export function UnitIntro({ unit: u, track, state, questions, left, onPlay }: { unit: GrammarUnit; track: Track | undefined; state: State; questions: number; left: boolean; onPlay: () => void }) {
  const g = state.gram?.[u.id], rounds = g?.rounds ?? 0;
  return (
    <div data-src={__FILE__} className={css.unit}>
      <p className={css.line}><TrackIcon track={track} />{track && <Mixed text={track.name} />}<Badge>{u.lvl}</Badge></p>
      <h1 className={css.title}><Mixed text={u.title} /></h1>
      {u.titleEn && <p className={css.english} lang="en" dir="ltr">{u.titleEn}</p>}
      {u.hook && <Rich html={u.hook} />}
      <Card>
        <Rich html={u.rule} />
        <div className={css.examples}>{u.examples.map(e => <SpeakButton key={e} text={e} look="line" label="اسمع المثال" />)}</div>
      </Card>
      <p className={css.line}>
        <Stars count={unitStars(state, u.id, u.items.length)} />
        <span>{countedNoun(u.items.length, "جملة", "جمل")} · {rounds ? <>لعبت <bdi>{rounds}</bdi> جولة، وأحسن نتيجة <bdi>{g?.best ?? 0}%</bdi></> : "لسه مالعبتهاش"}</span>
      </p>
      <div className={css.cta} data-bar><Button variant="primary" size="lg" block icon="chevron-left" onClick={onPlay}>{left ? "كمّل الجولة من مكانك" : <>{rounds ? "جولة كمان" : "يلا نلعب"} ({countedNoun(questions, "سؤال", "أسئلة")})</>}</Button></div>
    </div>
  );
}
