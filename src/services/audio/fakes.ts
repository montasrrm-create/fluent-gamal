// Test-only fakes of the browser objects in win.ts: nothing here plays a real sound.
import type { Api, ApiResult, ErrLog } from "../contracts";
import type { AudioEl, AudioWin, OscLike, SynthLike, ToneCtx, UtteranceLike, VoiceLike } from "./win";

export function fakeLog(): ErrLog & { codes: string[] } {
  const codes: string[] = [];
  return { codes, log: c => { codes.push(c); }, flush: async () => undefined };
}

export class FakeEl implements AudioEl {
  src = ""; preload = ""; playbackRate = 1; defaultPlaybackRate = 1; preservesPitch = false;
  onended: AudioEl["onended"] = null;
  onerror: AudioEl["onerror"] = null;
  plays: string[] = []; paused = 0;
  playResult: () => Promise<void> = () => Promise.resolve();
  play() { this.plays.push(this.src); return this.playResult(); }
  pause() { this.paused++; }
  end() { this.onended?.(new Event("ended")); }
  fail() { this.onerror?.(new Event("error")); }
}

export class FakeUtterance implements UtteranceLike {
  lang = ""; rate = 1; volume = 1; voice: VoiceLike | null = null;
  onstart: UtteranceLike["onstart"] = null;
  onend: UtteranceLike["onend"] = null;
  onerror: UtteranceLike["onerror"] = null;
  constructor(public text: string) {}
}

export class FakeSynth implements SynthLike {
  paused = false; onvoiceschanged: SynthLike["onvoiceschanged"] = null;
  spoken: FakeUtterance[] = []; cancels = 0; resumes = 0;
  constructor(public voices: VoiceLike[] = [{ name: "Google US English", lang: "en-US" }]) {}
  getVoices() { return this.voices; }
  speak(u: UtteranceLike) { this.spoken.push(u as FakeUtterance); }
  cancel() { this.cancels++; }
  resume() { this.resumes++; }
  /** the last utterance starts and ends */
  finish() {
    const u = this.spoken[this.spoken.length - 1];
    (u?.onstart as (() => void) | null)?.();
    (u?.onend as (() => void) | null)?.();
  }
  /** the last utterance fails with this error code */
  error(code: string) { this.spoken[this.spoken.length - 1]?.onerror?.({ error: code } as SpeechSynthesisErrorEvent); }
}

const param = () => ({ setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });
export class FakeCtx implements ToneCtx {
  static made = 0;
  static last: FakeCtx | null = null;
  currentTime = 0; destination = {} as AudioNode; state = "suspended";
  oscs: OscLike[] = [];
  constructor() { FakeCtx.made++; FakeCtx.last = this; }
  resume() { this.state = "running"; return Promise.resolve(); }
  createOscillator(): OscLike {
    const o: OscLike = { type: "sine", frequency: param(), connect: vi.fn(), start: vi.fn(), stop: vi.fn() };
    this.oscs.push(o);
    return o;
  }
  createGain(): GainNode { return { gain: param(), connect: vi.fn() } as unknown as GainNode; }
}

export function fakeUrls() {
  let n = 0;
  const revoked: string[] = [];
  return { revoked, create: () => `blob:${++n}`, revoke: (u: string) => { revoked.push(u); } };
}

export function fakeWin(over: Partial<AudioWin> = {}): AudioWin & { el: FakeEl; synth: FakeSynth } {
  const el = new FakeEl(), synth = new FakeSynth();
  return { el, synth, newAudio: () => el, Utterance: FakeUtterance, urls: fakeUrls(), ...over } as AudioWin & { el: FakeEl; synth: FakeSynth };
}

export const mp3 = () => new Blob([new Uint8Array([0xff, 0xfb, 0x90, 0x00, 1, 2, 3])], { type: "audio/mpeg" });

/** an Api whose blob() answers from `answer` and records the paths asked */
export function fakeApi(answer: (path: string) => ApiResult<Blob> | Promise<ApiResult<Blob>>): Api & { paths: string[] } {
  const paths: string[] = [];
  const no = async () => ({ ok: false as const, status: 0, error: "unused" });
  return { paths, get: no, send: no, upload: no, blob: async p => { paths.push(p); return answer(p); } };
}
