// القصة, the whole step: title, «اسمع القصة» (title then paragraph by paragraph), the English text with linked
// terms (tap → the term is spoken and its meaning shows in a floating card; the text never moves), and «خلصت القصة». The text is parsed into
// elements by parse.ts, never injected as HTML.
import { useMemo, useState } from "react";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { useCapabilities } from "../_core/capabilities";
import type { ContentViewProps } from "../_core/view";
import type { StoryData } from "./kind";
import { parseStory, plainText, termKey, type Paragraph } from "./parse";
import { Term } from "./Term";
import { MeaningCard, sideFor, type CardSide } from "../_core/MeaningCard";
import { useReadAloud } from "../_core/useReadAloud";
import css from "./View.module.css";

interface Open { id: string; word: string; meaning: string; side: CardSide }
interface TextProps { paras: Paragraph[]; meanings: Map<string, string>; open: string | undefined; onOpen: (o: Open | null) => void }

function StoryText({ paras, meanings, open, onOpen }: TextProps) {
  return (
    <div data-src={__FILE__} className={css.text}>
      {paras.map((p, i) => (
        <p key={i} className={css.para}>
          {p.map((x, j) => {
            if (x.kind === "text") return x.text;
            const id = `${i}-${j}`;
            const pick = (el: Element) => onOpen(open === id ? null : { id, word: x.shown, meaning: meanings.get(x.key) ?? "", side: sideFor(el) });
            return <Term key={id} shown={x.shown} open={open === id} onPick={pick} />;
          })}
        </p>
      ))}
    </div>
  );
}

export default function StoryView({ data, onDone }: ContentViewProps<StoryData>) {
  const { speak } = useCapabilities();
  const [open, setOpen] = useState<Open | null>(null);
  const paras = useMemo(() => parseStory(data.text), [data.text]);
  const meanings = useMemo(() => new Map(data.glossary.map(([en, ar]) => [termKey(en), ar])), [data.glossary]);
  const parts = useMemo(() => [data.title, ...paras.map(plainText)], [data.title, paras]);
  const [slow, setSlow] = useState(false);
  const { playing, toggle } = useReadAloud(parts, slow);

  const pick = (o: Open | null) => { setOpen(o); if (o) void speak(o.word); };
  return (
    <div data-src={__FILE__} className={css.story} onKeyDown={e => { if (e.key === "Escape") setOpen(null); }}
      onClick={e => { if (!(e.target as Element).closest("[role=button], [data-card], button")) setOpen(null); }}>
      <div className={css.listen}>
        <Button icon={playing ? "pause" : "play"} pressed={playing} onClick={toggle}>
          {playing ? "وقّف" : "اسمع القصة"}
        </Button>
        <Button variant="ghost" icon="snail" pressed={slow} onClick={() => setSlow(!slow)}>أبطأ</Button>
      </div>
      <p className={css.hint}>
        <Icon name="hand" />
        <span>دوس على أي كلمة متظللة تسمعها وتعرف معناها.</span>
      </p>
      <Card>
        <article className={css.article} lang="en" dir="ltr">
          <h2 className={css.title}>{data.title}</h2>
          <StoryText paras={paras} meanings={meanings} open={open?.id} onOpen={pick} />
        </article>
      </Card>
      <Button variant="primary" block icon="circle-check" onClick={onDone}>خلصت القصة</Button>
      <div aria-live="polite">{open && <MeaningCard {...open} onClose={() => setOpen(null)} />}</div>
    </div>
  );
}
