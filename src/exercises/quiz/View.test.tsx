import { render } from "preact";
import { act } from "preact/test-utils";
import type { ItemResult } from "@schema/result";
import kind from "./kind";
import { fixture } from "./fixture";
import QuizView from "./View";

const items = kind.items!(kind.schema.parse(fixture));

function mount(i: number) {
  const host = document.createElement("div");
  const results: ItemResult[] = [];
  act(() => render(<QuizView item={items[i]!} onResult={r => results.push(r)} />, host));
  const click = (k: number) => act(() => host.querySelectorAll<HTMLButtonElement>("button[lang]")[k]!.click());
  return { host, results, click };
}

test("wrong pick → wrong, try again; right pick → right with tries + 1, explanation rendered without raw HTML", () => {
  const { host, results, click } = mount(0);
  click(0);
  expect(results).toEqual([{ verdict: "wrong", tries: 1 }]);
  expect(host.textContent).not.toContain("know, knife");
  click(1);
  expect(results[1]).toEqual({ verdict: "right", tries: 2 });
  const en = host.querySelector("b[lang=en]");
  expect(en?.textContent).toBe("k");
  expect(host.innerHTML).not.toContain("class='en'");
});

test("opinion question: any pick is done; Arabic question is rtl", () => {
  const { host, results, click } = mount(2);
  expect(host.querySelector("p[lang=ar]")?.getAttribute("dir")).toBe("rtl");
  click(2);
  expect(results).toEqual([{ verdict: "done", tries: 1 }]);
  expect(host.textContent).toContain("I would say");
});
