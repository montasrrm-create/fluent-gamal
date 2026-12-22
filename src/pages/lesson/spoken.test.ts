// The nightly job records what server/modules/speech/spoken.ts lists. Whatever a lesson page says must be in that list,
// or the learner hears another voice in the middle of a lesson.
import { ttsSplit } from "@services/audio/text";
import { playable } from "@exercises/playable";
import { spokenTexts } from "../../../server/modules/speech/spoken";
import { spoken } from "./loadAll";

const stored = import.meta.glob<unknown>("../../../content/lessons/*.json", { eager: true, import: "default" });
const shown = import.meta.glob<unknown>("../../../public/content/lessons/*.json", { eager: true, import: "default" });

test.each(Object.entries(stored))("everything %s says is recorded", (path, data) => {
  const v = playable(shown[path.replace("content", "public/content")]);
  if (!v.ok) throw new Error(v.errors.join());
  const recorded = new Set(spokenTexts("lesson", data).flatMap(t => ttsSplit(t)));
  expect(spoken(v.lesson).flatMap(t => ttsSplit(t)).filter(c => !recorded.has(c))).toEqual([]);
});
