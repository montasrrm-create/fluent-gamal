// A two-step lesson (story + gaps) played end to end: progress, item ids, end screen, summary.
import { render, screen, fireEvent, waitFor } from "@testing-library/preact";
import type { Lesson } from "@schema/lesson";
import { fixture as story } from "@exercises/story/fixture";
import { fixture as gaps } from "@exercises/gaps/fixture";
import { LessonRunner } from "./LessonRunner";

const words = ["one", "two", "three", "four"].map((en): [string, string] => [en, "كلمة"]);
const lesson: Lesson = { id: "hp-01", track: "hp", lvl: "A2", title: "درس تجربة", minutes: 5, words,
  steps: [{ type: "story", data: story }, { type: "gaps", data: gaps }] };

test("plays every step, reports item ids, ends with the summary", async () => {
  const onItem = vi.fn(), onFinish = vi.fn();
  render(<LessonRunner lesson={lesson} onItem={onItem} onFinish={onFinish} onClose={() => undefined} />);
  fireEvent.click(await screen.findByText("خلصت القصة"));
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("50");
  fireEvent.click(await screen.findByText("drink"));
  expect(onItem).toHaveBeenLastCalledWith("hp-01:1:0", [{ verdict: "right", tries: 1 }]);
  for (let i = 0; i < 2; i++) {
    fireEvent.click(screen.getByText(i === 0 ? "كمّل" : "تخطّى، سيبه لبعدين"));
  }
  fireEvent.click(screen.getByText("تخطّى، سيبه لبعدين"));
  await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ firstTry: 1, mistakes: 0, later: 2, points: 10 }));
  expect(screen.getByText("خلّصت «درس تجربة»")).toBeTruthy();
});
