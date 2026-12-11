// The contract every step type fulfils. One folder per type: src/exercises/<type>/
//   kind.ts   → defineKind({...}): name, icon, schema, items()   (server-safe: no UI imports)
//   View.tsx  → how ONE item (exercise) or the whole step (content) looks
//   check.ts  → pure answer checking (exercises only), unit-tested in check.test.ts
// tools/gen-registry.mjs collects every folder into schemas.gen.ts (server + client) and views.gen.ts (client).
import type { z } from "zod";

export type Role = "content" | "exercise";

export interface StepKind<D = unknown, I = unknown> {
  /** folder name and the "type" written in lesson JSON */
  type: string;
  /** Arabic name shown to learners, e.g. "كمّل الجملة" */
  name: string;
  /** one line for the practice tile, Arabic */
  blurb: string;
  /** icon name from ui/Icon */
  icon: string;
  role: Role;
  /** shape of the step's data in a lesson */
  schema: z.ZodType<D>;
  /** exercises: the independently answerable items of one step (lesson, practice and review all play items) */
  items?(data: D): I[];
  /** stable id of an item inside its step, for mistakes / saved-for-later */
  itemKey?(item: I, index: number): string;
  /** «لمحة»: a nudge that does not give the answer away (e.g. first letters). Omit = no hint button. */
  hint?(item: I): string;
  /** «وريني الإجابة»: the full answer, shown when the learner gives up. Omit = no reveal button. */
  reveal?(item: I): string;
}

/** any registered kind (method syntax above keeps StepKind<X, Y> assignable to this) */
export type AnyKind = StepKind<unknown, unknown>;

export const defineKind = <D, I = never>(k: StepKind<D, I>): StepKind<D, I> => k;
