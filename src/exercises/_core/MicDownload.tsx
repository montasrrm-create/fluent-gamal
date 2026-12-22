// Shown when the browser cannot turn speech into text: offers our own small engine, which runs on the learner's device.
// It is a real download, so the size is said first and nothing starts without a tap.
import { useState } from "react";
import { Button } from "@ui/Button/Button";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import { useCapabilities } from "./capabilities";
import css from "./MicNote.module.css";

export const SIZE_MB = 35;
type Phase = { at: "offer" | "failed" | "ready" } | { at: "loading"; share: number };

const TEXT = {
  offer: `المتصفح ده مش بيحوّل الكلام لكتابة. حمّل أداة صغيرة تعمل ده على جهازك: حوالي ${SIZE_MB} ميجا، مرة واحدة ومجانًا، وصوتك مش بيخرج من الجهاز.`,
  loading: "بتتحمّل… خليك في الصفحة لحد ما تخلص.",
  failed: "التحميل ماكملش. اتأكد من النت وجرّب تاني، أو اكتب الجملة بإيدك.",
  ready: "جاهزة. دوس على المايك واتكلم.",
};

export function MicDownload() {
  const { prepareListening } = useCapabilities(), [phase, setPhase] = useState<Phase>({ at: "offer" });
  const start = async () => {
    setPhase({ at: "loading", share: 0 });
    const ok = await prepareListening(share => { setPhase({ at: "loading", share }); }).catch(() => false);
    setPhase({ at: ok ? "ready" : "failed" });
  };
  return (
    <div data-src={__FILE__} className={css.download}>
      <p className={phase.at === "failed" ? css.note : `${css.note} ${css.live}`} role="status">{TEXT[phase.at]}</p>
      {phase.at === "loading" && <ProgressBar value={phase.share} label="التحميل" />}
      {(phase.at === "offer" || phase.at === "failed") && <Button onClick={() => void start()}>{phase.at === "offer" ? "حمّلها" : "جرّب تاني"}</Button>}
    </div>
  );
}
