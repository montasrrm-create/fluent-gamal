import { KILL_MS, NO_START_MS, QUIET_MS, recognize, SILENT_MS } from "./recognition";
import { FakeRec, fakeLog } from "./fakes";

beforeEach(() => { FakeRec.reset(); vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

const start = (maxMs = 30000) => { const log = fakeLog(); const s = recognize(FakeRec, maxMs, log); return { s, log, r: FakeRec.last }; };

test("one English utterance: settings, words, then the engine ends", async () => {
  const { s, r } = start();
  expect([r.lang, r.interimResults, r.continuous, r.maxAlternatives, r.started]).toEqual(["en-US", true, false, 1, 1]);
  r.begin(); r.say(["I am", true], ["going", false]); r.end();
  expect(await s.result).toEqual({ ok: true, text: "I am going" });
  expect(r.onend).toBeNull();
});

test("browser errors become ListenErrors and are logged", async () => {
  const a = start(); a.r.fail("not-allowed");
  expect(await a.s.result).toEqual({ ok: false, error: "denied" });
  expect(a.log.codes).toEqual(["mic_denied"]);
  const b = start(); b.r.fail("network");
  expect(await b.s.result).toEqual({ ok: false, error: "network" });
  const c = start(); c.r.fail("no-speech");
  expect(await c.s.result).toEqual({ ok: false, error: "no-speech" });
  const d = start(); d.r.say(["hi", false]); d.r.fail("no-speech");
  expect(await d.s.result).toEqual({ ok: true, text: "hi" });
});

test("ended with no words = no-speech; start() throwing = unsupported", async () => {
  const a = start(); a.r.begin(); a.r.end();
  expect(await a.s.result).toEqual({ ok: false, error: "no-speech" });
  FakeRec.failStart = true;
  expect(await start().s.result).toEqual({ ok: false, error: "unsupported" });
});

test("safety nets: never started, silent after start, maxMs reached", async () => {
  const a = start();
  vi.advanceTimersByTime(NO_START_MS);
  expect(await a.s.result).toEqual({ ok: false, error: "no-mic" });
  expect(a.r.aborted).toBe(1);

  const b = start(60000); b.r.begin();
  vi.advanceTimersByTime(SILENT_MS);
  expect(await b.s.result).toEqual({ ok: false, error: "no-speech" });

  const c = start(5000); c.r.begin(); c.r.say(["hello there", false]);
  vi.advanceTimersByTime(5000);
  expect(c.r.stopped).toBe(1);
  vi.advanceTimersByTime(KILL_MS);
  expect(await c.s.result).toEqual({ ok: true, text: "hello there" });
});

test("stop() keeps the words when the engine ends; abort() drops them", async () => {
  const a = start(); a.r.begin(); a.r.say(["yes", true]);
  a.s.stop(); a.r.end();
  expect(await a.s.result).toEqual({ ok: true, text: "yes" });
  const b = start(); b.r.begin(); b.r.say(["no", true]);
  b.s.abort();
  expect(await b.s.result).toEqual({ ok: false, error: "aborted" });
});

test("the engine has the words but never ends: finished QUIET_MS after the last NEW word", async () => {
  const { s, r } = start(); r.begin(); r.say(["I look", false]);
  vi.advanceTimersByTime(QUIET_MS - 1); r.say(["I look up", false]);       // still talking: the wait starts again
  vi.advanceTimersByTime(QUIET_MS - 1); expect(r.stopped).toBe(0);
  r.say(["I look up", true]); vi.advanceTimersByTime(1);                    // the same words again are not talking
  expect(r.stopped).toBe(1);
  r.end();
  expect(await s.result).toEqual({ ok: true, text: "I look up" });
});
