// Fallback: the device voice (speechSynthesis), preferring the natural/online English voices, a little faster than
// the clip rate (capped at 1). Never leaves the caller waiting: some Android/Chrome builds never start or never end.
import type { ErrLog } from "../contracts";
import { canSpeak, type SpeakWin } from "./canSpeak";
import type { SynthLike, UtteranceLike, VoiceLike } from "./win";

export const DEVICE_GUARD_MS = 4000;

export function pickVoice(all: VoiceLike[]): VoiceLike | null {
  const vs = all.filter(v => /^en/i.test(v.lang)), us = vs.filter(v => /en[-_]US/i.test(v.lang));
  return us.find(v => /natural/i.test(v.name)) ?? us.find(v => /online/i.test(v.name)) ?? vs.find(v => /natural|online/i.test(v.name))
    ?? us.find(v => /Google US English/i.test(v.name)) ?? us.find(v => /samantha|aria|jenny/i.test(v.name))
    ?? us[0] ?? vs.find(v => /en[-_]GB/i.test(v.lang)) ?? vs[0] ?? null;
}

export interface DeviceDeps extends SpeakWin { log: ErrLog }

/** false = it stayed silent */
export type DeviceVoice = (text: string, rate: number) => Promise<boolean>;

export function createDeviceVoice(d: DeviceDeps): DeviceVoice {
  const { synth, Utterance, log } = d;
  let voice: VoiceLike | null = null, trusted = true;          // trusted: choosing a voice by name works on this device
  const pick = () => { if (!trusted) return; try { voice = pickVoice(synth?.getVoices() ?? []); } catch { voice = null; } };
  if (synth) { pick(); synth.onvoiceschanged = pick; }

  /** one try; "silent" = it never started, or failed */
  const once = (say: { synth: SynthLike; Utterance: new (text: string) => UtteranceLike }, text: string, rate: number, chosen: VoiceLike | null) =>
    new Promise<"spoken" | "silent">(resolve => {
      let over = false, started = false;
      const end = (how: "spoken" | "silent") => { if (over) return; over = true; clearTimeout(guard); resolve(how); };
      const guard = setTimeout(() => { if (started) return; log.log("tts_device_silent", chosen?.name ?? "default voice"); end("silent"); }, DEVICE_GUARD_MS);
      const u = new say.Utterance(text);
      u.lang = "en-US"; u.rate = Math.min(1, rate + 0.05);
      if (chosen) u.voice = chosen;
      u.onstart = () => { started = true; };
      u.onend = () => end("spoken");
      u.onerror = e => {
        if (/interrupted|canceled/.test(e.error ?? "")) { end("spoken"); return; }
        log.log(`tts_device_${e.error ?? "error"}`, chosen?.name ?? "default voice");
        end("silent");
      };
      if (say.synth.paused) say.synth.resume();                // Chrome can come back from a background tab paused
      say.synth.speak(u);
    });

  return async (text, rate) => {
    if (!synth || !Utterance) { log.log("tts_no_device_voice", "no speechSynthesis"); return false; }
    if (!canSpeak(d)) { log.log("tts_no_device_voice", "no voice installed"); return false; }
    if (!voice) pick();
    try {
      if (await once({ synth, Utterance }, text, rate, voice) === "spoken") return true;
      if (!voice) return false;
      synth.cancel();                                          // some Android voices are listed but never speak: the phone's own default does
      voice = null; trusted = false;
      return await once({ synth, Utterance }, text, rate, null) === "spoken";
    } catch (e) {
      log.log("tts_device_error", e instanceof Error ? e.name : "error");
      return false;
    }
  };
}
