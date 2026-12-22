// The question part of each format. Every one answers exactly once: onAnswer(good, gaveUp?).
import { useEffect, useState } from "react";
import { Button } from "@ui/Button/Button";
import { Choice, type ChoiceState } from "@ui/Choice/Choice";
import { Mixed } from "@ui/Mixed/Mixed";
import { Tile } from "@ui/Tile/Tile";
import { useCapabilities } from "../_core/capabilities";
import { SpeakButton } from "../_core/SpeakButton";
import OrderView from "../order/View";
import { toItem } from "../order/kind";
import type { Question } from "./formats";
import { Gap } from "./Gap";
import type { DrillSentence } from "./item";
import { TypeQuestion } from "./TypeQuestion";
import css from "./Drill.module.css";

export interface QuestionProps { p: DrillSentence; q: Question; answered: boolean; onAnswer: (good: boolean, gaveUp?: boolean) => void }
type Of<F> = Omit<QuestionProps, "q"> & { q: Extract<Question, { format: F }> };

function Prompt({ p, format, answered }: { p: DrillSentence; format: "mcq" | "listen" | "translate"; answered: boolean }) {
  if (format === "mcq") return <Gap p={p} answered={answered} />;
  if (format === "translate") return <><p className={css.arabic}>«<Mixed text={p.ar} />»</p><p className={css.hint}>أنهي ترجمة صح؟</p></>;
  return (
    <>
      <SpeakButton text={p.full} look="button" label="اسمع الجملة تاني" />
      <p className={css.hint}>الاختيارات شبه بعض، ركّز في الحتة اللي بتفرق.</p>
    </>
  );
}

function ChoiceQuestion({ p, q, answered, onAnswer }: Of<"mcq" | "listen" | "translate">) {
  const { speak } = useCapabilities();
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => { if (q.format === "listen") void speak(p.full); }, []);   // the sentence IS the question
  const state = (k: number, right: boolean): ChoiceState => (!answered ? "idle" : right ? "right" : k === picked ? "wrong" : "dim");
  return (
    <>
      <Prompt p={p} format={q.format} answered={answered} />
      <div className={css.stack}>
        {q.options.map((o, k) => <Choice key={k} state={state(k, o.right)} onPick={() => { setPicked(k); onAnswer(o.right); }} text={o.text} />)}
      </div>
    </>
  );
}

function TrueFalse({ q, answered, onAnswer }: Of<"tf">) {
  return (
    <>
      <p className={css.sentence} lang="en" dir="ltr">{q.shown}</p>
      <div className={css.row}>
        <Button block icon="check" disabled={answered} onClick={() => onAnswer(q.isRight)}>صح</Button>
        <Button block icon="x" disabled={answered} onClick={() => onAnswer(!q.isRight)}>غلط</Button>
      </div>
    </>
  );
}

function Spot({ q, answered, onAnswer }: Of<"spot">) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <>
      <p className={css.hint}>فيه حتة واحدة غلط في الجملة. دوس عليها.</p>
      <div className={css.tiles} lang="en" dir="ltr">
        {q.tokens.map((t, k) => (
          <Tile key={k} disabled={answered} state={!answered ? "idle" : t.bad ? "right" : k === picked ? "wrong" : "idle"}
            onTap={() => { setPicked(k); onAnswer(t.bad); }}>{t.text}</Tile>
        ))}
      </div>
    </>
  );
}

function OrderQuestion({ p, answered, onAnswer }: Of<"order">) {
  const [right, setRight] = useState(false);
  return (
    <div className={css.stack} inert={answered}>
      <OrderView item={toItem({ en: p.full, ar: p.ar }, 0)} revealed={answered && !right}
        onResult={r => { setRight(r.verdict === "right"); onAnswer(r.verdict === "right"); }} />
    </div>
  );
}

/** every format has the same way out, in the same place */
export function QuestionView(props: QuestionProps) {
  return (
    <>
      <Format {...props} />
      {!props.answered && <Button variant="ghost" icon="eye" onClick={() => props.onAnswer(false, true)}>وريني الإجابة</Button>}
    </>
  );
}

function Format({ q, ...rest }: QuestionProps) {
  if (q.format === "tf") return <TrueFalse q={q} {...rest} />;
  if (q.format === "spot") return <Spot q={q} {...rest} />;
  if (q.format === "type") return <TypeQuestion {...rest} />;
  if (q.format === "order") return <OrderQuestion q={{ format: "order" }} {...rest} />;
  return <ChoiceQuestion q={q} {...rest} />;
}
