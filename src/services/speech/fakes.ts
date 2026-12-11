// Test-only fake of the browser's SpeechRecognition: nothing here touches a real microphone.
import type { ErrLog } from "../contracts";
import type { RecognitionLike, RecResults } from "./win";

export function fakeLog(): ErrLog & { codes: string[] } {
  const codes: string[] = [];
  return { codes, log: c => { codes.push(c); }, flush: async () => undefined };
}

/** [text, isFinal] pairs -> a results list like the browser's */
export function results(...parts: [string, boolean][]): RecResults {
  return parts.map(([transcript, isFinal]) => Object.assign([{ transcript }], { isFinal })) as unknown as RecResults;
}

export class FakeRec implements RecognitionLike {
  static all: FakeRec[] = [];
  static failStart = false;
  lang = ""; interimResults = false; maxAlternatives = 0; continuous = true;
  onstart: RecognitionLike["onstart"] = null;
  onaudiostart: RecognitionLike["onaudiostart"] = null;
  onsoundstart: RecognitionLike["onsoundstart"] = null;
  onspeechstart: RecognitionLike["onspeechstart"] = null;
  onresult: RecognitionLike["onresult"] = null;
  onerror: RecognitionLike["onerror"] = null;
  onend: RecognitionLike["onend"] = null;
  started = 0; stopped = 0; aborted = 0;
  constructor() { FakeRec.all.push(this); }
  static get last(): FakeRec { const r = FakeRec.all[FakeRec.all.length - 1]; if (!r) throw new Error("no session"); return r; }
  static reset() { FakeRec.all = []; FakeRec.failStart = false; }
  start() { if (FakeRec.failStart) throw new Error("busy"); this.started++; }
  stop() { this.stopped++; }
  abort() { this.aborted++; }
  // what the engine does:
  begin() { this.onstart?.(); }
  say(...parts: [string, boolean][]) { this.onresult?.({ results: results(...parts) }); }
  fail(code: string) { this.onerror?.({ error: code }); }
  end() { this.onend?.(); }
}
