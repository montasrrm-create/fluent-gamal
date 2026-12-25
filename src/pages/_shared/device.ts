// The bridge between services and exercises: turns the audio and speech services into the Capabilities that
// exercises use. Lives in pages because only pages may see both layers.
import { NO_DEVICE, type Capabilities } from "@exercises/_core/capabilities";
import type { Audio, Speech, Store } from "@services/contracts";
import { toast } from "@ui/Toast/toast";

/** rounds left in the middle, on this device (like the place in a lesson) */
export const roundsIn = (store: Store): Capabilities["rounds"] => ({
  read: name => store.read(`fluent_round_${name}`),
  save: (name, round) => { if (round === null) store.remove(`fluent_round_${name}`); else store.write(`fluent_round_${name}`, round); },
});

const TELL_AGAIN_MS = 60_000;

/** says so when nothing could be heard, at most once a minute: a silent button looks broken */
function tellIfSilent(now: () => number = Date.now): (heard: boolean) => boolean {
  let last = -TELL_AGAIN_MS;
  return heard => {
    if (!heard && now() - last >= TELL_AGAIN_MS) { last = now(); toast("الصوت مش شغال دلوقتي. اتأكد من النت وجرّب تاني بعد شوية", "bad"); }
    return heard;
  };
}

export function deviceFrom(audio: Audio, speech: Speech, keep: Partial<Pick<Capabilities, "draft" | "rounds">> = {}): Capabilities {
  const told = tellIfSilent();
  return {
    speak: async (text, { quiet, ...opts } = {}) => { const heard = await audio.speak(text, opts); return quiet ? heard : told(heard); },
    stop: () => { audio.stop(); speech.stop(); },
    canSpeak: audio.canSpeak,
    draft: keep.draft ?? NO_DEVICE.draft,
    rounds: keep.rounds ?? NO_DEVICE.rounds,
    sfx: name => audio.sfx(name),
    listen: async onOpen => {
      audio.stop();                                    // the phone gives the sound to one of them at a time
      const r = await speech.listen(onOpen && { onOpen });
      if (!r.ok) return { problem: r.error === "aborted" ? "no-speech" : r.error };
      return r.text.trim() ? { text: r.text.trim() } : { problem: "no-speech" };
    },
    prepareListening: onProgress => speech.prepare(onProgress),
    canListen: speech.supported,
  };
}
