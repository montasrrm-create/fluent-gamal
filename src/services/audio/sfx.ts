// Short feedback sounds made by WebAudio oscillators (no files to download). Silent when soundOn() is false.
// One AudioContext, made on first use (a browser keeps one made outside a tap paused, so it is resumed each time).
import type { ErrLog } from "../contracts";
import type { ToneCtx } from "./win";

export type SfxName = "right" | "wrong" | "done" | "combo";

interface Note { hz: number; at: number; dur: number; type: OscillatorType }

export const SFX_NOTES: Record<SfxName, Note[]> = {
  right: [{ hz: 660, at: 0, dur: 0.09, type: "sine" }, { hz: 880, at: 0.08, dur: 0.12, type: "sine" }],
  wrong: [{ hz: 240, at: 0, dur: 0.12, type: "triangle" }, { hz: 180, at: 0.1, dur: 0.16, type: "triangle" }],
  combo: [{ hz: 660, at: 0, dur: 0.07, type: "sine" }, { hz: 880, at: 0.06, dur: 0.07, type: "sine" }, { hz: 1175, at: 0.12, dur: 0.14, type: "sine" }],
  done: [{ hz: 523, at: 0, dur: 0.1, type: "sine" }, { hz: 659, at: 0.09, dur: 0.1, type: "sine" }, { hz: 784, at: 0.18, dur: 0.2, type: "sine" }],
};
const VOLUME = 0.12;

export interface SfxDeps {
  AudioContext?: new () => ToneCtx;
  soundOn: () => boolean;
  log: ErrLog;
}

function tone(ctx: ToneCtx, n: Note): void {
  const t = ctx.currentTime + n.at, osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = n.type;
  osc.frequency.setValueAtTime(n.hz, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(VOLUME, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + n.dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + n.dur + 0.02);
}

export function createSfx(d: SfxDeps): (name: SfxName) => void {
  let ctx: ToneCtx | null = null, broken = false;
  return name => {
    if (broken || !d.AudioContext || !d.soundOn()) return;
    try {
      ctx ??= new d.AudioContext();
      if (ctx.state !== "running") void ctx.resume().catch(() => undefined);
      for (const n of SFX_NOTES[name]) tone(ctx, n);
    } catch (e) {
      broken = true;                                        // logged once; feedback sounds are never worth an error loop
      d.log.log("sfx_failed", e instanceof Error ? e.name : "error");
    }
  };
}
