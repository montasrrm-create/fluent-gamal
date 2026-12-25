import { mergeState } from "./merge";
import { ARTICLE_POINTS, markArticleRead } from "./rules";
import { emptyState, parseState } from "./state";

test("finishing an article gives its points once", () => {
  const once = markArticleRead(emptyState(), "hp-a01", "2026-12-25");
  expect([once.xp, once.read]).toEqual([ARTICLE_POINTS, { "hp-a01": "2026-12-25" }]);
  expect(markArticleRead(once, "hp-a01", "2026-12-26")).toBe(once);
});

test("articles read on two devices are all kept, and survive saving", () => {
  const m = mergeState({ read: { "hp-a01": "2026-12-25" } }, { read: { "st-a01": "2026-12-26" } });
  expect(parseState(JSON.parse(JSON.stringify(m))).read).toEqual({ "hp-a01": "2026-12-25", "st-a01": "2026-12-26" });
});
