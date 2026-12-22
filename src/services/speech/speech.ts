// The Speech service: the learner says one English utterance, we get the text. First the browser's own engine; when it
// is missing or does not work here, a recording goes to the engine on this device (onDevice/, free, downloaded once when
// the learner agrees), or to the server if it offers that.
// One session at a time; never throws; every failure keeps its real reason, so the learner is told what to do.
import type { ErrLog, ListenError, ListenResult, Speech } from "../contracts";
import { engineFailed } from "./errors";
import { recognize } from "./recognition";
import type { Ear } from "./onDevice/ear";
import { record, type MicWin } from "./recorder";
import type { SpeechWin } from "./win";

export const DEFAULT_MAX_MS = 30000;

/** turns a recording into text; which company does it is the server's business */
export interface Transcriber {
  ready(): Promise<boolean>;
  transcribe(blob: Blob): Promise<{ text: string } | { error: ListenError }>;
}

export interface SpeechDeps {
  log: ErrLog;
  win: SpeechWin;
  mic?: MicWin | undefined;
  server?: Transcriber | undefined;
  /** the engine that can run on this device; missing = this browser cannot run it */
  ear?: Ear | undefined;
  online?: () => boolean;
  /** the learner already allowed the microphone: then a refusal comes from the engine, not from them */
  micAllowed?: () => Promise<boolean>;
}

interface Running { stop(): void; abort(): void }

export function createSpeech(d: SpeechDeps): Speech {
  const Ctor = d.win.SpeechRecognition, { mic, server, ear, log } = d;
  let current: Running | null = null, engineBroken = !Ctor;

  /** who can turn a recording into text now? */
  const transcriber = async (): Promise<Transcriber | undefined> => {
    for (const t of [ear, server]) if (t && await t.ready()) return t;
    return undefined;
  };

  async function viaRecording(maxMs: number, why: ListenError, onOpen: () => void): Promise<ListenResult> {
    const by = mic && await transcriber();
    if (!mic || !by) return { ok: false, error: mic && ear && d.online?.() !== false ? "download" : why };
    engineBroken = true;                                       // from now on straight to what works here
    const r = record(mic, maxMs, onOpen);
    current = r;
    const got = await r.result;
    if ("error" in got) { log.log(`mic_rec_${got.error}`, "recording"); return { ok: false, error: got.error }; }
    const said = await by.transcribe(got.blob);
    if ("error" in said) { log.log(`mic_stt_${said.error}`, "transcription"); return { ok: false, error: said.error }; }
    return said.text.trim() ? { ok: true, text: said.text.trim() } : { ok: false, error: "no-speech" };
  }

  async function viaEngine(maxMs: number, onOpen: () => void): Promise<ListenResult> {
    if (!Ctor) return { ok: false, error: "unsupported" };
    const s = recognize(Ctor, maxMs, log, onOpen);
    current = s;
    const res = await s.result;
    if (!res.ok && res.error === "denied" && await d.micAllowed?.()) return { ok: false, error: "unsupported" };
    return res;
  }

  async function listen(opts?: { maxMs?: number; onOpen?: () => void }): Promise<ListenResult> {
    const maxMs = opts?.maxMs ?? DEFAULT_MAX_MS, onOpen = opts?.onOpen ?? (() => undefined);
    current?.abort();
    const res: ListenResult = engineBroken ? { ok: false, error: "unsupported" } : await viaEngine(maxMs, onOpen);
    return !res.ok && engineFailed(res.error) ? viaRecording(maxMs, res.error, onOpen) : res;
  }

  return {
    supported: !!Ctor || !!(mic && (server || ear)),
    listen: opts => listen(opts).catch((e: unknown) => {
      log.log("mic_failed", e instanceof Error ? e.name : "error");
      return { ok: false, error: "unsupported" } as const;
    }),
    stop: () => current?.stop(),
    prepare: onProgress => ear?.prepare(onProgress) ?? Promise.resolve(false),
  };
}
