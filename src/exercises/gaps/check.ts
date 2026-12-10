// Pure: is the picked word the gap's answer?
import type { Verdict } from "@schema/result";
import { sameAnswer } from "../_core/normalize";
import type { GapItem } from "./kind";

export const checkGap = (item: GapItem, picked: string): Verdict => (sameAnswer(item.answer, picked) ? "right" : "wrong");
