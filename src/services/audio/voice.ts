// Fallback: the device voice (speechSynthesis), preferring the natural/online English voices, a little faster than
// the clip rate (capped at 1). Never leaves the caller waiting: some Android/Chrome builds never start or never end.
import type { ErrLog } from "../contracts";
import type { SynthLike, UtteranceLike, VoiceLike } from "./win";

export const DEVICE_GUARD_MS = 4000;

export function pickVoice(all: VoiceLike[]): VoiceLike | null {
  const vs = all.filter(v => /^en/i.test(v.lang)), us = vs.filter(v => /en[-_]US/i.test(v.lang));
  return us.find(v => /natural/i.test(v.name)) ?? us.find(v => /online/i.test(v.name)) ?? vs.find(v => /natural|online/i.test(v.name))
    ?? us.find(v => /Google US English/i.test(v.name)) ?? us.find(v => /samantha|aria|jenny/i.test(v.name))
    ?? us[0] ?? vs.find(v => /en[-_]GB/i.test(v.lang)) ?? vs[0] ?? null;
}

export interface DeviceDeps {
  synth?: SynthLike;
  Utterance?: new (text: string) => UtteranceLike;
  log: ErrLog;
}

export type DeviceVoice = (text: string, rate: number) => Promise<void>;

export function createDeviceVoice(d: DeviceDeps): DeviceVoice {
  const { synth, Utterance, log } = d;
  let voice: VoiceLike | null = null;
  const pick = () => { try { voice = pickVoice(synth?.getVoices() ?? []); } catch { voice = null; } };
  if (synth) { pick(); synth.onvoiceschanged = pick; }
  const who = () => (voice ? voice.name : "no English voice");

  return (text, rate) => new Promise<void>(resolve => {
    if (!synth || !Utterance) { log.log("tts_no_device_voice", "no speechSynthesis"); resolve(); return; }
    if (!voice) pick();
    let over = false, started = false;
    const end = () => { if (over) return; over = true; clearTimeout(guard); resolve(); };
    const guard = setTimeout(() => { if (started) return; log.log("tts_device_silent", who()); end(); }, DEVICE_GUARD_MS);
    try {
      const u = new Utterance(text);
      u.lang = "en-US"; u.rate = Math.min(1, rate + 0.05); u.voice = voice;
      u.onstart = () => { started = true; };
      u.onend = end;
      u.onerror = e => { if (!/interrupted|canceled/.test(e.error ?? "")) log.log(`tts_device_${e.error ?? "error"}`, who()); end(); };
      if (synth.paused) synth.resume();                       // Chrome can come back from a background tab paused
      synth.speak(u);
    } catch (e) {
      log.log("tts_device_error", e instanceof Error ? e.name : "error");
      end();
    }
  });
}
