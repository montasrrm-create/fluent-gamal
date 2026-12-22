// القطعة, the whole step: listen (title then paragraph by paragraph), the passage as ordinary text where every
// word can be tapped (a whole phrasal verb or term lights up), the meaning card, and «خلصت القطعة».
import { useCallback, useMemo, useState } from "react";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { useReadAloud } from "../_core/useReadAloud";
import { useCapabilities } from "../_core/capabilities";
import type { ContentViewProps } from "../_core/view";
import type { PassageData } from "./kind";
import { MeaningCard } from "../_core/MeaningCard";
import { Paragraph } from "./Paragraph";
import { analyse } from "./shared/match";
import { useSelection } from "./useSelection";
import css from "./View.module.css";

function Listen({ parts }: { parts: string[] }) {
  const [slow, setSlow] = useState(false);
  const { playing, toggle } = useReadAloud(parts, slow);
  return (
    <div data-src={__FILE__} className={css.listen}>
      <Button icon={playing ? "pause" : "play"} pressed={playing} onClick={toggle}>
        {playing ? "وقّف" : "اسمع القطعة"}
      </Button>
      <Button variant="ghost" icon="snail" pressed={slow} onClick={() => setSlow(!slow)}>أبطأ</Button>
    </div>
  );
}

export default function PassageView({ data, onDone }: ContentViewProps<PassageData>) {
  const paras = useMemo(() => analyse(data.text, data.glossary).paras, [data.text, data.glossary]);
  const parts = useMemo(() => [data.title, ...paras.map(p => p.text)], [data.title, paras]);
  const start = paras[0]?.unitOf.findIndex(u => u >= 0) ?? 0;
  const { root, picked, rover, onPick, close, onKeyDown, onClick } = useSelection({ p: 0, token: start });
  const { speak } = useCapabilities();
  const pick = useCallback((p: number, u: number, token: number) => { onPick(p, u, token); void speak(paras[p]?.units[u]?.label ?? ""); }, [paras, onPick, speak]);
  const unit = picked ? paras[picked.p]?.units[picked.unit] : undefined;

  return (
    <div data-src={__FILE__} ref={root} className={css.passage}
      onKeyDown={onKeyDown} onClick={onClick}>
      <Listen parts={parts} />
      <p className={css.hint}>
        <Icon name="hand" />
        <span>دوس على أي كلمة تعرف معناها. المتظلل تعبير كامل، معناه مع بعضه.</span>
      </p>
      <Card>
        <article className={css.article} lang="en" dir="ltr">
          <h2 className={css.title}>{data.title}</h2>
          {paras.map((p, i) => (
            <Paragraph key={i} para={p} index={i} onPick={pick}
              selected={picked?.p === i ? picked.unit : -1} rover={rover.p === i ? rover.token : -1} />
          ))}
        </article>
      </Card>
      <Button variant="primary" block icon="circle-check" onClick={onDone}>خلصت القطعة</Button>
      <div aria-live="polite">{unit && picked && <MeaningCard word={unit.label} meaning={unit.ar} note={unit.note} side={picked.side} onClose={close} />}</div>
    </div>
  );
}
