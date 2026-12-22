// The registry: a new question type is one file here plus one name in this list.
// The order is the order of the authoring guide.
import type { LessonStep } from "../step.ts";
import { gaps } from "./gaps.ts";
import { order } from "./order.ts";
import { passage } from "./passage.ts";
import { quiz } from "./quiz.ts";
import { note, skill } from "./reading.ts";
import { mission, shadow } from "./speaking.ts";
import { story } from "./story.ts";
import { translate } from "./translate.ts";
import { clips, gloss, words } from "./words.ts";

export const LESSON_STEPS: LessonStep[] = [words, story, gloss, passage, clips, note, gaps, quiz, order, shadow, mission, skill, translate];
