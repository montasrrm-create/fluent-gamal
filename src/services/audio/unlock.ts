// iOS only lets an <audio> play later (after a fetch) if it was started once inside a tap: on the first tap play one
// silent sample, and a silent utterance for the device voice. Errors are ignored: this is only a warm-up.
import { canSpeak, type SpeakWin } from "./canSpeak";
import type { AudioEl } from "./win";

export const SILENT_WAV = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";

export function unlock(el: AudioEl | null, win: SpeakWin): void {
  try {
    if (win.synth && win.Utterance && canSpeak(win)) {
      const u = new win.Utterance(" ");
      u.volume = 0; u.rate = 2;
      win.synth.speak(u);
    }
  } catch { /* warm-up only */ }
  if (!el || el.src) return;
  try {
    el.src = SILENT_WAV;
    void el.play().then(() => { if (el.src.startsWith("data:")) el.pause(); }).catch(() => undefined);
  } catch { /* warm-up only */ }
}
