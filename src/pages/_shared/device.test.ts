import type { Audio, Speech } from "@services/contracts";
import { toasts } from "@ui/Toast/toast";
import { deviceFrom } from "./device";

const speech = { supported: false } as Speech;
const audioThat = (heard: boolean) => ({ canSpeak: true, speak: () => Promise.resolve(heard) }) as unknown as Audio;

test("no sound at all: the learner is told, once for many taps", async () => {
  const device = deviceFrom(audioThat(false), speech);
  await device.speak("Hi."); await device.speak("Hi.");
  expect(toasts.get().filter(t => t.text.includes("الصوت مش شغال"))).toHaveLength(1);
});

test("sound that played says nothing", async () => {
  const before = toasts.get().length;
  await deviceFrom(audioThat(true), speech).speak("Hi.");
  expect(toasts.get()).toHaveLength(before);
});
