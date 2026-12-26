// The contract at its edges (docs/decisions/0011): every lesson the server accepts, the app shows.
// The two checkers stay apart on purpose (the server explains every problem to the AI that writes; the app
// reads old content too), so this test pushes the server's own example to every edge, step by step:
// lists from empty to long, texts from one word to very long. Whatever the server still accepts, the app must show whole:
// no step left out, no part skipped (the app opens a lesson without a broken step, so «it opens» is not enough).
// A new step kind is covered as soon as the server's example has it.
import { exampleLesson, validateLesson } from "../../server/modules/authoring/index";
import { fromLegacyLesson } from "./legacyLesson";
import { playable } from "./playable";

type Json = unknown;
const TRACKS = ["hp", "llm"];
const LENGTHS = [0, 1, 2, 3, 5, 6, 8, 10, 12, 15, 20, 25, 31];
const WORDS = [1, 2, 3, 14, 15, 30, 60];

/** every way to change one list's length or one text's size inside one step */
function* variants(x: Json, set: (v: Json) => Json): Generator<Json> {
  if (Array.isArray(x)) {
    if (x.length) for (const n of LENGTHS) yield set(Array.from({ length: n }, (_, i) => structuredClone(x[i % x.length])));
    for (const [i, v] of x.entries()) yield* variants(v, w => set(x.map((y, j) => (j === i ? w : y))));
  } else if (x && typeof x === "object") {
    for (const [k, v] of Object.entries(x)) yield* variants(v, w => set({ ...x, [k]: w }));
  } else if (typeof x === "string" && x.length > 3) {
    const latin = /^[\x20-\x7e]+$/.test(x), words = x.split(" ");
    for (const n of WORDS) yield set(Array.from({ length: n }, (_, i) => words[i % words.length] ?? (latin ? "word" : "كلمة")).join(" "));
  }
}

/** what the app loses of a lesson: a part it cannot convert, a step it leaves out, or the whole lesson */
const lost = (lesson: Json): string[] => {
  const c = fromLegacyLesson(lesson as Record<string, Json>), p = playable(c.lesson);
  return [...c.skipped.map(k => `skipped ${k}`), ...(p.ok ? p.left : p.errors)];
};

describe("at every edge the server accepts, the app shows the lesson", () => {
  const base = exampleLesson() as Record<string, Json>;
  // the keys that can vary: lists, objects and texts (a level or a number of minutes has no edges to push)
  for (const key of Object.keys(base).filter(k => variants(base[k], v => v).next().done === false)) {
    it(`"${key}"`, () => {
      const broken: string[] = [];
      let tried = 0, accepted = 0;
      for (const lesson of variants(base[key], v => ({ ...structuredClone(base), [key]: v }))) {
        tried++;
        if (validateLesson(lesson, TRACKS).errors.length) continue;   // refused upstream: never reaches a learner
        accepted++;
        const errors = lost(lesson);
        if (errors.length && broken.length < 5) broken.push(`${errors.join("; ")} ← ${JSON.stringify((lesson as Record<string, Json>)[key]).slice(0, 160)}`);
      }
      expect(accepted, `${key}: none of ${tried} variants passed the server`).toBeGreaterThan(0);
      expect(broken).toEqual([]);
    });
  }
});
