// A lesson made of every type's fixture, in a natural order. Used until real lessons are converted (step 6),
// and kept afterwards for Playwright: a full lesson that always contains every type.
import type { Lesson } from "@schema/lesson";
import { FIXTURES } from "@exercises/fixtures.gen";

const ORDER = ["words", "story", "quiz", "gaps", "order", "translate", "shadow"];

export const DEMO: Lesson = {
  id: "hp-demo",
  track: "hp",
  lvl: "A2",
  title: "درس تجريبي فيه كل الأنواع",
  minutes: 10,
  words: [["coffee", "قهوة"], ["morning", "الصبح"], ["work", "شغل"], ["home", "البيت"]],
  steps: [...ORDER, ...Object.keys(FIXTURES).filter(t => !ORDER.includes(t))]
    .filter(t => t in FIXTURES)
    .map(type => ({ type, data: FIXTURES[type] })),
};
