// المهمة, the whole step as one item: the task in English, a box to write (the mic adds what it heard to the text),
// then «خلّصت المهمة» shows encouraging feedback without AI. Retry after editing = feedback again.
import { useState } from "react";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { useCapabilities } from "../_core/capabilities";
import { MicButton } from "../_core/MicButton";
import { MicNote } from "../_core/MicNote";
import { useListen } from "../_core/useListen";
import type { ExerciseViewProps } from "../_core/view";
import type { MissionItem } from "./kind";
import { appendHeard, checkMission, nudge, type MissionCheck } from "./check";
import { Feedback } from "./Feedback";
import { TextBlock } from "@ui/Mixed/Mixed";
import css from "./View.module.css";

export default function MissionView({ item, onResult }: ExerciseViewProps<MissionItem>) {
  const { draft } = useCapabilities();
  const [text, setLocal] = useState(() => draft.read());
  const setText = (next: string) => { setLocal(next); draft.save(next); };
  const [hint, setHint] = useState("");
  const [result, setResult] = useState<MissionCheck | null>(null);
  const [tries, setTries] = useState(0);
  const { canListen, mic, listen, problem } = useListen(heard => { setText(appendHeard(text, heard)); setHint(""); });

  const finish = () => {
    const r = checkMission(item, text);
    if (!r) { setHint(nudge(text)); return; }
    setHint("");
    setResult(r);
    setTries(tries + 1);
    onResult({ verdict: r.verdict, tries: tries + 1 });
  };

  return (
    <Card>
      <p data-src={__FILE__} className={css.eyebrow}><Icon name="target" /><span>المهمة</span></p>
      <p className={css.task} lang="en" dir="ltr">{item.task}</p>
      {item.example && <div className={css.example}><TextBlock text={item.example} className={css.exampleText} /></div>}
      <div className={css.inputRow}>
        <textarea
          className={css.answer}
          rows={4}
          lang="en"
          dir={text ? "ltr" : "rtl"}  /* empty: the Arabic placeholder reads right to left; typing: English LTR */
          value={text}
          placeholder={canListen ? "اكتب أو اتكلم بالإنجليزي…" : "اكتب بالإنجليزي…"}
          aria-label="إجابتك"
          autoCapitalize="sentences"
          spellCheck={false}
          onChange={e => setText(e.currentTarget.value)}
        />
        {canListen && <MicButton state={mic} onTap={() => void listen()} />}
      </div>
      <MicNote problem={problem} state={mic} />
      {hint && <p className={css.hint} role="status">{hint}</p>}
      <Button block icon={result ? "rotate-ccw" : "check"} onClick={finish}>
        {result ? "عدّلت؟ شوف تاني" : "خلّصت المهمة"}
      </Button>
      {result && <Feedback result={result} />}
    </Card>
  );
}
