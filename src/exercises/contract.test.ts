// The contract between the server and the app: whatever the server accepts on upload, the app can show.
// A lesson the server took and the app refused once ("llm-p01": a 3-letter track, docs/decisions/0009); this keeps it
// from happening again. The id rules themselves have one copy (src/schema/shared/ids.ts) used by both sides.
import { exampleGrammar, exampleLesson, validateGrammar, validateLesson as serverLesson } from "../../server/modules/authoring/index";
import { fromLegacyLesson } from "./legacyLesson";
import { playable } from "./playable";
import { unitFromLegacy } from "./_drill/legacyUnit";

const TRACKS = ["hp", "st", "llm", "python3", "abcdefghijkl"];
const inTrack = (x: Record<string, unknown>, track: string, id: string) => ({ ...structuredClone(x), id: id.replace(/^[a-z0-9]+/, track) });

describe("what the server accepts, the app shows", () => {
  for (const track of TRACKS) {
    it(`a lesson in track "${track}"`, () => {
      const lesson = (l => inTrack(l, track, String(l["id"])))(exampleLesson() as Record<string, unknown>);
      expect(serverLesson(lesson, TRACKS).errors).toEqual([]);
      const shown = playable(fromLegacyLesson(lesson).lesson);
      expect(shown.ok ? [] : shown.errors).toEqual([]);
    });
  }
  it("a grammar unit", () => {
    expect(validateGrammar(exampleGrammar(), TRACKS).errors).toEqual([]);
    const u = unitFromLegacy(exampleGrammar() as Record<string, unknown>);
    expect(u.ok ? [] : u.errors).toEqual([]);
  });
});
