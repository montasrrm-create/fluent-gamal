// The composition root: builds every real service ONCE, from the browser's own objects, for the whole app.
// The only file that knows the real globals; every service below received what it needs from here.
// A page imports `services` and nothing else from this layer's wiring.
import type { Api, Audio, ErrLog, Speech, Store } from "./contracts";
import { browserBackend, createStore } from "./storage/store";
import { createApi } from "./api/api";
import { browserTimers, createErrLog } from "./errlog/errlog";
import { listen, PAGES } from "./errlog/listen";
import { createAudio } from "./audio/audio";
import type { AudioWin } from "./audio/win";
import { createSpeech } from "./speech/speech";
import type { SpeechWin } from "./speech/win";
import { createProgress, type Progress } from "./progress/progress";

export interface Services { store: Store; api: Api; log: ErrLog; audio: Audio; speech: Speech; progress: Progress }

/** the sign-in token; replaced by the auth service when it lands (guests until then) */
const guestToken = () => Promise.resolve(null);

function audioWin(): AudioWin {
  const w = globalThis as unknown as Partial<{ speechSynthesis: AudioWin["synth"]; SpeechSynthesisUtterance: AudioWin["Utterance"]; AudioContext: AudioWin["AudioContext"]; webkitAudioContext: AudioWin["AudioContext"] }>;
  return {
    newAudio: typeof Audio === "undefined" ? undefined : () => new Audio(),
    synth: w.speechSynthesis,
    Utterance: w.SpeechSynthesisUtterance,
    AudioContext: w.AudioContext ?? w.webkitAudioContext,
    urls: { create: b => URL.createObjectURL(b), revoke: u => URL.revokeObjectURL(u) },
    onFirstTap: fn => addEventListener("pointerdown", fn, { once: true, capture: true }),
  };
}

function speechWin(): SpeechWin {
  const w = globalThis as unknown as Partial<Record<"SpeechRecognition" | "webkitSpeechRecognition", SpeechWin["SpeechRecognition"]>>;
  return { SpeechRecognition: w.SpeechRecognition ?? w.webkitSpeechRecognition };
}

export function createServices(version: string): Services {
  const store = createStore(browserBackend());
  const api = createApi({ fetch: (u, i) => fetch(u, i), token: guestToken, online: () => navigator.onLine !== false });
  const log = createErrLog({ store, api, now: Date.now, page: () => location.href, version, random: Math.random, timers: browserTimers });
  // the old pages, plus the rebuild's pages as Vite serves them in development (/src/pages/<name>/index.html);
  // the layout guard watches every component of the new app (each root carries data-src)
  const pages = new RegExp(`${PAGES.source}|^/src/pages/[a-z]+/(index\\.html)?$`);
  listen(window, log, browserTimers, { pages, overflowSelector: "[data-src], [data-src] *" });
  const progress = createProgress({ store, now: Date.now });
  const audio = createAudio({ api, log, soundOn: () => progress.get().sound !== false, win: audioWin() });
  const speech = createSpeech({ log, win: speechWin() });
  return { store, api, log, audio, speech, progress };
}
