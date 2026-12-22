// Every built-in lesson converts to valid step data.
import { builtinLessons } from "../_core/builtin.fixture";
import kind from "./kind";
import { fromLegacy } from "./legacy";

test("hp-01: {ar, en} sentences become valid items", () => {
  const L = builtinLessons().find(l => l.id === "hp-01")!;
  const data = fromLegacy(L)!;
  expect(data.items[0]).toMatchObject({ ar: "نيفيل كان خايف، بس عمره ما استسلم.", en: "Neville was scared, but he never gave up." });
  expect(data.items).toHaveLength((L.translate as unknown[]).length);
  expect(kind.schema.safeParse(data).success).toBe(true);
});

test("every old lesson with translate converts to valid data", () => {
  const withTranslate = builtinLessons().filter(l => Array.isArray(l.translate));
  expect(withTranslate.length).toBeGreaterThan(0);
  for (const L of withTranslate) expect(kind.schema.safeParse(fromLegacy(L)).success, String(L.id)).toBe(true);
});

test("no translate field, empty list or junk → undefined", () => {
  expect(fromLegacy({ id: "x" })).toBeUndefined();
  expect(fromLegacy({ translate: [] })).toBeUndefined();
  expect(fromLegacy({ translate: ["text", { ar: 1, en: "x" }, null] })).toBeUndefined();
});

test("trims and skips malformed items", () => {
  expect(fromLegacy({ translate: [{ ar: " أنا ", en: " I am " }, { ar: "x" }] })).toEqual({ items: [{ ar: "أنا", en: "I am" }] });
});
