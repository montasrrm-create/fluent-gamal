// Pure: is the picked option (its index) the right one? An opinion question (answer null) accepts any pick as "done".
import type { Verdict } from "@schema/result";
import type { QuizItem } from "./kind";

export function checkQuiz(item: QuizItem, picked: number): Verdict {
  if (item.answer === null) return "done";
  return picked === item.answer ? "right" : "wrong";
}
