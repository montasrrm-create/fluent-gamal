// What an exercise may ask of the device: speak a sentence, listen to the learner. Exercises never reach the
// browser APIs or services directly; the page (or a test / the gallery) provides these through <Capabilities>.
// This keeps every type testable and lets services change (browser voice, stored clips, server) without
// touching any exercise.
import { createContext, type ComponentChildren } from "preact";
import { useContext } from "preact/hooks";

export interface Heard {
  /** what the speech engine wrote */
  text: string;
}

export interface Capabilities {
  /** say an English sentence; resolves when finished (or at once when sound is off) */
  speak(text: string, opts?: { rate?: number }): Promise<void>;
  /** silence whatever is being said now */
  stop(): void;
  /** can this device say anything? (no voice → no listening questions) */
  canSpeak: boolean;
  /** a short feedback sound (silent when the learner turned sounds off) */
  sfx(name: "right" | "wrong" | "done" | "combo"): void;
  /** listen to the learner once; resolves with the text, or null when nothing usable was heard (reason shown by the service) */
  listen(): Promise<Heard | null>;
  /** can this device listen at all? (no speech engine → the type offers typing instead) */
  canListen: boolean;
  /** what the learner writes in an open task, kept until they come back (nothing is kept in tests) */
  draft: { read(): string; save(text: string): void };
}

/** default: silent and deaf. Tests and the gallery use it; real pages provide the services. */
export const NO_DEVICE: Capabilities = {
  speak: () => Promise.resolve(),
  stop: () => undefined,
  canSpeak: false,
  sfx: () => undefined,
  listen: () => Promise.resolve(null),
  canListen: false,
  draft: { read: () => "", save: () => undefined },
};

const Ctx = createContext<Capabilities>(NO_DEVICE);

export function CapabilitiesProvider({ value, children }: { value: Capabilities; children: ComponentChildren }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCapabilities = (): Capabilities => useContext(Ctx);
