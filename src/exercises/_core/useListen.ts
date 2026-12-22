// Listen to the learner once through the injected capabilities. heard() gets the text; when nothing usable came,
// `problem` says why (shown by MicNote). Tapping again while the mic is open ends it and keeps what was said.
import { useState } from "react";
import { useCapabilities, type MicProblem } from "./capabilities";

/** off → open (talk now) → working (you finished, the text is on its way) → off */
export type MicState = "off" | "open" | "working";

export function useListen(heard: (text: string) => void) {
  const caps = useCapabilities();
  const [mic, setMic] = useState<MicState>("off");
  const [problem, setProblem] = useState<MicProblem | null>(null);
  const listen = async () => {
    if (mic === "open") { setMic("working"); caps.stop(); return; }
    if (mic === "working") return;
    setProblem(null);
    setMic("open");
    try {
      const r = await caps.listen();
      if ("text" in r) heard(r.text); else setProblem(r.problem);
    } finally {
      setMic("off");
    }
  };
  return { canListen: caps.canListen, mic, listen, problem };
}
