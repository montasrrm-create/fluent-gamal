import type { Api, ApiResult } from "../contracts";
import { createStore, memoryBackend } from "../storage/store";
import type { QueuedEvent } from "./event";
import { loadQueue, saveQueue } from "./queue";
import { sendBatch } from "./send";

const ev = (i: number): QueuedEvent => ({ k: `v|c|${i}`, code: "c", msg: String(i), stack: "", page: "/", at: "t", n: 1, dev: "d", ver: "" });

function setup(result: ApiResult<unknown>, count = 30) {
  const store = createStore(memoryBackend());
  saveQueue(store, Array.from({ length: count }, (_, i) => ev(i)));
  const send = vi.fn(() => Promise.resolve(result));
  const api = { send, get: vi.fn(), blob: vi.fn() } as unknown as Api;
  return { store, api, send };
}

test("POSTs the oldest 25 without the fold key, keepalive, and drops them when taken", async () => {
  const { store, api, send } = setup({ ok: true, status: 204, data: null });
  expect(await sendBatch(api, store)).toBe("sent");
  const [method, path, body, opts] = send.mock.calls[0] as unknown[];
  expect([method, path, opts]).toEqual(["POST", "/api/log", { keepalive: true }]);
  const events = (body as { events: Record<string, unknown>[] }).events;
  expect(events).toHaveLength(25);
  expect(events[0]).not.toHaveProperty("k");
  expect(loadQueue(store).map(e => e.msg)).toEqual(["25", "26", "27", "28", "29"]);
});

test.each([400, 413])("drops the batch on %i (the server will never take it)", async status => {
  const { store, api } = setup({ ok: false, status, error: "bad" });
  expect(await sendBatch(api, store)).toBe("sent");
  expect(loadQueue(store)).toHaveLength(5);
});

test("keeps the queue on 5xx and network errors; offline and empty are told apart", async () => {
  for (const r of [{ ok: false, status: 500, error: "http_500" }, { ok: false, status: 0, error: "network" }] as const) {
    const { store, api } = setup(r);
    expect(await sendBatch(api, store)).toBe("kept");
    expect(loadQueue(store)).toHaveLength(30);
  }
  const off = setup({ ok: false, status: 0, error: "offline" });
  expect(await sendBatch(off.api, off.store)).toBe("offline");
  const none = setup({ ok: true, status: 204, data: null }, 0);
  expect(await sendBatch(none.api, none.store)).toBe("empty");
  expect(none.send).not.toHaveBeenCalled();
});
