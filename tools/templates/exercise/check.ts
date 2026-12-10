// Pure: TODO describe what counts as right.
import type { Verdict } from "@schema/result";
import { sameAnswer } from "../_core/normalize";
import type { __Pascal__Item } from "./kind";

export const check__Pascal__ = (item: __Pascal__Item, answer: string): Verdict => (sameAnswer(item.answer, answer) ? "right" : "wrong");
