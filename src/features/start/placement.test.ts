import { readFileSync } from "node:fs";
import { LEVELS, type Level } from "@schema/level";
import { PlacementBank } from "@schema/placement";
import { answerTest, startTest, testResult, type Test } from "./placement";

const bank = PlacementBank.parse(JSON.parse(readFileSync("public/content/placement.json", "utf8")));

/** a learner who knows everything up to a level */
function play(knows: Level | null): Test {
  let t = startTest(bank, true);
  while (t.item) t = answerTest(t, knows !== null && LEVELS.indexOf(t.item.level) <= LEVELS.indexOf(knows));
  return t;
}

test("finds the level of a learner, within the promised length", () => {
  for (const lv of LEVELS) expect(testResult(play(lv))).toBe(lv);
  expect(testResult(play(null))).toBe("A1");
  expect(LEVELS.every(lv => play(lv).log.length <= 15)).toBe(true);
});

test("starts at A2, never repeats a question, no listening without sound", () => {
  expect(startTest(bank, true).item?.level).toBe("A2");
  const t = play("B1");
  expect(new Set(t.used).size).toBe(t.used.length);
  expect(startTest(bank, false).bank.some(q => q.skill === "listening")).toBe(false);
});
