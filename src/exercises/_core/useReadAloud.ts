// Reads a list of texts aloud one after another through the injected capabilities (never the browser API).
// `slow` applies from the next part on.
import { useEffect, useRef, useState } from "react";
import { useCapabilities } from "./capabilities";
import { SLOW_RATE } from "./SpeakButton";

export function useReadAloud(parts: string[], slow: boolean): { playing: boolean; toggle: () => void } {
  const { speak, stop } = useCapabilities();
  const slowNow = useRef(slow);
  slowNow.current = slow;
  const [playing, setPlaying] = useState(false);
  // every start or stop bumps the run number; a queue keeps going only while its number is current
  const run = useRef(0);
  useEffect(() => () => { run.current += 1; stop(); }, []);

  const play = async (me: number) => {
    try {
      for (const p of parts) {
        if (run.current !== me) return;
        await speak(p, slowNow.current ? { rate: SLOW_RATE } : undefined);
      }
    } finally {
      if (run.current === me) setPlaying(false);
    }
  };

  const toggle = () => {
    run.current += 1;
    if (playing) { stop(); setPlaying(false); return; }
    setPlaying(true);
    void play(run.current);
  };

  return { playing, toggle };
}
