// A lesson in the upload format, full of text traps, as any author or AI may send it: it must open, every step of it.
import { readFileSync } from "node:fs";
import { fromLegacyLesson } from "./legacyLesson";
import { validateLesson } from "./validate";

test("the trap lesson converts whole and is playable", () => {
  const raw = JSON.parse(readFileSync("scripts/fixtures/tricky-lesson.json", "utf8")) as Record<string, unknown>;
  const { lesson } = fromLegacyLesson(raw);
  expect(validateLesson(lesson).errors).toEqual([]);
  expect(lesson.steps.map(s => s.type)).toEqual(expect.arrayContaining(["story", "passage", "gaps", "quiz", "order", "translate", "shadow"]));
});
