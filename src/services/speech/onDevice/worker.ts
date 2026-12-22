// The small listening engine (Moonshine tiny, MIT), running on the learner's own device in a background thread.
// Free, no account, nothing leaves the phone. Downloaded once; the browser keeps the files ("transformers-cache").
import { env, pipeline, type AutomaticSpeechRecognitionPipeline, type ProgressInfo } from "@huggingface/transformers";
import type { FromEar, ToEar } from "./messages";

const MODEL = "onnx-community/moonshine-tiny-ONNX", REVISION = "a6da1241cd305dcd64eab1edbd615f2bb9aabb95";   // pinned: what was tested is what runs
env.allowLocalModels = false;

const tell = (m: FromEar) => { postMessage(m); };
/** the big files, by name: how much of each has arrived */
const parts = new Map<string, { loaded: number; total: number }>();
function onProgress(p: ProgressInfo): void {
  if (p.status !== "progress" || !p.file.endsWith(".onnx")) return;
  parts.set(p.file, { loaded: p.loaded, total: p.total });
  const all = [...parts.values()], total = all.reduce((n, x) => n + x.total, 0);
  if (parts.size > 1 && total) tell({ kind: "progress", share: all.reduce((n, x) => n + x.loaded, 0) / total });
}

let engine: Promise<AutomaticSpeechRecognitionPipeline> | null = null;
const load = () => (engine ??= pipeline("automatic-speech-recognition", MODEL, { dtype: "q8", device: "wasm", revision: REVISION, progress_callback: onProgress })
  .catch((e: unknown) => { engine = null; throw e; }));

async function answer(m: ToEar): Promise<FromEar> {
  try {
    const listen = await load();
    if (m.kind === "load") return { kind: "done", id: m.id, text: "" };
    const out = await listen(m.samples);
    return { kind: "done", id: m.id, text: (Array.isArray(out) ? out[0]?.text : out.text) ?? "" };
  } catch (e) { return { kind: "failed", id: m.id, why: e instanceof Error ? e.message : "error" }; }
}
addEventListener("message", (e: MessageEvent<ToEar>) => { void answer(e.data).then(tell); });
