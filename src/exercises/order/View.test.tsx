import { render, fireEvent, screen } from "@testing-library/react";
import { CapabilitiesProvider, NO_DEVICE } from "../_core/capabilities";
import type { ItemResult } from "@schema/result";
import { toItem } from "./kind";
import OrderView from "./View";

const item = toItem({ en: "I am here", ar: "أنا هنا" }, 0);
const bank = () => screen.getByLabelText("الكلمات");
const line = () => screen.getByLabelText("الإجابة");
const tap = (box: HTMLElement, word: string) =>
  fireEvent.click([...box.querySelectorAll("button")].find(b => b.textContent === word && !b.disabled)!);

function setup() {
  const results: ItemResult[] = [], spoken: string[] = [];
  const caps = { ...NO_DEVICE, speak: (t: string) => { spoken.push(t); return Promise.resolve(true); } };
  render(<CapabilitiesProvider value={caps}><OrderView item={item} onResult={r => results.push(r)} /></CapabilitiesProvider>);
  return { results, spoken };
}

test("placing the words in order is right and speaks the sentence", () => {
  const { results, spoken } = setup();
  for (const w of ["I", "am", "here"]) tap(bank(), w);
  expect(results).toEqual([{ verdict: "right", tries: 1 }]);
  expect(spoken).toEqual(["I am here"]);
});

test("wrong order marks the misplaced words; fixing and re-checking counts a second try", () => {
  const { results } = setup();
  for (const w of ["am", "I", "here"]) tap(bank(), w);
  expect(results).toEqual([{ verdict: "wrong", tries: 1 }]);
  expect(screen.getByRole("status").textContent).toContain("قريب");
  const wrong = () => [...line().querySelectorAll("[data-state=wrong]")].map(b => b.textContent);
  expect(wrong()).toEqual(["am", "I"]);
  tap(line(), "am");
  expect(wrong()).toEqual(["I"]);
  tap(line(), "I");
  tap(bank(), "I"); tap(bank(), "am");
  expect(line().textContent).toBe("Iamhere");   // "here" kept its place while the others were fixed
  expect(results.at(-1)).toEqual({ verdict: "right", tries: 2 });
});
