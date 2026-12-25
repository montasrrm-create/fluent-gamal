// A text to read in which every word can be tapped: listening (title, then paragraph by paragraph), the text itself, and the
// meaning card. A tap on any part of a phrasal verb, an expression or a whole sentence lights all of it and shows its one meaning.
// Used by القطعة (a lesson step) and by the reading page (features/reading).
import { useCallback, useMemo, useState } from "react";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { useReadAloud } from "../_core/useReadAloud";
import { useCapabilities } from "../_core/capabilities";
import { MeaningCard } from "../_core/MeaningCard";
import type { PassageData } from "./kind";
import { Paragraph } from "./Paragraph";
import { analyse } from "./shared/match";
import { useSelection } from "./useSelection";
import css from "./Reader.module.css";

function Listen({ parts, what }: { parts: string[]; what: string }) {
  const [slow, setSlow] = useState(false);
  const { playing, toggle } = useReadAloud(parts, slow);
  return (
    <div data-src={__FILE__} className={css.listen}>
      <Button icon={playing ? "pause" : "play"} pressed={playing} onClick={toggle}>
        {playing ? `وقّف ${what}` : `اسمع ${what}`}
      </Button>
      <Button variant="ghost" icon="snail" pressed={slow} onClick={() => setSlow(!slow)}>أبطأ</Button>
    </div>
  );
}

/** `what`: its name on the buttons («القطعة»); `plain`: an article, whose author gave every word its meaning (shared/match.ts) */
interface Props { data: PassageData; what: string; plain?: boolean }

export function Reader({ data, what, plain = false }: Props) {
  const paras = useMemo(() => analyse(data.text, data.glossary, { sentences: data.sentences, plain }).paras, [data, plain]);
  const parts = useMemo(() => [data.title, ...paras.map(p => p.text)], [data.title, paras]);
  const start = paras[0]?.unitOf.findIndex(u => u >= 0) ?? 0;
  const { root, picked, rover, onPick, close, onKeyDown } = useSelection({ p: 0, token: start });
  const { speak } = useCapabilities();
  const pick = useCallback((p: number, u: number, token: number) => { onPick(p, u, token); void speak(paras[p]?.units[u]?.label ?? "", { quiet: true }); }, [paras, onPick, speak]);
  const unit = picked ? paras[picked.p]?.units[picked.unit] : undefined;

  return (
    <div data-src={__FILE__} ref={root} className={css.reader} onKeyDown={onKeyDown}>
      <Listen parts={parts} what={what} />
      <p className={css.hint}>
        <Icon name="hand" />
        <span>دوس على أي كلمة تعرف معناها. المتلوّن تعبير مفيد، معناه مع بعضه.</span>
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
      <div aria-live="polite">{unit && picked && <MeaningCard word={unit.label} meaning={unit.ar} note={unit.note} side={picked.side} onClose={close} />}</div>
    </div>
  );
}
