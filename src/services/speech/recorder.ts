// Records one utterance from the microphone: starts, waits for the learner to speak, and ends by itself after a short
// silence (or at maxMs, or on stop()). The microphone is always released. Used when the browser has no working engine.
import type { ListenError } from "../contracts";

export const SILENCE_MS = 1800, NOTHING_MS = 8000, TICK_MS = 100;
/** loudness (0–1, root mean square) above which someone is speaking */
export const LOUD = 0.015;

export interface MicStream { getTracks(): { stop(): void }[] }
export interface MediaRecorderLike {
  readonly mimeType: string;
  ondataavailable: ((e: { data: Blob }) => void) | null;
  onstop: (() => void) | null;
  start(): void;
  stop(): void;
}
export interface MicWin {
  open(): Promise<MicStream>;
  recorder(stream: MicStream): MediaRecorderLike;
  /** how loud it is now; null when the browser cannot measure (then only stop() and maxMs end it) */
  meter(stream: MicStream): { level(): number; close(): void } | null;
}
export type Recorded = { blob: Blob } | { error: ListenError };
export interface Recording { result: Promise<Recorded>; stop(): void; abort(): void }

const REASONS: Record<string, ListenError> = { NotAllowedError: "denied", SecurityError: "denied", NotFoundError: "no-mic", NotReadableError: "no-mic", OverconstrainedError: "no-mic" };
const reasonOf = (e: unknown): ListenError => REASONS[(e as { name?: string } | null)?.name ?? ""] ?? "no-mic";

/** calls end(spoke) once the learner has finished, or never started */
function watchSilence(level: () => number, end: (spoke: boolean) => void): () => void {
  let spoke = false, quiet = 0;
  const id = setInterval(() => {
    if (level() > LOUD) { spoke = true; quiet = 0; return; }
    quiet += TICK_MS;
    if (quiet >= (spoke ? SILENCE_MS : NOTHING_MS)) { clearInterval(id); end(spoke); }
  }, TICK_MS);
  return () => clearInterval(id);
}

export function record(win: MicWin, maxMs: number, onOpen: () => void = () => undefined): Recording {
  let finish: (dropped?: ListenError) => void = () => { early = "aborted"; };
  let early: ListenError | null = null;
  const run = async (): Promise<Recorded> => {
    let stream: MicStream;
    try { stream = await win.open(); } catch (e) { return { error: reasonOf(e) }; }
    const free = () => stream.getTracks().forEach(t => t.stop());
    if (early) { free(); return { error: early }; }
    const meter = win.meter(stream);
    return new Promise<Recorded>(resolve => {
      const parts: Blob[] = [], rec = win.recorder(stream);
      let dropped: ListenError | undefined, unwatch: () => void = () => undefined;
      const max = setTimeout(() => finish(), maxMs);
      finish = why => { dropped ??= why; clearTimeout(max); unwatch(); finish = () => undefined; rec.stop(); };
      rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      rec.onstop = () => { meter?.close(); free(); resolve(dropped ? { error: dropped } : { blob: new Blob(parts, { type: rec.mimeType || "audio/webm" }) }); };
      if (meter) unwatch = watchSilence(() => meter.level(), spoke => finish(spoke ? undefined : "no-speech"));
      rec.start();
      onOpen();
    });
  };
  return { result: run(), stop: () => finish(), abort: () => finish("aborted") };
}
