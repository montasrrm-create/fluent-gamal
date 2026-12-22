import { act } from "react";
import { createRoot } from "react-dom/client";
import type { ItemResult } from "@schema/result";
import kind from "./kind";
import { fixture } from "./fixture";
import QuizView from "./View";

const items = kind.items!(kind.schema.parse(fixture));

function mount(i: number) {
  const host = document.createElement("div");
  const results: ItemResult[] = [];
  act(() => createRoot(host).render(<QuizView item={items[i]!} onResult={r => results.push(r)} />));
  const click = (k: number) => act(() => host.querySelectorAll<HTMLButtonElement>("button[lang]")[k]!.click());
  return { host, results, click };
}

test("right pick → right", () => {
  const { results, click } = mount(0);
  click(1);
  expect(results).toEqual([{ verdict: "right", tries: 1 }]);
});

test("wrong pick → wrong and final: the right option is shown, a second pick does nothing", () => {
  const { host, results, click } = mount(0);
  click(0);
  click(1);
  expect(results).toEqual([{ verdict: "wrong", tries: 1, final: true }]);
  const states = [...host.querySelectorAll<HTMLElement>("button[lang]")].map(b => b.dataset["state"]);
  expect(states.slice(0, 2)).toEqual(["wrong", "right"]);
});

test("opinion question: any pick is done; Arabic question is rtl", () => {
  const { host, results, click } = mount(2);
  expect(host.querySelector("p[lang=ar]")?.getAttribute("dir")).toBe("rtl");
  click(2);
  expect(results).toEqual([{ verdict: "done", tries: 1 }]);
});
