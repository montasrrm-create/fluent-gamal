// What an exercise may ask of the device: speak a sentence, listen to the learner. Exercises never reach the
// browser APIs or services directly; the page (or a test / the gallery) provides these through <Capabilities>.
// This keeps every type testable and lets services change (browser voice, stored clips, server) without
// touching any exercise.
import { createContext, type ReactNode } from "react";
import { useContext } from "react";

export interface Heard {
  /** what the speech engine wrote */
  text: string;
}

/** why listening gave nothing (the words shown are in MicNote) */
export type MicProblem = "denied" | "no-mic" | "network" | "server" | "no-speech" | "unsupported" | "download";

export interface Capabilities {
  /** say an English sentence; resolves when finished; false = the device could not say it.
   *  quiet: nobody asked for the sound itself (a word tapped for its meaning), so no notice covers the screen when there is none */
  speak(text: string, opts?: { rate?: number; quiet?: boolean }): Promise<boolean>;
  /** silence whatever is being said now */
  stop(): void;
  /** can this device say anything? (no voice → no listening questions) */
  canSpeak: boolean;
  /** a short feedback sound (silent when the learner turned sounds off) */
  sfx(name: "right" | "wrong" | "done" | "combo"): void;
  /** listen to the learner once: the text, or why there is none. onOpen: the mic is open now, they can talk */
  listen(onOpen?: () => void): Promise<Heard | { problem: MicProblem }>;
  /** after the problem "download": fetch the listening engine once. onProgress: 0…1; false = it did not work */
  prepareListening(onProgress: (share: number) => void): Promise<boolean>;
  /** can this device listen at all? (no speech engine → the type offers typing instead) */
  canListen: boolean;
  /** what the learner writes in an open task, kept until they come back (nothing is kept in tests) */
  draft: { read(): string; save(text: string): void };
  /** a round or a lesson step left in the middle, by name; null = nothing to continue (nothing is kept in tests) */
  rounds: { read(name: string): unknown; save(name: string, round: unknown): void };
}

/** default: silent and deaf. Tests and the gallery use it; real pages provide the services. */
export const NO_DEVICE: Capabilities = {
  speak: () => Promise.resolve(true),
  stop: () => undefined,
  canSpeak: false,
  sfx: () => undefined,
  listen: () => Promise.resolve({ problem: "unsupported" }),
  prepareListening: () => Promise.resolve(false),
  canListen: false,
  draft: { read: () => "", save: () => undefined },
  rounds: { read: () => null, save: () => undefined },
};

const Ctx = createContext<Capabilities>(NO_DEVICE);

export function CapabilitiesProvider({ value, children }: { value: Capabilities; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCapabilities = (): Capabilities => useContext(Ctx);
