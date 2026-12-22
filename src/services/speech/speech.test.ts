import type { MediaRecorderLike, MicWin } from "./recorder";
import type { Ear } from "./onDevice/ear";
import { createSpeech, type Transcriber } from "./speech";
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

const track = { stop: () => undefined };
/** a microphone whose recording ends at once; `fail` = getUserMedia's error name */
const mic = (fail?: string): MicWin => ({
  open: () => (fail ? Promise.reject(Object.assign(new Error("x"), { name: fail })) : Promise.resolve({ getTracks: () => [track] })),
  recorder: () => {
    const r: MediaRecorderLike = { mimeType: "audio/webm", ondataavailable: null, onstop: null, start: () => setTimeout(() => { r.ondataavailable?.({ data: new Blob(["x"]) }); r.onstop?.(); }), stop: () => undefined };
    return r;
  },
  meter: () => null,
});
const server = (answer: Awaited<ReturnType<Transcriber["transcribe"]>>, on = true): Transcriber => ({ ready: () => Promise.resolve(on), transcribe: vi.fn(() => Promise.resolve(answer)) });

test("no engine, or an engine that does not work here → a recording goes to the server", async () => {
  const s = server({ text: " hello " });
  const none = createSpeech({ log: fakeLog(), win: {}, mic: mic(), server: s });
  expect(none.supported).toBe(true);
  expect(await none.listen()).toEqual({ ok: true, text: "hello" });
  const sp = createSpeech({ log: fakeLog(), win: { SpeechRecognition: FakeRec }, mic: mic(), server: s });
  const p = sp.listen(); FakeRec.last.fail("service-not-allowed");
  expect(await p).toEqual({ ok: true, text: "hello" });
  const again = createSpeech({ log: fakeLog(), win: { SpeechRecognition: FakeRec }, mic: mic(), server: s });
  const q = again.listen(); FakeRec.last.fail("not-allowed");
  expect(await q).toEqual({ ok: false, error: "denied" });
  expect(s.transcribe).toHaveBeenCalledTimes(2);
});

test("refused although the microphone is allowed = the engine is missing, not the learner's choice", async () => {
  const sp = createSpeech({ log: fakeLog(), win: { SpeechRecognition: FakeRec }, micAllowed: () => Promise.resolve(true) });
  const p = sp.listen(); FakeRec.last.fail("not-allowed");
  expect(await p).toEqual({ ok: false, error: "unsupported" });
});

test("the server does not offer it now → nobody is asked to speak for nothing", async () => {
  const s = server({ text: "x" }, false);
  expect(await createSpeech({ log: fakeLog(), win: {}, mic: mic(), server: s }).listen()).toEqual({ ok: false, error: "unsupported" });
  expect(s.transcribe).not.toHaveBeenCalled();
});

test("every failure of the recording keeps its reason and is logged", async () => {
  const log = fakeLog();
  expect(await createSpeech({ log, win: {}, mic: mic("NotAllowedError"), server: server({ text: "x" }) }).listen()).toEqual({ ok: false, error: "denied" });
  expect(await createSpeech({ log, win: {}, mic: mic(), server: server({ error: "server" }) }).listen()).toEqual({ ok: false, error: "server" });
  expect(await createSpeech({ log, win: {}, mic: mic(), server: server({ text: " " }) }).listen()).toEqual({ ok: false, error: "no-speech" });
  await flush();
  expect(log.codes).toEqual(["mic_rec_denied", "mic_stt_server"]);
});

const earWith = (ready: boolean, text = "from the device"): Ear => ({ ready: () => Promise.resolve(ready), prepare: () => Promise.resolve(true), transcribe: vi.fn(() => Promise.resolve({ text })) });

test("no working engine: offers the one for this device, and only when online", async () => {
  const make = (online: boolean) => createSpeech({ log: fakeLog(), win: {}, mic: mic(), ear: earWith(false), online: () => online });
  expect(make(true).supported).toBe(true);
  expect(await make(true).listen()).toEqual({ ok: false, error: "download" });
  expect(await make(false).listen()).toEqual({ ok: false, error: "unsupported" });
});

test("once fetched, the device engine is used before the server, and the broken browser engine is not asked again", async () => {
  const s = server({ text: "from the server" });
  const sp = createSpeech({ log: fakeLog(), win: { SpeechRecognition: FakeRec }, mic: mic(), server: s, ear: earWith(true) });
  const p = sp.listen(); FakeRec.last.fail("network");                                  // some browsers always answer this
  expect(await p).toEqual({ ok: true, text: "from the device" });
  expect(await sp.listen()).toEqual({ ok: true, text: "from the device" });
  expect([FakeRec.all.length, vi.mocked(s.transcribe).mock.calls.length]).toEqual([1, 0]);
});

test("the network is really gone and nothing is on the device: says so", async () => {
  const sp = createSpeech({ log: fakeLog(), win: { SpeechRecognition: FakeRec }, mic: mic(), ear: earWith(false), online: () => false });
  const p = sp.listen(); FakeRec.last.fail("network");
  expect(await p).toEqual({ ok: false, error: "network" });
});
