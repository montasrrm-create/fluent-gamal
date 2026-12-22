// The bridge between services and exercises: turns the audio and speech services into the Capabilities that
// exercises use. Lives in pages because only pages may see both layers.
import { NO_DEVICE, type Capabilities } from "@exercises/_core/capabilities";
import type { Audio, Speech } from "@services/contracts";

export function deviceFrom(audio: Audio, speech: Speech, draft: Capabilities["draft"] = NO_DEVICE.draft): Capabilities {
  return {
    speak: (text, opts) => audio.speak(text, opts),
    stop: () => { audio.stop(); speech.stop(); },
    canSpeak: audio.canSpeak,
    draft,
    sfx: name => audio.sfx(name),
    listen: async () => {
      audio.stop();                                    // the phone gives the sound to one of them at a time
      const r = await speech.listen();
      if (!r.ok) return { problem: r.error === "aborted" ? "no-speech" : r.error };
      return r.text.trim() ? { text: r.text.trim() } : { problem: "no-speech" };
    },
    canListen: speech.supported,
  };
}
