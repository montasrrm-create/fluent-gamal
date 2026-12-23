import type { ApiResult } from "../contracts";
import { createAudio } from "./audio";
import { FakeCtx, fakeApi, fakeLog, fakeWin, mp3 } from "./fakes";
import { SILENT_WAV } from "./unlock";

const ok = (): ApiResult<Blob> => ({ ok: true, status: 200, data: mp3() });
const flush = () => new Promise(r => setTimeout(r, 0));

function setup(over: Parameters<typeof fakeWin>[0] = {}) {
  const win = fakeWin(over), api = fakeApi(ok), log = fakeLog();
  let sound = true;
  const audio = createAudio({ api, log, soundOn: () => sound, rate: r => r ?? 0.8, win });
  return { audio, win, api, log, mute: () => { sound = false; } };
}

test("speaks sentence by sentence, fetching the next one while the current plays", async () => {
  const { audio, win, api } = setup();
  let done = false;
  const p = audio.speak("Hello there. How are you?", { rate: 0.7 }).then(() => { done = true; });
  await flush();
  expect(api.paths).toEqual(["/api/tts?text=How%20are%20you%3F", "/api/tts?text=Hello%20there."]);
  expect(win.el.plays).toEqual(["blob:2"]);
  win.el.end(); await flush();
  expect(win.el.plays).toEqual(["blob:2", "blob:1"]);
  expect(done).toBe(false);
  win.el.end(); await p;
  expect(win.el.playbackRate).toBe(0.7);
});

test("stop() ends speak() at once and silences the <audio> and the device voice", async () => {
  const { audio, win } = setup();
  const p = audio.speak("Hello there.");
  await flush();
  audio.stop();
  await p;
  expect(win.el.paused).toBeGreaterThan(0);
  expect(win.synth.cancels).toBeGreaterThan(0);
  expect(win.el.onended).toBeNull();
});

test("one sound at a time: a new speak() ends the previous one", async () => {
  const { audio, win } = setup();
  const first = audio.speak("One.");
  await flush();
  const second = audio.speak("Two.");
  await first;
  await flush();
  expect(win.el.plays).toEqual(["blob:1", "blob:2"]);
  win.el.end();
  await second;
});

test("no <audio> element: the device voice speaks, the server is not asked", async () => {
  const { audio, win, api } = setup({ newAudio: undefined });
  const p = audio.speak("Hi.");
  await flush();
  expect(win.synth.spoken.map(u => u.text)).toEqual(["Hi."]);
  win.synth.finish();
  await p;
  expect(api.paths).toEqual([]);
});

test("sfx follow soundOn()", () => {
  FakeCtx.made = 0;
  const { audio, mute } = setup({ AudioContext: FakeCtx });
  audio.sfx("right");
  mute();
  audio.sfx("wrong");
  expect(FakeCtx.made).toBe(1);
});

test("the first tap warms up the <audio> and the device voice", () => {
  let tap: () => void = () => undefined;
  const { win } = setup({ onFirstTap: fn => { tap = fn; } });
  tap();
  expect(win.el.plays).toEqual([SILENT_WAV]);
  expect(win.synth.spoken[0]!.volume).toBe(0);
});

test("Windows with no installed voice: the first tap leaves the device voice alone", () => {
  let tap: () => void = () => undefined;
  const { win } = setup({ onFirstTap: fn => { tap = fn; }, needsVoiceList: true });
  win.synth.voices = [];
  tap();
  expect(win.el.plays).toEqual([SILENT_WAV]);
  expect(win.synth.spoken).toHaveLength(0);
});
