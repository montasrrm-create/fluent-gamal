// The explanation of a review word comes from the finished lesson it was learned in.
import type { Content } from "@services/content/content";
import { builtinLessons } from "../_core/builtin.fixture";
import { wordWhys } from "./wordWhys";

const asked: string[] = [];
const content = {
  lesson: (id: string) => {
    asked.push(id);
    const data = builtinLessons().find(l => l["id"] === id);
    return Promise.resolve(data ? { ok: true, body: { format: "legacy", data } } : { ok: false, error: "offline" });
  },
} as unknown as Content;

test("finds the word's why, reads each lesson once, and stays quiet when there is none", async () => {
  const words = builtinLessons().find(l => l["id"] === "hp-01")?.["words"] as string[][];
  const why = wordWhys(content, ["hp-01", "not-there", "st-01"]);
  for (const w of words) expect(await why(w[0] ?? "")).toContain((w[3] ?? "?").slice(0, 20));
  expect(await why("no such word")).toBeUndefined();
  expect(asked).toEqual(["st-01", "not-there", "hp-01"]);
});
