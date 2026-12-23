import { playOne, TTS_WAIT, type Session, type TtsDeps } from "./tts";
import { FakeEl, fakeLog } from "./fakes";

function setup(url: Promise<string | null>) {
  const el = new FakeEl(), log = fakeLog(), device = vi.fn(async () => true);
  const d: TtsDeps = { el, log, device, load: () => url };
  const s: Session = { live: true, wake: null };
  return { el, log, device, d, s };
}
const flush = () => new Promise(r => setTimeout(r, 0));

test("plays the clip at the rate with the pitch kept, resolves when it ends", async () => {
  const { el, d, s, device } = setup(Promise.resolve("blob:1"));
  const p = playOne(d, s, "Hi.", 0.7);
  await flush();
  expect([el.src, el.playbackRate, el.defaultPlaybackRate, el.preservesPitch]).toEqual(["blob:1", 0.7, 0.7, true]);
  el.end();
  await p;
  expect(device).not.toHaveBeenCalled();
});

test("no clip, a broken clip, or a refused play(): the device voice says it", async () => {
  const a = setup(Promise.resolve(null));
  await playOne(a.d, a.s, "Hi.", 1);
  expect(a.device).toHaveBeenCalledWith("Hi.", 1);

  const b = setup(Promise.resolve("blob:1"));
  const pb = playOne(b.d, b.s, "Hi.", 1);
  await flush(); b.el.fail(); await pb;
  expect(b.device).toHaveBeenCalledTimes(1);

  const c = setup(Promise.resolve("blob:1"));
  c.el.playResult = () => Promise.reject(Object.assign(new Error("no"), { name: "NotAllowedError" }));
  await playOne(c.d, c.s, "Hi.", 1);
  expect(c.device).toHaveBeenCalledTimes(1);
  expect(c.log.codes).toEqual(["tts_play_failed"]);
});

test("a slow server: the device voice starts after TTS_WAIT and the late clip is ignored", async () => {
  vi.useFakeTimers();
  let give: (u: string) => void = () => undefined;
  const { el, d, s, device } = setup(new Promise(r => { give = r; }));
  const p = playOne(d, s, "Hi.", 1);
  vi.advanceTimersByTime(TTS_WAIT);
  await p;
  give("blob:late");
  await vi.runAllTimersAsync();
  expect(device).toHaveBeenCalledTimes(1);
  expect(el.plays).toEqual([]);
  vi.useRealTimers();
});

test("stop (wake) ends the wait at once, and nothing plays after", async () => {
  const { el, d, s, device } = setup(Promise.resolve("blob:1"));
  const p = playOne(d, s, "Hi.", 1);
  s.live = false;
  s.wake?.();
  await p;
  await flush();
  expect(el.plays).toEqual([]);
  expect(device).not.toHaveBeenCalled();
});

test("a slow clip and no device voice: the clip plays when it arrives", async () => {
  vi.useFakeTimers();
  let arrive: (url: string) => void = () => undefined;
  const { el, d, s, device } = setup(new Promise(r => { arrive = r; }));
  device.mockResolvedValue(false);
  const p = playOne(d, s, "Hi.", 1);
  await vi.advanceTimersByTimeAsync(TTS_WAIT);
  arrive("blob:late");
  await vi.advanceTimersByTimeAsync(1);
  expect(el.src).toBe("blob:late");
  el.end();
  expect(await p).toBe(true);
  vi.useRealTimers();
});
