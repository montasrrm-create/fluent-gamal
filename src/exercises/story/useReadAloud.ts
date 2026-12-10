// Reads a list of texts aloud one after another through the injected capabilities (never the browser API).
// Capabilities cannot cut a sentence short, so «وقّف» stops the queue after the part being read.
import { useEffect, useRef, useState } from "preact/hooks";
import { useCapabilities } from "../_core/capabilities";

export function useReadAloud(parts: string[]): { playing: boolean; toggle: () => void } {
  const { speak } = useCapabilities();
  const [playing, setPlaying] = useState(false);
  // every start or stop bumps the run number; a queue keeps going only while its number is current
  const run = useRef(0);
  useEffect(() => () => { run.current += 1; }, []);

  const play = async (me: number) => {
    try {
      for (const p of parts) {
        if (run.current !== me) return;
        await speak(p);
      }
    } finally {
      if (run.current === me) setPlaying(false);
    }
  };

  const toggle = () => {
    run.current += 1;
    if (playing) { setPlaying(false); return; }
    setPlaying(true);
    void play(run.current);
  };

  return { playing, toggle };
}
