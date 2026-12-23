import { createDeviceVoice, DEVICE_GUARD_MS, pickVoice } from "./voice";
import { FakeSynth, FakeUtterance, fakeLog } from "./fakes";

test("picks a natural US voice first, then any English one, never another language", () => {
  const v = (name: string, lang: string) => ({ name, lang });
  expect(pickVoice([v("Ar", "ar-EG"), v("Alex", "en-US"), v("Aria Natural", "en-US")])?.name).toBe("Aria Natural");
  expect(pickVoice([v("Ar", "ar-EG"), v("Daniel", "en-GB")])?.name).toBe("Daniel");
  expect(pickVoice([v("Ar", "ar-EG")])).toBeNull();
});

test("speaks in English a little faster than the clip rate, capped at 1, and resolves at the end", async () => {
  const synth = new FakeSynth(), log = fakeLog();
  synth.paused = true;
  const say = createDeviceVoice({ synth, Utterance: FakeUtterance, log });
  const p = say("Hello.", 0.8);
  const u = synth.spoken[0]!;
  expect([u.text, u.lang, u.voice?.name]).toEqual(["Hello.", "en-US", "Google US English"]);
  expect(u.rate).toBeCloseTo(0.85);
  expect(synth.resumes).toBe(1);
  synth.finish();
  await p;
  void say("x", 1);
  expect(synth.spoken[1]!.rate).toBe(1);
});

test("never stuck: a voice that never starts ends after the guard", async () => {
  vi.useFakeTimers();
  const synth = new FakeSynth(), log = fakeLog();
  const p = createDeviceVoice({ synth, Utterance: FakeUtterance, log })("Hi.", 0.8);
  await vi.advanceTimersByTimeAsync(DEVICE_GUARD_MS);
  expect(synth.spoken[1]!.voice).toBeNull();                       // tried again with the phone's own default voice
  await vi.advanceTimersByTimeAsync(DEVICE_GUARD_MS);
  expect(await p).toBe(false);
  expect(log.codes).toEqual(["tts_device_silent", "tts_device_silent"]);
  vi.useRealTimers();
});

test("an interruption is not logged, a real error is; no device voice at all is logged", async () => {
  const synth = new FakeSynth(), log = fakeLog();
  const say = createDeviceVoice({ synth, Utterance: FakeUtterance, log });
  const a = say("a", 1); synth.error("interrupted"); await a;
  const b = say("b", 1); synth.error("synthesis-failed");
  await Promise.resolve(); await Promise.resolve();
  synth.finish();
  expect(await b).toBe(true);                                       // the default voice spoke
  void say("c", 1);
  expect(synth.spoken[3]!.voice).toBeNull();                       // and it is used from now on
  expect(await createDeviceVoice({ log })("c", 1)).toBe(false);
  expect(log.codes).toEqual(["tts_device_synthesis-failed", "tts_no_device_voice"]);
});

test("Windows with no installed voice: speak() is never called (it closes Chrome); a voice that arrives later is used", async () => {
  const synth = new FakeSynth([]), log = fakeLog();
  const say = createDeviceVoice({ synth, Utterance: FakeUtterance, needsVoiceList: true, log });
  expect(await say("a", 1)).toBe(false);
  expect([synth.spoken.length, log.codes]).toEqual([0, ["tts_no_device_voice"]]);
  synth.voices = [{ name: "Microsoft Aria", lang: "en-US" }];
  const p = say("b", 1);
  synth.finish();
  expect(await p).toBe(true);
});

test("a phone that lists no voices still speaks", () => {
  const synth = new FakeSynth([]);
  void createDeviceVoice({ synth, Utterance: FakeUtterance, needsVoiceList: false, log: fakeLog() })("a", 1);
  expect(synth.spoken).toHaveLength(1);
});
