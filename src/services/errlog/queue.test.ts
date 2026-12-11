import { createStore, memoryBackend } from "../storage/store";
import type { QueuedEvent } from "./event";
import { deviceId, loadQueue, saveQueue } from "./queue";

const ev = (i: number): QueuedEvent => ({ k: `v|c|${i}`, code: "c", msg: String(i), stack: "", page: "/", at: "t", n: 1, dev: "d", ver: "" });

test("queue lives under fv-errq and keeps the newest 60", () => {
  const b = memoryBackend();
  const store = createStore(b);
  saveQueue(store, Array.from({ length: 70 }, (_, i) => ev(i)));
  const q = loadQueue(store);
  expect(q).toHaveLength(60);
  expect(q[0]!.msg).toBe("10");
  expect(JSON.parse(b.dump()["fv-errq"]!)).toHaveLength(60);
});

test("a broken queue reads as empty", () => {
  expect(loadQueue(createStore(memoryBackend({ "fv-errq": "{\"a\":1}" })))).toEqual([]);
  expect(loadQueue(createStore(memoryBackend({ "fv-errq": "not json" })))).toEqual([]);
});

test("device id is made once under fv-dev, nostore when storage refuses", () => {
  const store = createStore(memoryBackend());
  const id = deviceId(store, () => 0.123456789);
  expect(id).toBe((0.123456789).toString(36).slice(2, 12));
  expect(deviceId(store, () => 0.9)).toBe(id);
  expect(deviceId(createStore(null), () => 0.5)).toBe("nostore");
});
