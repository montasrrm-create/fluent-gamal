// Pure: the learner grades themselves. "knew" → right, "didnt" → wrong (the word goes to review).
import type { Verdict } from "@schema/result";

export type SelfReport = "knew" | "didnt";

export const checkWords = (report: SelfReport): Verdict => (report === "knew" ? "right" : "wrong");
