import { createSfx, SFX_NOTES } from "./sfx";
import { FakeCtx, fakeLog } from "./fakes";

test("each sound is its few short notes from one AudioContext", () => {
  FakeCtx.made = 0;
  const sfx = createSfx({ AudioContext: FakeCtx, soundOn: () => true, log: fakeLog() });
  sfx("right"); sfx("done");
  expect(FakeCtx.made).toBe(1);
  const ctx = FakeCtx.last!;
  expect(ctx.oscs.length).toBe(SFX_NOTES.right.length + SFX_NOTES.done.length);
  expect(ctx.state).toBe("running");
  for (const n of Object.values(SFX_NOTES).flat()) expect(n.dur).toBeLessThanOrEqual(0.2);
});

test("silent when sounds are off, or when WebAudio is missing", () => {
  FakeCtx.made = 0;
  createSfx({ AudioContext: FakeCtx, soundOn: () => false, log: fakeLog() })("wrong");
  createSfx({ soundOn: () => true, log: fakeLog() })("wrong");
  expect(FakeCtx.made).toBe(0);
});

test("a broken AudioContext is logged once and then left alone", () => {
  const log = fakeLog();
  const Broken = class extends FakeCtx { constructor() { super(); throw new Error("no audio"); } };
  const sfx = createSfx({ AudioContext: Broken, soundOn: () => true, log });
  sfx("right"); sfx("wrong");
  expect(log.codes).toEqual(["sfx_failed"]);
});
