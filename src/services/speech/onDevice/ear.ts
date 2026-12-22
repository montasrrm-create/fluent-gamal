// Turns a recording into text on the learner's own device. Used only where the browser has no working engine of its own.
// The learner agrees to the download first (prepare); until then ready() is false and nothing is fetched.
import type { ErrLog, Store } from "../../contracts";
import type { Transcriber } from "../speech";
import type { FromEar, ToEar } from "./messages";

export const READY_KEY = "fluent_ear", HEAR_MS = 45_000, LOAD_MS = 10 * 60_000;

export interface EarWorker { postMessage(m: ToEar): void; onmessage: ((e: { data: FromEar }) => void) | null; onerror: ((e: unknown) => void) | null; terminate(): void }
export interface EarDeps { store: Store; log: ErrLog; worker: () => EarWorker; samples: (blob: Blob) => Promise<Float32Array> }
export interface Ear extends Transcriber {
  /** fetch the engine and start it; share = 0…1 of the download. false = it did not work */
  prepare(onProgress: (share: number) => void): Promise<boolean>;
}
type Job = (m: FromEar) => void;

export function createEar({ store, log, worker, samples }: EarDeps): Ear {
  let thread: EarWorker | null = null, last = 0, progress: (share: number) => void = () => undefined;
  const jobs = new Map<number, Job>();
  /** the thread died, or takes too long: everyone waiting is told, and the next request starts a new one */
  const drop = (why: string) => { thread?.terminate(); thread = null; for (const [id, job] of [...jobs]) job({ kind: "failed", id, why }); };
  const open = (): EarWorker => {
    if (thread) return thread;
    const t = worker();
    t.onmessage = ({ data }) => { if (data.kind === "progress") progress(data.share); else jobs.get(data.id)?.(data); };
    t.onerror = () => { drop("thread error"); };
    return (thread = t);
  };
  const ask = (m: (id: number) => ToEar, ms: number) => new Promise<{ text: string } | null>(resolve => {
    const id = ++last, timer = setTimeout(() => { drop("too slow"); }, ms);
    jobs.set(id, got => {
      clearTimeout(timer); jobs.delete(id);
      if (got.kind === "failed") log.log("mic_ear_failed", got.why.slice(0, 200));
      resolve(got.kind === "done" ? { text: got.text } : null);
    });
    try { open().postMessage(m(id)); } catch { drop("thread did not start"); }
  });
  return {
    ready: () => Promise.resolve(store.read(READY_KEY) === 1),
    async prepare(onProgress) {
      progress = onProgress;
      const ok = await ask(id => ({ kind: "load", id }), LOAD_MS) !== null;
      if (ok) store.write(READY_KEY, 1);
      return ok;
    },
    async transcribe(blob) {
      let sound: Float32Array;
      try { sound = await samples(blob); } catch { log.log("mic_ear_decode", blob.type); return { error: "server" }; }
      return await ask(id => ({ kind: "hear", id, samples: sound }), HEAR_MS) ?? { error: "server" };
    },
  };
}
