// May the device voice be used at all? Some Windows machines have no speech component: there Chrome lists no voices and
// crashes completely when a page calls speak(). Elsewhere an empty list is normal (some Android phones) and speak() works.
import type { AudioWin } from "./win";

export type SpeakWin = Pick<AudioWin, "synth" | "Utterance" | "needsVoiceList">;

export function canSpeak({ synth, Utterance, needsVoiceList }: SpeakWin): boolean {
  if (!synth || !Utterance) return false;
  if (!needsVoiceList) return true;
  try { return synth.getVoices().length > 0; } catch { return false; }
}
