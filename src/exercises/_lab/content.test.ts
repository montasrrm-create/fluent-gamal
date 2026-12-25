// The labs in content/labs: the app can open them, and each question can be solved and failed as its author meant.
import { grade, rightAnswer } from "./shared/grade";
import { keysOf, LabSchema } from "./lab";
import type { Lab } from "./shared/types";

const files = import.meta.glob<Lab>("/content/labs/*.json", { eager: true, import: "default" });

test("the three WordPress labs are here", () => expect(Object.keys(files).length).toBeGreaterThanOrEqual(3));

describe.each(Object.entries(files))("%s", (path, lab) => {
  const questions = lab.steps.flatMap(s => s.questions);
  test("fits the schema with nothing left over", () => {
    expect(LabSchema.safeParse(lab).error?.issues).toBeUndefined();
    expect(path).toContain(`${lab.id}.json`);
  });
  test("no two questions share a place in the progress", () => expect(new Set(keysOf(lab)).size).toBe(questions.length));
  test("every right answer passes", () => { for (const q of questions) expect([q.q, grade(q, rightAnswer(q)).ok]).toEqual([q.q, true]); });
  test("copying the task or naming one word does not pass the writing", () => {
    for (const q of questions) if (q.type === "write") {
      expect(grade(q, lab.task.text).ok).toBe(false);
      expect(grade(q, `${q.criteria[0]?.need[0]?.[0] ?? ""} ${"word ".repeat(q.words)}`).ok).toBe(false);
    }
  });
});
