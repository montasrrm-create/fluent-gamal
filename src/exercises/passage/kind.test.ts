import { passageExample } from "../../../server/modules/authoring/steps/passageExample";
import { fromLegacyLesson } from "../legacyLesson";
import { validateLesson } from "../validate";
import { fixture } from "./fixture";
import kind from "./kind";
import { fromLegacy } from "./legacy";

const messages = (data: unknown) => {
  const r = kind.schema.safeParse(data);
  return r.success ? [] : r.error.issues.map(i => `${i.path.join(".")}: ${i.message}`);
};

test("the fixture is valid", () => {
  expect(messages(fixture)).toEqual([]);
});

test("every word without a meaning is listed, all in one message", () => {
  const text = `${fixture.text}\n\nThe zebra and the giraffe dance with the zebra.`;
  const out = messages({ ...fixture, text });
  expect(out).toHaveLength(1);
  expect(out[0]).toMatch(/^glossary: 3 words have no meaning: "zebra", "giraffe", "dance"\./);
  expect(out[0]).toContain('{"en": "pick up"');
});

test("duplicate and unused entries are pointed out by index", () => {
  const n = fixture.glossary.length;
  const glossary = [...fixture.glossary, { ...fixture.glossary[0]! }, { en: "giraffe", ar: "زرافة" }];
  const out = messages({ ...fixture, glossary });
  expect(out).toHaveLength(2);
  expect(out[0]).toMatch(new RegExp(`^glossary\\.${n}\\.en: duplicate glossary entry`));
  expect(out[1]).toMatch(new RegExp(`^glossary\\.${n + 1}\\.en: "giraffe" is never found`));
});

test("too short, Arabic in English, a meaning without Arabic, a broken link", () => {
  const short = messages({ title: "T", text: "The end.", glossary: [{ en: "end", ar: "نهاية" }] });
  expect(short.join()).toMatch(/too short/);
  expect(messages({ ...fixture, title: "عنوان" }).join()).toMatch(/must be English/);
  expect(messages({ ...fixture, glossary: [{ en: "x", ar: "x" }] }).join()).toMatch(/must be Arabic/);
  expect(messages({ ...fixture, text: `${fixture.text} [the|nothing here]` }).join()).toMatch(/matches no glossary/);
});

test("the upload field converts: pairs become entries, spaces are trimmed", () => {
  const d = fromLegacy({ passage: { title: " T ", text: "A.\r\n\r\nB.", glossary: [[" end ", "نهاية"], { en: "go", ar: "يروح", forms: [" went "] }] } });
  expect(d).toEqual({ title: "T", text: "A.\n\nB.", glossary: [{ en: "end", ar: "نهاية" }, { en: "go", ar: "يروح", forms: ["went"] }] });
  expect(fromLegacy({ id: "x" })).toBeUndefined();
});

test("an uploaded lesson with the guide's example passage becomes a valid playable lesson", () => {
  const { lesson } = fromLegacyLesson({
    id: "hp-p09", lvl: "A2", ar: "درس", min: 10, passage: passageExample,
    words: [["bug", "غلطة"], ["team", "فريق"], ["test", "اختبار"], ["code", "كود"]],
  });
  expect(lesson.steps.map(s => s.type)).toContain("passage");
  expect(validateLesson(lesson).errors).toEqual([]);
});
