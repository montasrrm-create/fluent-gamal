import type { OpenMistake } from "@services/progress/mistakes";
import { answered, current, move, startQueue } from "./queue";

const m = (key: string): OpenMistake => ({ key, mistake: { t: "say", en: key }, skipped: false, ok: 0, at: 0 });

test("a wrong one comes back once at the end, never forever", () => {
  let q = answered(startQueue([m("a"), m("b")]), false);
  q = move(answered(move(q), true));
  expect(current(q)?.key).toBe("a");
  q = move(answered(q, false));
  expect(current(q)).toBeUndefined();
  expect(q).toMatchObject({ right: 1, again: ["a"] });
});
