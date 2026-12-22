// ترجم, one item: the Arabic sentence, a box to type the English (or the mic when the device can listen), then
// «قارن بالأصلية» shows the lesson's translation and which of its words are missing. Retry = compare again.
import { useState } from "react";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { MicNote } from "../_core/MicNote";
import { useListen } from "../_core/useListen";
import type { ExerciseViewProps } from "../_core/view";
import type { TranslateItem } from "./kind";
import { checkTranslate, enoughWords, type TranslateCheck } from "./check";
import { Compare } from "./Compare";
import { Mixed } from "@ui/Mixed/Mixed";
import css from "./View.module.css";

export default function TranslateView({ item, onResult }: ExerciseViewProps<TranslateItem>) {
  const [text, setText] = useState("");
  const [hint, setHint] = useState("");
  const [result, setResult] = useState<TranslateCheck | null>(null);
  const [tries, setTries] = useState(0);
  const { canListen, listening, listen, problem } = useListen(heard => { setText(heard); setHint(""); });

  const compare = () => {
    if (!enoughWords(text)) { setHint("اكتب الجملة كلها الأول"); return; }
    const r = checkTranslate(item, text);
    setHint("");
    setResult(r);
    setTries(tries + 1);
    onResult({ verdict: r.verdict, tries: tries + 1, score: r.score, final: true });
  };

  return (
    <Card>
      <p data-src={__FILE__} className={css.arabic}><Mixed text={item.ar} /></p>
      <div className={css.inputRow}>
        <textarea
          className={css.answer}
          rows={2}
          lang="en"
          dir={text ? "ltr" : "rtl"}  /* empty: the Arabic placeholder reads right to left; typing: English LTR */
          value={text}
          placeholder="اكتب الترجمة هنا…"
          aria-label="ترجمتك"
          autoCapitalize="sentences"
          spellCheck={false}
          onChange={e => setText(e.currentTarget.value)}
        />
        {canListen && <Button icon={listening ? "square" : "mic"} label={listening ? "وقّف" : "اتكلم"} pressed={listening} onClick={() => void listen()} />}
      </div>
      <MicNote problem={problem} />
      {hint && <p className={css.hint} role="status">{hint}</p>}
      <Button block icon={result ? "rotate-ccw" : "languages"} onClick={compare}>
        {result ? "قارن تاني" : "قارن بالأصلية"}
      </Button>
      {result && <Compare reference={item.en} result={result} />}
    </Card>
  );
}
