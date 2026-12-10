// fromLegacy on REAL old lessons: data/*.js (path from the site root, where vitest runs) with a fake LESSONS array.
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import kind from "./kind";
import { fromLegacy } from "./legacy";

const oldLessons = (file: string): Record<string, unknown>[] => {
  const ctx = { LESSONS: [] as Record<string, unknown>[] };
  runInNewContext(readFileSync(`data/${file}`, "utf8"), ctx);
  return ctx.LESSONS;
};

test("hp-01: {ar, en} sentences become valid items", () => {
  const L = oldLessons("hp.js").find(l => l.id === "hp-01")!;
  const data = fromLegacy(L)!;
  expect(data.items[0]).toEqual({ ar: "نيفيل كان خايف، بس عمره ما استسلم.", en: "Neville was scared, but he never gave up." });
  expect(data.items).toHaveLength((L.translate as unknown[]).length);
  expect(kind.schema.safeParse(data).success).toBe(true);
});

test("every old lesson with translate converts to valid data", () => {
  const files = ["ai.js", "br.js", "cm.js", "hp.js", "ps.js", "s2.js", "st.js"];
  const withTranslate = files.flatMap(oldLessons).filter(l => Array.isArray(l.translate));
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
