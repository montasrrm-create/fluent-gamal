// The Audio service: speak() with the natural voice from /api/tts (device voice as the fallback), stop(), sfx().
// One sound at a time: every speak() first stops what is playing, and stop() silences the <audio> AND speechSynthesis.
import type { Api, Audio, ErrLog, SpeakOptions } from "../contracts";
import { createLoader } from "./loader";
import { createSfx } from "./sfx";
import { ttsSplit } from "./text";
import { detach, playOne, type Session } from "./tts";
import { unlock } from "./unlock";
import { createDeviceVoice } from "./voice";
import { createWarmer } from "./warm";
import type { AudioWin } from "./win";

export interface AudioDeps {
  api: Api;
  log: ErrLog;
  /** false = the learner turned feedback sounds off */
  soundOn: () => boolean;
  /** the playback rate for what a screen asked (services/audio/speed.ts applies the learner's own speed) */
  rate: (asked: number | undefined) => number;
  win: AudioWin;
  now?: () => number;
}

export function createAudio(d: AudioDeps): Audio {
  const { win, log } = d;
  const el = win.newAudio ? win.newAudio() : null;
  if (el) el.preload = "auto";
  const loader = createLoader({ api: d.api, log, urls: win.urls, now: d.now ?? Date.now });
  const load = (t: string) => (el ? loader.load(t) : Promise.resolve(null));
  const device = createDeviceVoice({ synth: win.synth, Utterance: win.Utterance, needsVoiceList: win.needsVoiceList, log });
  const sfx = createSfx({ AudioContext: win.AudioContext, soundOn: d.soundOn, log });
  let session: Session = { live: false, wake: null };
  const warm = createWarmer(load, () => el !== null && !win.saveData);
  win.onFirstTap?.(() => unlock(el, win));

  function stop(): void {
    session.live = false;
    const wake = session.wake;
    session.wake = null;
    wake?.();
    detach(el);
    try { el?.pause(); } catch { /* nothing playing */ }
    try { win.synth?.cancel(); } catch { /* no device voice */ }
  }

  async function speak(text: string, opts?: SpeakOptions): Promise<boolean> {
    stop();
    let heard = false;
    const s: Session = (session = { live: true, wake: null });
    const rate = d.rate(opts?.rate), list = ttsSplit(text);
    for (let i = 0; i < list.length && s.live; i++) {
      const next = list[i + 1];
      if (next) void load(next);                           // the next sentence downloads while this one plays
      heard = await playOne({ el, load, device, log }, s, list[i] ?? "", rate) || heard;
    }
    const stopped = !s.live;                               // the learner moved on: not a silent phone
    s.live = false;
    return heard || stopped || list.length === 0;
  }

  return { speak, stop, sfx, warm, canSpeak: el !== null || win.synth !== undefined };
}
