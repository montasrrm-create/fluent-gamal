import { createStore, memoryBackend } from "@services/storage/store";
import { createProgress } from "@services/progress/progress";
import { openMistakes } from "@services/progress/mistakes";
import type { AnyKind } from "../_core/kind";
import match, { toItem } from "../match/kind";
import quiz from "../quiz/kind";
import { itemRecord, saveItem } from "./saved";

const src = { lesson: "hp-01", title: "درس" };
const setup = () => createProgress({ store: createStore(memoryBackend({})), now: () => 1e12 });
const items = quiz.items!(quiz.schema.parse({ items: [{ q: "Q?", options: ["a", "b"], answer: 1, why: "عشان b هي الصح هنا." }, { q: "Opinion?", options: ["a", "b"], answer: null }] }));

test("a wrong answer is saved under the old app's key with what review needs", () => {
  const p = setup();
  saveItem(p, src, itemRecord(quiz as unknown as AnyKind, items[0], "0", [{ verdict: "wrong", tries: 1, final: true }])!, 5);
  expect(p.get().mist["L:hp-01:q:0"]).toMatchObject({ t: "mcq", q: "Q?", a: "b", opts: ["a", "b"], why: "عشان b هي الصح هنا.", src: "درس", ok: 0, at: 5 });
  expect(p.get().xp).toBe(0);
});

test("skipped → «سبتها لبعدين»; an opinion question never comes back", () => {
  const p = setup();
  const skip = [{ verdict: "skipped" as const, tries: 1 }];
  saveItem(p, src, itemRecord(quiz as unknown as AnyKind, items[0], "0", skip)!, 5);
  saveItem(p, src, itemRecord(quiz as unknown as AnyKind, items[1], "1", skip)!, 5);
  expect(openMistakes(p.get()).map(m => [m.key, m.skipped])).toEqual([["L:hp-01:q:0", true]]);
});

test("match: a finished board still brings back the words that were missed", () => {
  const p = setup(), item = toItem({ pairs: [["brave", "شجاع"], ["tired", "تعبان"], ["happy", "فرحان"], ["sad", "زعلان"]] });
  saveItem(p, src, itemRecord(match as unknown as AnyKind, item, "0", [{ verdict: "close", tries: 2, missed: ["brave"] }])!, 5);
  expect(Object.keys(p.get().mist)).toEqual(["L:hp-01:w:brave"]);
  expect(p.get().xp).toBe(30);
});
