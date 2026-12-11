// The browser objects the speech service needs, passed in by src/services/app.ts (tests pass fakes):
// window.SpeechRecognition || window.webkitSpeechRecognition. TypeScript's DOM types don't include it, so it is described here.

export interface RecAlternative { transcript: string }
export interface RecResult { readonly isFinal: boolean; readonly length: number; readonly [i: number]: RecAlternative | undefined }
export interface RecResults { readonly length: number; readonly [i: number]: RecResult | undefined }

export interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
  onsoundstart: (() => void) | null;
  onspeechstart: (() => void) | null;
  onresult: ((e: { results: RecResults }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export type RecognitionCtor = new () => RecognitionLike;

export interface SpeechWin {
  /** missing = this browser has no speech engine */
  SpeechRecognition?: RecognitionCtor;
}
