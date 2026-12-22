// The composition root: builds every real service ONCE, from the browser's own objects, for the whole app.
// The only file that knows the real globals; every service below received what it needs from here.
// A page imports `services` and nothing else from this layer's wiring.
import type { Api, Audio, Auth, ErrLog, Speech, Store, Sync } from "./contracts";
import { browserBackend, createStore } from "./storage/store";
import { createApi } from "./api/api";
import { browserTimers, createErrLog } from "./errlog/errlog";
import { listen, PAGES } from "./errlog/listen";
import { createAudio } from "./audio/audio";
import type { AudioWin } from "./audio/win";
import { createSpeech } from "./speech/speech";
import type { SpeechWin } from "./speech/win";
import { createProgress, type Progress } from "./progress/progress";
import { createAuth } from "./auth/auth";
import { createSync } from "./sync/sync";
import { createContent, type Content } from "./content/content";

export interface Services { store: Store; api: Api; log: ErrLog; audio: Audio; speech: Speech; progress: Progress; auth: Auth; sync: Sync; content: Content }

/** fn on pagehide and when the tab is hidden (a phone may kill a hidden tab without pagehide) → stop */
function onPageHide(fn: () => void): () => void {
  const hidden = () => { if (document.visibilityState === "hidden") fn(); };
  addEventListener("pagehide", fn);
  document.addEventListener("visibilitychange", hidden);
  return () => { removeEventListener("pagehide", fn); document.removeEventListener("visibilitychange", hidden); };
}

const every = (fn: () => void, ms: number) => { const id = setInterval(fn, ms); return () => clearInterval(id); };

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
  // the token comes from auth, which needs the log, which needs the api: `auth` is read when a request is made
  let auth: Auth | null = null;
  const api = createApi({ fetch: (u, i) => fetch(u, i), token: () => auth?.token() ?? Promise.resolve(null), online: () => navigator.onLine !== false });
  const log = createErrLog({ store, api, now: Date.now, page: () => location.href, version, random: Math.random, timers: browserTimers });
  // the old pages, plus the rebuild's pages as Vite serves them in development (/src/pages/<name>/index.html);
  // the layout guard watches every component of the new app (each root carries data-src)
  const pages = new RegExp(`${PAGES.source}|^/src/pages/[a-z]+/(index\\.html)?$`);
  listen(window, log, browserTimers, { pages, overflowSelector: "[data-src], [data-src] *" });
  auth = createAuth({ store, log, hostname: location.hostname });
  const progress = createProgress({ store, now: Date.now });
  const sync = createSync({ auth, api, progress, log, timers: { every }, onPageHide });
  const audio = createAudio({ api, log, soundOn: () => progress.get().sound !== false, win: audioWin() });
  const speech = createSpeech({ log, win: speechWin() });
  const content = createContent({ api });
  return { store, api, log, audio, speech, progress, auth, sync, content };
}
