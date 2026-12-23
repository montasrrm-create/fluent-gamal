// The browser objects the audio service needs, passed in by src/services/app.ts (tests pass fakes).
// Only the members actually used are listed, so a real HTMLAudioElement / speechSynthesis / AudioContext fits.

export interface AudioEl {
  src: string;
  preload: string;
  playbackRate: number;
  defaultPlaybackRate: number;
  preservesPitch: boolean;
  onended: ((ev: Event) => unknown) | null;
  onerror: OnErrorEventHandler;
  play(): Promise<void>;
  pause(): void;
}

export interface VoiceLike { name: string; lang: string }

export interface UtteranceLike {
  lang: string;
  rate: number;
  volume: number;
  voice: VoiceLike | null;
  onstart: ((ev: never) => unknown) | null;
  onend: ((ev: never) => unknown) | null;
  onerror: ((ev: SpeechSynthesisErrorEvent) => unknown) | null;
}

export interface SynthLike {
  readonly paused: boolean;
  onvoiceschanged: ((ev: Event) => unknown) | null;
  getVoices(): VoiceLike[];
  speak(u: UtteranceLike): void;
  cancel(): void;
  resume(): void;
}

export interface ParamLike {
  setValueAtTime(v: number, t: number): unknown;
  exponentialRampToValueAtTime(v: number, t: number): unknown;
}
export interface OscLike {
  type: OscillatorType;
  frequency: ParamLike;
  connect(n: AudioNode): unknown;
  start(t: number): void;
  stop(t: number): void;
}
export interface ToneCtx {
  readonly currentTime: number;
  readonly destination: AudioNode;
  readonly state: string;
  resume(): Promise<void>;
  createOscillator(): OscLike;
  createGain(): GainNode;
}

export interface AudioWin {
  /** new Audio(); missing = no <audio> (then only the device voice speaks) */
  newAudio?: () => AudioEl;
  synth?: SynthLike;
  Utterance?: new (text: string) => UtteranceLike;
  /** Windows: speak() with no installed voice closes the whole browser (Chrome 159), so the voice list must have one first */
  needsVoiceList?: boolean;
  AudioContext?: new () => ToneCtx;
  /** URL.createObjectURL / revokeObjectURL */
  urls: { create(b: Blob): string; revoke(url: string): void };
  /** run fn once on the first tap (iOS only lets audio play later if it started once inside a tap) */
  onFirstTap?: (fn: () => void) => void;
  /** the learner asked the browser to use less data: nothing is downloaded ahead */
  saveData?: boolean;
}
