// The contract every step type fulfils. One folder per type: src/exercises/<type>/
//   kind.ts   → defineKind({...}): name, icon, schema, items()   (server-safe: no UI imports)
//   View.tsx  → how ONE item (exercise) or the whole step (content) looks
//   check.ts  → pure answer checking (exercises only), unit-tested in check.test.ts
// tools/gen-registry.mjs collects every folder into schemas.gen.ts (server + client) and views.gen.ts (client).
import type { SavedMistake } from "@schema/mistake";
import type { z } from "zod";

export type Role = "content" | "exercise";

/** points per ending; a type overrides only what differs from POINTS in _player/outcome.ts */
export interface Points { firstTry: number; retry: number; done: number; close: number; wrong: number }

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
  /** «وريني الإجابة»: the full answer, shown when the learner gives up (one line per "\n"). Omit or null = no such button: with nothing to show there is only «تخطّى». */
  reveal?(item: I): string | null;
  /** the View itself shows the answer when `revealed` is true, so the player adds no answer box under it */
  revealInPlace?: boolean;
  /** «ليه؟»: why this is the answer (rich Arabic). Shown by the player after EVERY answer, right or wrong.
   *  `missed` = the parts reported wrong on the way (ItemResult.missed). */
  why?(item: I, missed?: readonly string[]): string | undefined;
  /** what review needs to ask this item again; `missed` = the parts reported wrong (ItemResult.missed).
   *  Omit = the item never comes back (opinions, open tasks). */
  mistakes?(item: I, key: string, missed: readonly string[]): SavedMistake[];
  points?: Partial<Points>;
  /** the English this step will say aloud, so its sound is ready before the tap */
  says?(data: D): string[];
  /** «اتمرّن على نوع واحد»: declaring it puts the type on the home page. `one`/`many` = the counted noun (جملة / جمل) */
  practice?: Practice<D> | undefined;
}

export interface Practice<D = unknown> {
  one: string;
  many: string;
  /** practised as another type (a word card → choose its meaning); `mistakes` = what review keeps for each item */
  as?(data: D): { type: string; data: unknown; mistakes: SavedMistake[] };
  /** a content type: the exercise type of the same lesson that follows it (a story → its questions) */
  then?: string;
}

/** any registered kind (method syntax above keeps StepKind<X, Y> assignable to this) */
export type AnyKind = StepKind<unknown, unknown>;

export const defineKind = <D, I = never>(k: StepKind<D, I>): StepKind<D, I> => k;
