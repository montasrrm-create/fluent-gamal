// Listen to the learner once through the injected capabilities. heard() gets the text; when nothing usable came,
// `problem` says why (shown by MicNote). Tapping again while the mic is open ends it and keeps what was said.
import { useState } from "react";
import { useCapabilities, type MicProblem } from "./capabilities";

/** off → asking (the browser opens the mic, perhaps with a permission question) → open (talk now) → working (you finished, the text is on its way) → off */
export type MicState = "off" | "asking" | "open" | "working";

export function useListen(heard: (text: string) => void) {
  const caps = useCapabilities();
  const [mic, setMic] = useState<MicState>("off");
  const [problem, setProblem] = useState<MicProblem | null>(null);
  const listen = async () => {
    if (mic === "open") { setMic("working"); caps.stop(); return; }
    if (mic !== "off") return;
    setProblem(null);
    setMic("asking");
    try {
      const r = await caps.listen(() => setMic("open"));
      if ("text" in r) heard(r.text); else setProblem(r.problem);
    } finally {
      setMic("off");
    }
  };
  return { canListen: caps.canListen, mic, listen, problem };
}
