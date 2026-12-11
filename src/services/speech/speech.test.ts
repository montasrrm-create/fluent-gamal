import { createSpeech } from "./speech";
import { FakeRec, fakeLog } from "./fakes";

beforeEach(() => FakeRec.reset());
const flush = () => new Promise(r => setTimeout(r, 0));

test("no engine and no fallback: unsupported", async () => {
  const sp = createSpeech({ log: fakeLog(), win: {} });
  expect(sp.supported).toBe(false);
  expect(await sp.listen()).toEqual({ ok: false, error: "unsupported" });
  expect(() => sp.stop()).not.toThrow();
});

test("listens with the browser engine; stop() finishes with what was heard", async () => {
  const sp = createSpeech({ log: fakeLog(), win: { SpeechRecognition: FakeRec } });
  expect(sp.supported).toBe(true);
  const p = sp.listen();
  const r = FakeRec.last;
  r.begin(); r.say(["good morning", true]);
  sp.stop(); r.end();
  expect(await p).toEqual({ ok: true, text: "good morning" });
});

test("a new listen() aborts the running one", async () => {
  const sp = createSpeech({ log: fakeLog(), win: { SpeechRecognition: FakeRec } });
  const first = sp.listen();
  const second = sp.listen();
  expect(await first).toEqual({ ok: false, error: "aborted" });
  FakeRec.last.say(["two", true]); FakeRec.last.end();
  expect(await second).toEqual({ ok: true, text: "two" });
});

test("the pluggable server path: used only when the engine is missing or unavailable", async () => {
  const record = vi.fn(async () => new Blob(["x"])), fallback = vi.fn(async () => " hello ");
  const noEngine = createSpeech({ log: fakeLog(), win: {}, record, fallback });
  expect(noEngine.supported).toBe(true);
  expect(await noEngine.listen({ maxMs: 9000 })).toEqual({ ok: true, text: "hello" });
  expect(record).toHaveBeenCalledWith(9000);

  const sp = createSpeech({ log: fakeLog(), win: { SpeechRecognition: FakeRec }, record, fallback });
  const p = sp.listen();
  FakeRec.last.fail("service-not-allowed");
  expect(await p).toEqual({ ok: true, text: "hello" });
  const q = sp.listen();
  FakeRec.last.fail("not-allowed");
  expect(await q).toEqual({ ok: false, error: "denied" });
  expect(fallback).toHaveBeenCalledTimes(2);
});

test("server path failures never throw", async () => {
  const log = fakeLog();
  const none = createSpeech({ log, win: {}, record: async () => null, fallback: async () => "x" });
  expect(await none.listen()).toEqual({ ok: false, error: "no-mic" });
  const down = createSpeech({ log, win: {}, record: async () => new Blob(["x"]), fallback: async () => null });
  expect(await down.listen()).toEqual({ ok: false, error: "network" });
  const boom = createSpeech({ log, win: {}, record: async () => { throw new Error("x"); }, fallback: async () => "x" });
  expect(await boom.listen()).toEqual({ ok: false, error: "network" });
  await flush();
  expect(log.codes).toEqual(["mic_rec_failed"]);
});
