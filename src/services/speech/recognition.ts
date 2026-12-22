// One listening session on the browser's engine (en-US, one utterance, like the phone keyboard's voice typing).
// The engine may end it; if it has the words but keeps waiting, we end it QUIET_MS after the last new word.
// The other timers are safety nets so the mic button can never get stuck:
// never started in NO_START_MS (slow permission prompt) / no sound for SILENT_MS / maxMs reached / stop() unanswered.
import type { ErrLog, ListenResult } from "../contracts";
import { toListenError } from "./errors";
import { endText, liveText } from "./text";
import type { RecognitionCtor, RecognitionLike } from "./win";

export const NO_START_MS = 12000, SILENT_MS = 20000, KILL_MS = 1500, QUIET_MS = 2500;

export interface RecSession {
  result: Promise<ListenResult>;
  /** finish now keeping what was heard (waits for the engine at most KILL_MS) */
  stop(): void;
  /** drop it: resolves { ok: false, error: "aborted" } */
  abort(): void;
}

interface St {
  r: RecognitionLike;
  log: ErrLog;
  /** told once, when the engine has really started (after the permission) */
  onOpen: () => void;
  resolve: (x: ListenResult) => void;
  fin: string; all: string;
  started: boolean; audio: boolean; done: boolean;
  timers: ReturnType<typeof setTimeout>[];
  quiet?: ReturnType<typeof setTimeout>;
}

function finish(st: St, res: ListenResult): void {
  if (st.done) return;
  st.done = true;
  st.timers.forEach(clearTimeout);
  clearTimeout(st.quiet);
  const r = st.r;
  r.onstart = r.onaudiostart = r.onsoundstart = r.onspeechstart = r.onend = null;
  r.onresult = null; r.onerror = null;
  st.resolve(res);
}

/** what was heard so far, or "no-speech" (logged) */
function heardOrNothing(st: St, why: string): ListenResult {
  const text = endText(st.fin, st.all);
  if (text) return { ok: true, text };
  st.log.log("mic_no_speech", why);
  return { ok: false, error: "no-speech" };
}

function kill(st: St, res: () => ListenResult): void {
  try { st.r.abort(); } catch { /* already gone */ }
  finish(st, res());
}

function attach(st: St): void {
  const { r } = st;
  const heard = () => { st.audio = true; };
  r.onaudiostart = r.onsoundstart = r.onspeechstart = heard;
  r.onstart = () => {
    st.started = true;
    st.onOpen();
    st.timers.push(setTimeout(() => {
      if (st.audio || st.done) return;
      st.log.log("mic_live_silent", "no sound and no words for 20 s");
      kill(st, () => ({ ok: false, error: "no-speech" }));
    }, SILENT_MS));
  };
  r.onresult = e => {
    heard();
    const t = liveText(e.results), isNew = t.all !== st.all;
    st.fin = t.fin; st.all = t.all;
    if (!isNew) return;
    clearTimeout(st.quiet);
    st.quiet = setTimeout(() => stopSoon(st), QUIET_MS);
  };
  r.onerror = e => {
    const error = toListenError(e.error);
    if (error === "no-speech") { finish(st, heardOrNothing(st, "live engine heard nothing")); return; }
    if (error === "aborted") { finish(st, st.all ? heardOrNothing(st, "") : { ok: false, error }); return; }
    st.log.log(error === "denied" ? "mic_denied" : `mic_live_${e.error}`, "browser speech engine");
    finish(st, { ok: false, error });
  };
  r.onend = () => finish(st, heardOrNothing(st, "live engine ended without words"));
}

function stopSoon(st: St): void {
  if (st.done) return;
  try { st.r.stop(); } catch { /* ends below */ }
  st.timers.push(setTimeout(() => kill(st, () => heardOrNothing(st, "engine did not answer stop")), KILL_MS));
}

export function recognize(Ctor: RecognitionCtor, maxMs: number, log: ErrLog, onOpen: () => void = () => undefined): RecSession {
  let st: St | null = null;
  const result = new Promise<ListenResult>(resolve => {
    let r: RecognitionLike;
    try { r = new Ctor(); } catch { log.log("mic_live_start_failed", "constructor threw"); resolve({ ok: false, error: "unsupported" }); return; }
    r.lang = "en-US"; r.interimResults = true; r.maxAlternatives = 1; r.continuous = false;
    const s: St = (st = { r, log, onOpen, resolve, fin: "", all: "", started: false, audio: false, done: false, timers: [] });
    attach(s);
    s.timers.push(setTimeout(() => {
      if (s.started || s.audio) return;
      log.log("mic_live_no_start", "the engine did not start");
      kill(s, () => ({ ok: false, error: "no-mic" }));
    }, NO_START_MS));
    s.timers.push(setTimeout(() => stopSoon(s), maxMs));
    try { r.start(); } catch { log.log("mic_live_start_failed", "start() threw"); finish(s, { ok: false, error: "unsupported" }); }
  });
  return {
    result,
    stop: () => { if (st) stopSoon(st); },
    abort: () => { if (st) kill(st, () => ({ ok: false, error: "aborted" })); },
  };
}
