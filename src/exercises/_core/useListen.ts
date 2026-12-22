// Listen to the learner once through the injected capabilities. heard() gets the text; when nothing usable came,
// `problem` says why (shown by MicNote). Tapping again while listening ends it and keeps what was said.
import { useState } from "react";
import { useCapabilities, type MicProblem } from "./capabilities";

export function useListen(heard: (text: string) => void) {
  const caps = useCapabilities();
  const [listening, setListening] = useState(false);
  const [problem, setProblem] = useState<MicProblem | null>(null);
  const listen = async () => {
    if (listening) { caps.stop(); return; }
    setProblem(null);
    setListening(true);
    try {
      const r = await caps.listen();
      if ("text" in r) heard(r.text); else setProblem(r.problem);
    } finally {
      setListening(false);
    }
  };
  return { canListen: caps.canListen, listening, listen, problem };
}
