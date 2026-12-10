import kind from "./kind";
import { fromLegacy } from "./legacy";
import hpSource from "../../../data/hp.js?raw";

/** run an old data file (it pushes lessons onto a global LESSONS array) and return its lessons */
function loadLessons(source: string): Record<string, unknown>[] {
  const LESSONS: Record<string, unknown>[] = [];
  new Function("LESSONS", source)(LESSONS);
  return LESSONS;
}

test("a real old lesson converts to valid step data", () => {
  const lessons = loadLessons(hpSource);
  const withOrder = lessons.filter(L => Array.isArray(L.order));
  expect(withOrder.length).toBeGreaterThan(0);
  for (const L of withOrder) {
    const data = fromLegacy(L);
    const r = kind.schema.safeParse(data);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  }
  expect(fromLegacy(withOrder[0]!)!.items[0]).toEqual({ en: "I will never give up", ar: "عمري ما هستسلم" });
});

test("no order field → undefined; pairs and objects are read, bare strings dropped", () => {
  expect(fromLegacy({ id: "x" })).toBeUndefined();
  expect(fromLegacy({ order: ["no arabic here"] })).toBeUndefined();
  expect(fromLegacy({ order: [["I am  here ", "أنا هنا"], { en: "You are there", ar: "إنت هناك" }] })).toEqual({
    items: [{ en: "I am here", ar: "أنا هنا" }, { en: "You are there", ar: "إنت هناك" }],
  });
});
