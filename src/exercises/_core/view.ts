// What a type's View.tsx receives. Exercises render ONE item and report the answer; content renders the whole step.
import type { ComponentType } from "preact";
import type { ItemResult } from "@schema/result";

export interface ExerciseViewProps<I> {
  item: I;
  /** called once per answer (a retry calls it again with tries + 1) */
  onResult: (r: ItemResult) => void;
}

export interface ContentViewProps<D> {
  data: D;
  /** called when the learner has finished with this content (read, watched…) */
  onDone: () => void;
}

export type ExerciseView<I> = ComponentType<ExerciseViewProps<I>>;
export type ContentView<D> = ComponentType<ContentViewProps<D>>;
