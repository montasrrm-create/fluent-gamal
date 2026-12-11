import type { Api, ApiResult } from "../contracts";
import { createStore, memoryBackend } from "../storage/store";
import { browserTimers, createErrLog } from "./errlog";
import { loadQueue } from "./queue";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function setup(results: ApiResult<unknown>[] = [{ ok: true, status: 204, data: null }]) {
  const store = createStore(memoryBackend());
  const send = vi.fn(() => Promise.resolve(results.length > 1 ? results.shift()! : results[0]!));
  const api = { send, get: vi.fn(), blob: vi.fn() } as unknown as Api;
  const log = createErrLog({
    store, api, now: () => Date.UTC(2026, 11, 11), page: () => "https://site.test/lesson?id=2&key=ADMIN",
    version: "v9", random: () => 0.5, timers: browserTimers,
  });
  return { store, send, log };
}

test("an event has the old fields; repeats fold into n", () => {
  const { store, log } = setup();
  log.log("tts_failed", "voice down");
  log.log("tts_failed", "voice down");
  const q = loadQueue(store);
  expect(q).toHaveLength(1);
  expect(q[0]).toEqual({ k: expect.stringMatching(/\|tts_failed\|voice down$/), code: "tts_failed", msg: "voice down", stack: "",
    page: "/lesson?id=2", at: "2026-12-11T00:00:00.000Z", n: 2, dev: (0.5).toString(36).slice(2, 12), ver: "v9" });
});

test("noise is ignored, and one view stops at 25 different events", () => {
  const { store, log } = setup();
  log.log("js_error", "Script error.");
  for (let i = 0; i < 30; i++) log.log("js_error", `e${i}`);
  log.log("js_error", "e0");                                         // a repeat still folds
  const q = loadQueue(store);
  expect(q).toHaveLength(25);
  expect(q[0]!.n).toBe(2);
});

test("sends 3 s after the last log, retries 30 s later while events remain", async () => {
  const { store, send, log } = setup([{ ok: false, status: 503, error: "x" }, { ok: true, status: 204, data: null }]);
  log.log("a");
  await vi.advanceTimersByTimeAsync(2000);
  log.log("b");
  await vi.advanceTimersByTimeAsync(2999);
  expect(send).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(send).toHaveBeenCalledTimes(1);
  expect(loadQueue(store)).toHaveLength(2);
  await vi.advanceTimersByTimeAsync(30000);
  expect(send).toHaveBeenCalledTimes(2);
  expect(loadQueue(store)).toHaveLength(0);
  await vi.advanceTimersByTimeAsync(60000);
  expect(send).toHaveBeenCalledTimes(2);
});

test("offline: keeps the queue and does not schedule a retry; a flush in flight is not doubled", async () => {
  const off = setup([{ ok: false, status: 0, error: "offline" }]);
  off.log.log("a");
  await off.log.flush();
  await vi.advanceTimersByTimeAsync(120000);
  expect(off.send).toHaveBeenCalledTimes(2);                          // the manual flush + the 3 s debounce
  expect(loadQueue(off.store)).toHaveLength(1);
  const { send, log } = setup();
  log.log("a");
  await Promise.all([log.flush(), log.flush()]);
  expect(send).toHaveBeenCalledTimes(1);
});
