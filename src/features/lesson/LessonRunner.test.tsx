// A lesson (story + gaps, with a grammar round) played end to end: progress, records, going back, the end screen.
import { render, screen, fireEvent, waitFor } from "@testing-library/preact";
import type { GrammarUnit } from "@schema/grammar";
import type { Lesson } from "@schema/lesson";
import { fixture as story } from "@exercises/story/fixture";
import { fixture as gaps } from "@exercises/gaps/fixture";
import { createProgress } from "@services/progress/progress";
import { createStore, memoryBackend } from "@services/storage/store";
import { LessonRunner, type LessonRunnerProps } from "./LessonRunner";
import { stagesOf } from "./stages";

const words = ["one", "two", "three", "four"].map((en): [string, string] => [en, "كلمة"]);
const lesson: Lesson = { id: "hp-01", track: "hp", lvl: "A2", title: "درس تجربة", minutes: 5, words,
  steps: [{ type: "story", data: story }, { type: "gaps", data: gaps }] };

function setup(over: Partial<LessonRunnerProps> = {}) {
  const p = { onItem: vi.fn(), onStep: vi.fn(), onFinish: vi.fn(() => ({ bonus: 25, words: 4, next: { title: "اللي بعده", href: "lesson.html?id=hp-02&from=path" } })) };
  const progress = createProgress({ store: createStore(memoryBackend({})), now: () => 1e12 });
  render(<LessonRunner lesson={lesson} progress={progress} onClose={() => undefined} {...p} {...over} />);
  return p;
}

test("plays every step, reports each item once, ends with the summary and the next lesson", async () => {
  const { onItem, onStep, onFinish } = setup();
  fireEvent.click(await screen.findByText("خلصت القصة"));
  await waitFor(() => expect(onStep).toHaveBeenLastCalledWith(1));
  fireEvent.click(await screen.findByText("drink"));
  expect(onItem).toHaveBeenLastCalledWith({ outcome: { kind: "solved", firstTry: true, points: 10 }, mistakes: [] });
  fireEvent.click(screen.getByText("كمّل"));
  fireEvent.click(screen.getByText("تخطّى، سيبه لبعدين"));
  fireEvent.click(screen.getByText("تخطّى، سيبه لبعدين"));
  await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: 1, mistakes: 0, later: 2, points: 10 }));
  expect((await screen.findByRole("link", { name: /اللي بعده/ })).getAttribute("href")).toBe("lesson.html?id=hp-02&from=path");
  expect(screen.getByText("+35")).toBeTruthy();
});

test("opens where the learner stopped, and an opened step can be reopened", async () => {
  setup({ startAt: 1 });
  await screen.findByText("drink");
  const [first] = screen.getByLabelText("خطوات الدرس").querySelectorAll("button");
  fireEvent.click(first!);
  expect(await screen.findByText("خلصت القصة")).toBeTruthy();
});

test("the grammar round comes before the learner builds sentences", () => {
  const step = (type: string) => ({ type, data: {} });
  const unit = { id: "g-x" } as GrammarUnit;
  const kinds = stagesOf({ ...lesson, steps: ["story", "gaps", "quiz", "order", "mission"].map(step) }, unit).map(s => (s.kind === "drill" ? "drill" : s.type));
  expect(kinds).toEqual(["story", "gaps", "quiz", "drill", "order", "mission"]);
});
