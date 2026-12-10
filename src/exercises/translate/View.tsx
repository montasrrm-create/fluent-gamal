// ترجم, one item: the Arabic sentence, a box to type the English (or the mic when the device can listen), then
// «قارن بالأصلية» shows the lesson's translation and which of its words are missing. Retry = compare again.
import { useState } from "preact/hooks";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { useCapabilities } from "../_core/capabilities";
import type { ExerciseViewProps } from "../_core/view";
import type { TranslateItem } from "./kind";
import { checkTranslate, enoughWords, type TranslateCheck } from "./check";
import { Compare } from "./Compare";
import css from "./View.module.css";

export default function TranslateView({ item, onResult }: ExerciseViewProps<TranslateItem>) {
  const { listen, canListen } = useCapabilities();
  const [text, setText] = useState("");
  const [hint, setHint] = useState("");
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState<TranslateCheck | null>(null);
  const [tries, setTries] = useState(0);

  const compare = () => {
    if (!enoughWords(text)) { setHint("اكتب الجملة كلها الأول"); return; }
    const r = checkTranslate(item, text);
    setHint("");
    setResult(r);
    setTries(tries + 1);
    onResult({ verdict: r.verdict, tries: tries + 1, score: r.score });
  };
  const hear = async () => {
    setListening(true);
    const heard = await listen();
    setListening(false);
    if (heard?.text) { setText(heard.text); setHint(""); }
  };

  return (
    <Card>
      <p data-src={__FILE__} class={css.arabic}>{item.ar}</p>
      <div class={css.inputRow}>
        <textarea
          class={css.answer}
          rows={2}
          lang="en"
          dir={text ? "ltr" : "rtl"}  /* empty: the Arabic placeholder reads right to left; typing: English LTR */
          value={text}
          placeholder="اكتب الترجمة هنا…"
          aria-label="ترجمتك"
          autocapitalize="sentences"
          spellcheck={false}
          onInput={e => setText(e.currentTarget.value)}
        />
        {canListen && (
          <button type="button" class={css.mic} disabled={listening} aria-pressed={listening} onClick={() => void hear()}>
            <Icon name="mic" label={listening ? "بسمعك…" : "اتكلم"} />
          </button>
        )}
      </div>
      {hint && <p class={css.hint} role="status">{hint}</p>}
      <button type="button" class={css.check} onClick={compare}>
        <Icon name={result ? "rotate-ccw" : "languages"} />
        <span>{result ? "قارن تاني" : "قارن بالأصلية"}</span>
      </button>
      {result && <Compare reference={item.en} result={result} />}
    </Card>
  );
}
