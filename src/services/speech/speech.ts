// The Speech service: the learner says one English utterance, we get the text. Browser engine only for now
// (AI is off: no recording sent to /api/stt). The server path stays pluggable: give `record` + `fallback` and it is
// used when the browser has no engine or its engine says it is unavailable. One session at a time; never throws.
import type { ErrLog, ListenResult, Speech } from "../contracts";
import { engineFailed } from "./errors";
import { recognize, type RecSession } from "./recognition";
import type { SpeechWin } from "./win";

export const DEFAULT_MAX_MS = 30000;

export interface SpeechDeps {
  log: ErrLog;
  win: SpeechWin;
  /** record up to maxMs of microphone audio; null = no microphone / refused (unused while AI is off) */
  record?: (maxMs: number) => Promise<Blob | null>;
  /** turn a recording into text on the server; null = the server could not (unused while AI is off) */
  fallback?: (blob: Blob) => Promise<string | null>;
}

async function viaServer(d: Required<Pick<SpeechDeps, "record" | "fallback">> & { log: ErrLog }, maxMs: number): Promise<ListenResult> {
  try {
    const blob = await d.record(maxMs);
    if (!blob) return { ok: false, error: "no-mic" };
    const text = await d.fallback(blob);
    if (text === null) return { ok: false, error: "network" };
    return text.trim() ? { ok: true, text: text.trim() } : { ok: false, error: "no-speech" };
  } catch (e) {
    d.log.log("mic_rec_failed", e instanceof Error ? e.name : "error");
    return { ok: false, error: "network" };
  }
}

export function createSpeech(d: SpeechDeps): Speech {
  const Ctor = d.win.SpeechRecognition;
  const server = d.record && d.fallback ? { record: d.record, fallback: d.fallback, log: d.log } : null;
  let current: RecSession | null = null;

  async function listen(opts?: { maxMs?: number }): Promise<ListenResult> {
    const maxMs = opts?.maxMs ?? DEFAULT_MAX_MS;
    current?.abort();
    if (!Ctor) return server ? viaServer(server, maxMs) : { ok: false, error: "unsupported" };
    const s = (current = recognize(Ctor, maxMs, d.log));
    const res = await s.result;
    if (current === s) current = null;
    if (!res.ok && engineFailed(res.error) && server) return viaServer(server, maxMs);
    return res;
  }

  return {
    supported: !!Ctor || !!server,
    listen: opts => listen(opts).catch(() => ({ ok: false, error: "unsupported" }) as const),
    stop: () => current?.stop(),
  };
}
