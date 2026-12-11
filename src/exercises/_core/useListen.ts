// Listen to the learner once through the injected capabilities, with a "listening" flag for the button.
// heard() gets the text, or null when nothing usable was heard (the caller says «مسمعتش» its own way).
import { useState } from "preact/hooks";
import { useCapabilities } from "./capabilities";

export function useListen(heard: (text: string | null) => void) {
  const caps = useCapabilities();
  const [listening, setListening] = useState(false);
  const listen = async () => {
    if (listening) return;
    setListening(true);
    try {
      const r = await caps.listen();
      heard(r && r.text.trim() ? r.text.trim() : null);
    } finally {
      setListening(false);
    }
  };
  return { canListen: caps.canListen, listening, listen };
}
