// Every exercise type of a lesson explains its answer, and the explanation survives the trip from the upload format.
import { readFileSync } from "node:fs";
import { whyOf } from "../_ask/whyOf";
import { fixture as board } from "../match/fixture";
import match, { toItem } from "../match/kind";
import { fromLegacyLesson } from "../legacyLesson";
import { kindOf, playsOf } from "../_player/StepPlayer";
import { validateLesson } from "../validate";
import { why as whySchema } from "@schema/text";

const lesson = fromLegacyLesson(JSON.parse(readFileSync("content/lessons/hp-01.json", "utf8")) as Record<string, unknown>).lesson;
const EXERCISES = ["words", "match", "gaps", "quiz", "order", "translate", "shadow", "mission"];

test.each(EXERCISES)("%s: every item has its why", type => {
  const kind = kindOf(type), step = lesson.steps.find(s => s.type === type);
  if (!kind || !step) throw new Error(`no ${type} step`);
  const plays = playsOf(kind, step.data);
  expect(plays.length).toBeGreaterThan(0);
  for (const p of plays) expect(kind.why?.(p.item)).toMatch(/[\u0600-\u06FF]{3}/);
});
test("the converted lesson is valid", () => { expect(validateLesson(lesson).errors).toEqual([]); });
test("match: after mistakes only the missed words are explained", () => {
  const item = toItem({ pairs: board.pairs.map(([en, ar]) => [en, ar, `<p>شرح ${en}</p>`]) });
  expect(match.why?.(item, ["brave"])).toMatch(/^<p><b>brave<\/b>(?!.*<b>)/);
  expect(match.why?.(toItem({ pairs: board.pairs.map(([en, ar]) => [en, ar]) }), [])).toBeUndefined();
});
test("a saved mistake keeps the explanation of its word", async () => {
  const [saved] = match.mistakes?.(toItem(board), "board", ["give up"]) ?? [];
  expect(saved && await whyOf({} as never, "L:x:w:0", saved.mistake)).toContain("يستسلم");
});
test("an explanation has no length limit", () => { expect(whySchema().safeParse(`<p>${"شرح طويل ".repeat(3000)}</p>`).success).toBe(true); });
