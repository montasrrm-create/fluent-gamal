import type { Store } from "../../contracts";
import { fakeLog } from "../fakes";
import { createEar, HEAR_MS, READY_KEY, type EarWorker } from "./ear";
import type { FromEar, ToEar } from "./messages";

const memory = () => { const m = new Map<string, unknown>(); return { m, store: { read: (k: string) => m.get(k) ?? null, write: (k: string, v: unknown) => { m.set(k, v); }, remove: (k: string) => { m.delete(k); } } as unknown as Store }; };
function setup(reply: (m: ToEar) => FromEar[]) {
  const { m, store } = memory(), threads: { ended: boolean }[] = [], log = fakeLog();
  const worker = () => {
    const t = { ended: false, onmessage: null, onerror: null, terminate() { t.ended = true; }, postMessage(q: ToEar) { reply(q).forEach(data => t.onmessage?.({ data })); } } as EarWorker & { ended: boolean };
    threads.push(t); return t;
  };
  return { m, log, threads, ear: createEar({ store, log, worker, samples: b => b.size ? Promise.resolve(new Float32Array(3)) : Promise.reject(new Error("bad")) }) };
}
const blob = new Blob(["x"]);

test("ready only after the learner fetched it; progress is passed on", async () => {
  const { ear, m } = setup(q => [{ kind: "progress", share: 0.5 }, { kind: "done", id: q.id, text: "" }]), seen: number[] = [];
  expect(await ear.ready()).toBe(false);
  expect(await ear.prepare(s => seen.push(s))).toBe(true);
  expect([seen, m.get(READY_KEY), await ear.ready()]).toEqual([[0.5], 1, true]);
});
test("a failed download is not remembered as ready", async () => {
  const { ear, log } = setup(q => [{ kind: "failed", id: q.id, why: "no net" }]);
  expect(await ear.prepare(() => undefined)).toBe(false);
  expect(await ear.ready()).toBe(false);
  expect(log.codes).toEqual(["mic_ear_failed"]);
});
test("a recording becomes text; one that cannot be decoded is an error, not a crash", async () => {
  const { ear } = setup(q => [{ kind: "done", id: q.id, text: "Don't give up." }]);
  expect(await ear.transcribe(blob)).toEqual({ text: "Don't give up." });
  expect(await ear.transcribe(new Blob([]))).toEqual({ error: "server" });
});
test("a thread that never answers is replaced", async () => {
  vi.useFakeTimers();
  const { ear, threads } = setup(() => []), first = ear.transcribe(blob);
  await vi.advanceTimersByTimeAsync(HEAR_MS);
  expect(await first).toEqual({ error: "server" });
  expect(threads[0]?.ended).toBe(true);
  void ear.transcribe(blob); await vi.advanceTimersByTimeAsync(1);
  expect(threads.length).toBe(2);
  vi.useRealTimers();
});
