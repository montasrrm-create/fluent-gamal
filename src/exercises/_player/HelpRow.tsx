// The help under every exercise item, the same for all types: «لمحة» (if the type gives hints),
// «وريني الإجابة» only when there is an answer to show (saying a sentence aloud has none). Giving up sends the item to «سبتها لبعدين».
// Skip («تخطّى») sits in the same row so every action shares one aligned area.
// The hint opens above the buttons, where the learner is looking. The buttons go once the item is settled; a hint or revealed answer stays visible.
import { useState } from "react";
import { Button } from "@ui/Button/Button";
import type { AnyKind } from "../_core/kind";
import { Mixed } from "@ui/Mixed/Mixed";
import { HAS_ARABIC } from "@ui/text/chars";
import css from "./HelpRow.module.css";

interface Props { kind: AnyKind; item: unknown; settled: boolean; onGiveUp: () => void; onSkip?: (() => void) | undefined }

/** an English sentence, or lines of "word = meaning", which read right to left like the rest of the page */
function Answer({ text }: { text: string }) {
  if (!HAS_ARABIC.test(text)) return <p className={css.answer} lang="en" dir="ltr">{text}</p>;
  return <div className={css.answer}>{text.split("\n").map(line => <p key={line}><Mixed text={line} /></p>)}</div>;
}

export function HelpRow({ kind, item, settled, onGiveUp, onSkip }: Props) {
  const [hint, setHint] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const solution = kind.reveal?.(item) ?? null;
  const giveUp = () => { if (!kind.revealInPlace) setAnswer(solution); onGiveUp(); };
  return (
    <div data-src={__FILE__} className={css.row}>
      {hint && !settled && <p className={css.hint} role="status"><b>لمحة:</b> <bdi lang="en" dir="ltr">{hint}</bdi></p>}
      {!settled && <div className={css.buttons}>
        {kind.hint && !hint && <Button variant="ghost" icon="lightbulb" onClick={() => setHint(kind.hint?.(item) ?? null)}>لمحة</Button>}
        {solution !== null && <Button variant="ghost" icon="eye" onClick={giveUp}>وريني الإجابة</Button>}
        {onSkip && <Button variant="ghost" icon="chevron-left" onClick={onSkip}>تخطّى</Button>}
      </div>}
      {answer && <Answer text={answer} />}
    </div>
  );
}
