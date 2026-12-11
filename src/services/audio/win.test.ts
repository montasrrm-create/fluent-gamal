// Compile-time check: the real browser objects fit the injected interfaces (app.ts passes them as-is).
import type { AudioEl, AudioWin, SynthLike, ToneCtx } from "./win";

test("real browser objects fit the win interfaces", () => {
  const fits = (a: HTMLAudioElement, s: SpeechSynthesis, c: AudioContext): [AudioEl, SynthLike, ToneCtx] => [a, s, c];
  const ctors = (u: typeof SpeechSynthesisUtterance, c: typeof AudioContext): Pick<AudioWin, "Utterance" | "AudioContext"> => ({ Utterance: u, AudioContext: c });
  expect(typeof fits).toBe("function");
  expect(typeof ctors).toBe("function");
});
