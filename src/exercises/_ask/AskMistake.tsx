// Asks a saved mistake again, whatever its form: choose, rebuild the sentence, or say it. Reports once.
import { useState } from "react";
import type { Mistake } from "@schema/mistake";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Mixed } from "@ui/Mixed/Mixed";
import { useCapabilities } from "../_core/capabilities";
import OrderView from "../order/View";
import { toItem } from "../order/kind";
import ShadowView from "../shadow/View";
import css from "./AskMistake.module.css";
import { Mcq } from "./Mcq";

/** right / wrong / «مش عارف» / not now (a sentence the learner can't say aloud here) */
export type Reply = "right" | "wrong" | "unknown" | "later";
interface Props { mistake: Mistake; onReply: (r: Reply) => void }

const INSTRUCTION = { order: "رتّب الجملة", say: "قول ورايا" } as const;

function Body({ m, answered, reply }: { m: Mistake; answered: boolean; reply: (r: Reply) => void }) {
  if (m.t === "mcq") return <Mcq q={m} answered={answered} onAnswer={ok => reply(ok ? "right" : "wrong")} />;
  if (m.t === "order") return <div inert={answered}><OrderView item={toItem(m, 0)} onResult={r => reply(r.verdict === "right" ? "right" : "wrong")} /></div>;
  return <ShadowView item={{ en: m.en }} onResult={r => { if (r.verdict === "right") reply("right"); }} />;   // below 70%: say it again
}

export function AskMistake({ mistake: m, onReply }: Props) {
  const [answered, setAnswered] = useState(false), { stop } = useCapabilities();
  const reply = (r: Reply) => {
    if (answered) return;
    stop();
    setAnswered(true);
    onReply(r);
  };
  const head = <p className={css.head}><b><Mixed text={m.t === "mcq" ? m.ar || "اختار الصح" : INSTRUCTION[m.t]} /></b>{m.src && <span>من: <Mixed text={m.src} /></span>}</p>;
  const body = <Body m={m} answered={answered} reply={reply} />;
  return (
    <div data-src={__FILE__} className={css.stack}>
      {m.t === "mcq" ? <Card><div className={css.stack}>{head}{body}</div></Card> : <>{head}{body}</>}
      {!answered && (m.t === "say"
        ? <Button variant="ghost" icon="chevrons-left" onClick={() => reply("later")}>مش دلوقتي، سيبها لبعدين</Button>
        : <Button variant="ghost" icon="eye" onClick={() => reply("unknown")}>مش عارف، وريني الإجابة</Button>)}
    </div>
  );
}
