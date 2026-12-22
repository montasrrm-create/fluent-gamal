// القصة, the whole step: title, «اسمع القصة» (title then paragraph by paragraph), the English text with linked
// terms (tap → Arabic meaning in a bubble + the term is spoken), and «خلصت القصة». The text is parsed into
// elements by parse.ts, never injected as HTML.
import { useMemo, useState, useId } from "react";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { useCapabilities } from "../_core/capabilities";
import type { ContentViewProps } from "../_core/view";
import type { StoryData } from "./kind";
import { parseStory, plainText, termKey, type Paragraph } from "./parse";
import { Term } from "./Term";
import { useReadAloud } from "../_core/useReadAloud";
import css from "./View.module.css";

interface TextProps {
  paras: Paragraph[];
  meanings: Map<string, string>;
  idBase: string;
  /** shown form of the tapped term, to be spoken when it opens */
  onOpen: (shown: string) => void;
}

/** the paragraphs; one meaning bubble open at a time, Escape closes it */
function StoryText({ paras, meanings, idBase, onOpen }: TextProps) {
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (id: string, shown: string) => {
    if (open === id) { setOpen(null); return; }
    setOpen(id);
    onOpen(shown);
  };
  return (
    <div data-src={__FILE__} className={css.text} onKeyDown={e => { if (e.key === "Escape") setOpen(null); }}>
      {paras.map((p, i) => (
        <p key={i} className={css.para}>
          {p.map((x, j) => {
            if (x.kind === "text") return x.text;
            const id = `${idBase}-${i}-${j}`;
            return (
              <Term key={id} id={id} shown={x.shown} meaning={meanings.get(x.key) ?? ""}
                open={open === id} onToggle={() => toggle(id, x.shown)} />
            );
          })}
        </p>
      ))}
    </div>
  );
}

export default function StoryView({ data, onDone }: ContentViewProps<StoryData>) {
  const { speak } = useCapabilities();
  const idBase = useId();
  const paras = useMemo(() => parseStory(data.text), [data.text]);
  const meanings = useMemo(() => new Map(data.glossary.map(([en, ar]) => [termKey(en), ar])), [data.glossary]);
  const parts = useMemo(() => [data.title, ...paras.map(plainText)], [data.title, paras]);
  const [slow, setSlow] = useState(false);
  const { playing, toggle } = useReadAloud(parts, slow);

  return (
    <div data-src={__FILE__} className={css.story}>
      <div className={css.listen}>
        <Button icon={playing ? "pause" : "play"} pressed={playing} onClick={toggle}>
          {playing ? "وقّف" : "اسمع القصة"}
        </Button>
        <Button variant="ghost" icon="snail" pressed={slow} onClick={() => setSlow(!slow)}>أبطأ</Button>
      </div>
      <p className={css.hint}>
        <Icon name="hand" />
        <span>دوس على أي كلمة ملوّنة، هتسمعها وتشوف معناها جنبها.</span>
      </p>
      <Card>
        <article className={css.article} lang="en" dir="ltr">
          <h2 className={css.title}>{data.title}</h2>
          <StoryText paras={paras} meanings={meanings} idBase={idBase} onOpen={shown => void speak(shown)} />
        </article>
      </Card>
      <Button variant="primary" block icon="circle-check" onClick={onDone}>خلصت القصة</Button>
    </div>
  );
}
