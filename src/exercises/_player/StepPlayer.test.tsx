// The step player with a real type (gaps): items in order, «تخطّى» reports skipped, the last item ends the step,
// a wrong pick keeps the item open, «وريني الإجابة» settles it as given up.
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { CapabilitiesProvider, NO_DEVICE } from "../_core/capabilities";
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
  fireEvent.click(screen.getByText("تخطّى"));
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
  expect(screen.getByText("تخطّى")).toBeTruthy();
  fireEvent.click(screen.getByText("وريني الإجابة"));
  const right = screen.getByText("drink", { selector: "button *, button" }).closest("button")!;    // shown in place: marked, and nothing can be picked now
  expect(right.disabled).toBe(true);
  expect(document.querySelector("p[lang=en]")!.textContent).toBe("I drink coffee every morning before work.");
  expect(onItem).toHaveBeenLastCalledWith("0", ends("later", "g:0"));
  expect(screen.getByText("كمّل")).toBeTruthy();
});

test("leaving a lesson step in the middle continues at the first question not answered", async () => {
  const kept = new Map<string, unknown>(), rounds = { read: (n: string) => kept.get(n) ?? null, save: (n: string, v: unknown) => { kept.set(n, v); } };
  const open = () => render(<CapabilitiesProvider value={{ ...NO_DEVICE, rounds }}><StepPlayer type="gaps" data={fixture} place="x_1" onItem={() => undefined} onDone={() => undefined} /></CapabilitiesProvider>);
  const first = open();
  fireEvent.click(await screen.findByText("وريني الإجابة"));      // shown, then left before «كمّل»
  first.unmount();
  open();
  await screen.findByText("تخطّى");
  expect(document.querySelector("[data-item]")!.getAttribute("data-item")).toBe("1");
});
