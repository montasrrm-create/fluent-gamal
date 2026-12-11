// The lesson page. Picks the lesson (only the demo for now), gives the runner the device (speak/listen),
// saves each item and the end through the progress service (same saved data as the old app), goes home at the end. All behaviour lives in features/lesson.
import { render } from "preact";
import "../../styles/tokens.css";
import "../../styles/base.css";
import { CapabilitiesProvider } from "@exercises/_core/capabilities";
import { outcome } from "@exercises/_player/outcome";
import { LessonRunner } from "@features/lesson/LessonRunner";
import { createServices } from "@services/app";
import { addWords, markLessonDone } from "@services/progress/rules";
import { deviceFrom } from "../_shared/device";
import { DEMO } from "./demo";

const { audio, speech, progress } = createServices("rebuild");
const lesson = DEMO;
const home = () => { location.href = "/"; };

/** "hp-01:3:2" → progress under the old mistake key format "L:hp-01:3:2" */
const onItem = (id: string, results: Parameters<typeof outcome>[0]) => {
  const o = outcome(results);
  if (o) progress.applyOutcome(lesson.id, id.slice(lesson.id.length + 1), o);
  if (o) audio.sfx(o.kind === "solved" ? "right" : o.kind === "mistake" ? "wrong" : "done");
};
const onFinish = (s: { points: number }) => {
  const today = progress.today();
  progress.update(st => addWords(markLessonDone(st, lesson.id, s.points, today), lesson.words, today));
};

const root = document.getElementById("app");
if (root) {
  render(
    <CapabilitiesProvider value={deviceFrom(audio, speech)}>
      <LessonRunner lesson={lesson} onItem={onItem} onFinish={onFinish} onClose={home} />
    </CapabilitiesProvider>,
    root,
  );
}
