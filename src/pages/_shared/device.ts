// The bridge between services and exercises: turns the audio and speech services into the Capabilities that
// exercises use. Lives in pages because only pages may see both layers.
import type { Capabilities } from "@exercises/_core/capabilities";
import type { Audio, Speech } from "@services/contracts";

export function deviceFrom(audio: Audio, speech: Speech): Capabilities {
  return {
    speak: (text, opts) => audio.speak(text, opts),
    listen: async () => {
      const r = await speech.listen();
      return r.ok && r.text.trim() ? { text: r.text.trim() } : null;
    },
    canListen: speech.supported,
  };
}
