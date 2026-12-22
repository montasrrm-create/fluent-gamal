// The options of a saved question: the right one plus up to three others, in random order.
import { shuffle } from "./random";

export const fourOptions = (right: string, all: readonly string[]): string[] =>
  shuffle([right, ...shuffle(all.filter(o => o !== right)).slice(0, 3)]);
