// Pure. A tap pair is right when the English word and the meaning are the same pair (same index).
// The board settles once every pair is matched, and never as "wrong" (that would keep it open):
//   no wrong pair → right · 1–2 wrong pairs → close · more → done (finished, but not counted as known).
import type { ItemResult, Verdict } from "@schema/result";

/** pair indices of the tapped English word and the tapped meaning */
export const isPair = (en: number, meaning: number): boolean => en === meaning;

/** most wrong pairs that still count as «close» */
export const CLOSE_MAX_WRONG = 2;

export const boardVerdict = (wrong: number): Verdict =>
  (wrong === 0 ? "right" : wrong <= CLOSE_MAX_WRONG ? "close" : "done");

/** the one result of a finished board: tries = 1 + the wrong pairs tapped on the way */
export const boardResult = (wrong: number, missed: string[] = []): ItemResult =>
  ({ verdict: boardVerdict(wrong), tries: wrong + 1, ...(missed.length ? { missed: [...new Set(missed)] } : {}) });
