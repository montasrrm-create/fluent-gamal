import type { Content } from "@services/content/content";
import { fixture as gaps } from "@exercises/gaps/fixture";
import { loadLesson } from "./loadLesson";

const good = { id: "hp-01", track: "hp", lvl: "B1", title: "درس", minutes: 8,
  words: [["one", "واحد"], ["two", "اتنين"], ["three", "تلاتة"], ["four", "أربعة"]], steps: [{ type: "gaps", data: gaps }] };
const content = (r: Awaited<ReturnType<Content["lesson"]>>): Content => ({ catalog: () => Promise.reject(new Error("x")), lesson: () => Promise.resolve(r), grammar: () => Promise.resolve(r), placement: () => Promise.resolve([]) });

test("a valid new-format lesson loads", async () => {
  const r = await loadLesson(content({ ok: true, body: { format: "new", data: good } }), "hp-01");
  expect(r.ok && r.lesson.id).toBe("hp-01");
});

test("invalid data is an error with details, never a half lesson", async () => {
  const r = await loadLesson(content({ ok: true, body: { format: "new", data: { ...good, steps: [{ type: "gaps", data: {} }] } } }), "hp-01");
  expect(r.ok).toBe(false);
  expect(!r.ok && r.error).toBe("invalid");
  expect(!r.ok && r.details?.length).toBeGreaterThan(0);
});

test("content errors pass through", async () => {
  expect(await loadLesson(content({ ok: false, error: "pro_required" }), "x")).toEqual({ ok: false, error: "pro_required" });
});
