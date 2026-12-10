import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { runInNewContext } from "node:vm";
import kind from "./kind";
import { fromLegacy } from "./legacy";

// the real old lessons: data/*.js are scripts that do LESSONS.push({...}, ...) (tests run from the project root)
const DATA = resolve("data");
function oldLessons(file: string): Record<string, unknown>[] {
  const LESSONS: Record<string, unknown>[] = [];
  runInNewContext(readFileSync(join(DATA, file), "utf8"), { LESSONS });
  return LESSONS;
}
const withStory = readdirSync(DATA).filter(f => f.endsWith(".js"))
  .flatMap(oldLessons).filter(l => l.story !== undefined);

test("hp-01 (Neville) converts: words and gloss become one glossary, in story order", () => {
  const neville = oldLessons("hp.js").find(l => l.id === "hp-01")!;
  const d = fromLegacy(neville)!;
  expect(d.title).toBe("Neville Longbottom: The Boy Who Never Gave Up");
  expect(d.glossary[0]).toEqual(["clumsy", "أخرق / إيده تقيلة"]);
  expect(d.glossary.map(g => g[0])).toContain("wizard");
  expect(d.glossary.map(g => g[0])).toContain("forgetful");
  expect(d.text).toContain("[stood up for|stand up for]");
  expect(kind.schema.safeParse(d).success).toBe(true);
});

// br-04 (slang: "lemme" = "let me") gives English meanings to its words; the new glossary wants Arabic, so that
// lesson needs its meanings rewritten by hand. Every other old story must convert cleanly.
test("every old lesson with a story converts to valid data (except br-04's English meanings)", () => {
  expect(withStory.length).toBeGreaterThan(10);
  const bad = withStory.flatMap(l => {
    const r = kind.schema.safeParse(fromLegacy(l));
    return r.success ? [] : r.error.issues.map(i => `${String(l.id)}: ${i.path.join(".")} ${i.message}`);
  });
  expect(bad.filter(b => !(b.startsWith("br-04: glossary.") && b.endsWith("must be Arabic (Egyptian)")))).toEqual([]);
});

test("a lesson without a story gives undefined", () => {
  expect(fromLegacy({ id: "x", words: [["a", "ب"]] })).toBeUndefined();
  expect(fromLegacy({ story: { title: "T" } })).toBeUndefined();
});

test("a link to an unknown word loses its brackets; unlinked words stay out of the glossary", () => {
  const d = fromLegacy({
    story: { title: "T", text: "A [brave] girl and a [Cat|cats] met.\r\n\r\nThe end." },
    words: [["brave", "شجاع"], ["unused", "مش مستخدمة"]],
  })!;
  expect(d.text).toBe("A [brave] girl and a Cat met.\n\nThe end.");
  expect(d.glossary).toEqual([["brave", "شجاع"]]);
});
