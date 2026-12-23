// Plays ONE sentence: the natural clip through the single <audio> element, and the device voice when there is no clip,
// the clip fails, or the server is slow (TTS_WAIT: don't keep the learner waiting). Resolves when it ends or is stopped.
import type { ErrLog } from "../contracts";
import type { AudioEl } from "./win";
import type { DeviceVoice } from "./voice";

export const TTS_WAIT = 3500;

/** what is playing now; stop() sets live=false and calls wake() so the waiting speak() resolves at once */
export interface Session { live: boolean; wake: (() => void) | null }

export interface TtsDeps {
  el: AudioEl | null;
  load: (text: string) => Promise<string | null>;
  device: DeviceVoice;
  log: ErrLog;
}

export function detach(el: AudioEl | null): void {
  if (el) { el.onended = null; el.onerror = null; }
}

const errName = (e: unknown) => (e && typeof e === "object" && "name" in e ? String(e.name) : "error");

/** "ended" or "failed"; a play() aborted by stop() never settles (the session's wake() ends the wait) */
export function playClip(el: AudioEl, url: string, rate: number, log: ErrLog): Promise<"ended" | "failed"> {
  return new Promise(res => {
    const done = (r: "ended" | "failed") => { detach(el); res(r); };
    el.onended = () => done("ended");
    el.onerror = () => done("failed");
    el.defaultPlaybackRate = rate;
    el.src = url;
    el.preservesPitch = true;                                  // slower, same intonation
    el.playbackRate = rate;
    let pr: Promise<void> | undefined;
    try { pr = el.play(); } catch (e) { log.log("tts_play_failed", errName(e)); done("failed"); return; }
    if (pr) pr.catch((e: unknown) => { if (errName(e) === "AbortError") return; log.log("tts_play_failed", errName(e)); done("failed"); });
  });
}

export function playOne(d: TtsDeps, s: Session, text: string, rate: number): Promise<boolean> {
  return new Promise<boolean>(resolve => {
    let settled = false, late = false;
    const finish = (ok: boolean) => { if (settled) return; settled = true; clearTimeout(timer); if (s.wake === stopped) s.wake = null; resolve(ok); };
    const stopped = () => finish(true);
    s.wake = stopped;
    const toDevice = () => { if (!s.live || settled) return; detach(d.el); void d.device(text, rate).then(finish); };
    const clip = d.load(text);
    const afterAll = (url: string | null) => {                 // no device voice either: a slow clip is better than silence
      if (!url || !d.el || !s.live || settled) { finish(false); return; }
      void playClip(d.el, url, rate, d.log).then(r => finish(r === "ended"));
    };
    const timer = setTimeout(() => {
      late = true;
      if (!s.live || settled) return;
      void d.device(text, rate).then(spoken => { if (spoken) finish(true); else void clip.then(afterAll); });
    }, TTS_WAIT);
    void clip.then(url => {
      clearTimeout(timer);
      if (late || !s.live) return;
      if (!url || !d.el) { toDevice(); return; }
      void playClip(d.el, url, rate, d.log).then(r => (r === "ended" ? finish(true) : toDevice()));
    });
  });
}
