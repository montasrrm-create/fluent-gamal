// A grammar round on its own page: one unit, or a mix of several.
import { useState } from "preact/hooks";
import type { GrammarUnit } from "@schema/grammar";
import { Drill } from "@exercises/_drill/Drill";
import { poolOf } from "@exercises/_drill/round";
import { FocusPage } from "@ui/FocusPage/FocusPage";
import { Mixed } from "@ui/Mixed/Mixed";
import { useApp } from "../_shared/app";

interface Props { title: string; units: GrammarUnit[]; questions: number; onDone: () => void; onClose: () => void }

export function DrillRound({ title, units, questions, onDone, onClose }: Props) {
  const app = useApp(), [round, setRound] = useState(0);
  const leave = (then: () => void) => () => { app.audio.stop(); then(); };
  return (
    <FocusPage closeLabel="اخرج من الجولة" onClose={leave(onClose)} top={<b><Mixed text={title} /></b>}>
      <Drill key={round} pool={poolOf(units)} questions={questions} progress={app.progress}
        onAgain={() => setRound(round + 1)} onDone={leave(onDone)} onFinish={() => setTimeout(app.celebrate, 900)} />
    </FocusPage>
  );
}
