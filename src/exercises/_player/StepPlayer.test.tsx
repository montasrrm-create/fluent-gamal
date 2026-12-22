// The step player with a real type (gaps): items in order, «تخطّى» reports skipped, the last item ends the step,
// a wrong pick keeps the item open, «وريني الإجابة» settles it as given up.
import { render, screen, fireEvent, waitFor } from "@testing-library/preact";
import { StepPlayer } from "./StepPlayer";
import { fixture } from "../gaps/fixture";

const ends = (kind: string, id: string) => ({
  outcome: expect.objectContaining({ kind }) as unknown,
  mistakes: [expect.objectContaining({ id, mistake: expect.objectContaining({ t: "mcq" }) as unknown })],
});

const setup = () => {
  const onItem = vi.fn(), onDone = vi.fn();
  render(<StepPlayer type="gaps" data={fixture} onItem={onItem} onDone={onDone} />);
  return { onItem, onDone };
};

test("plays items in order and ends the step after the last", async () => {
  const { onItem, onDone } = setup();
  await waitFor(() => screen.getByText((_, el) => el?.tagName === "P" && el.textContent === "1 من 3"));
  fireEvent.click(await screen.findByText("drink"));
  expect(onItem).toHaveBeenLastCalledWith("0", { outcome: { kind: "solved", firstTry: true, points: 10 }, mistakes: [] });
  fireEvent.click(screen.getByText("كمّل"));
  fireEvent.click(screen.getByText("تخطّى، سيبه لبعدين"));
  expect(onItem).toHaveBeenLastCalledWith("1", ends("later", "g:1"));
  fireEvent.click(screen.getByText("lost"));
  fireEvent.click(screen.getByText("كمّل"));
  expect(onDone).toHaveBeenCalledTimes(1);
});

test("a wrong pick keeps the item open; «وريني الإجابة» shows the answer and settles it", async () => {
  const { onItem } = setup();
  await waitFor(() => screen.getByText("walked"));
  fireEvent.click(screen.getByText("walked"));
  expect(onItem).not.toHaveBeenCalled();
  expect(screen.getByText("تخطّى، سيبه لبعدين")).toBeTruthy();
  fireEvent.click(screen.getByText("وريني الإجابة"));
  expect(screen.getByText("I drink coffee every morning before work.")).toBeTruthy();
  expect(onItem).toHaveBeenLastCalledWith("0", ends("later", "g:0"));
  expect(screen.getByText("كمّل")).toBeTruthy();
});
