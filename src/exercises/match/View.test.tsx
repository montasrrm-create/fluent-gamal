import { render, fireEvent, screen, act } from "@testing-library/react";
import { CapabilitiesProvider, NO_DEVICE } from "../_core/capabilities";
import type { ItemResult } from "@schema/result";
import { toItem } from "./kind";
import MatchView from "./View";

const pairs: [string, string][] = [["brave", "شجاع"], ["tired", "تعبان"], ["give up", "يستسلم"], ["find out", "يكتشف"]];
const item = toItem({ pairs });
const cell = (group: string, text: string) =>
  [...screen.getByRole("group", { name: group }).querySelectorAll("button")].find(b => b.textContent === text)!;
const en = (t: string) => fireEvent.click(cell("الكلمات", t));
const ar = (t: string) => fireEvent.click(cell("المعاني", t));

function setup() {
  const results: ItemResult[] = [], spoken: string[] = [];
  const caps = { ...NO_DEVICE, speak: (t: string) => { spoken.push(t); return Promise.resolve(true); } };
  render(<CapabilitiesProvider value={caps}><MatchView item={item} onResult={r => results.push(r)} /></CapabilitiesProvider>);
  return { results, spoken };
}

test("matching every pair without a mistake reports right once; English is spoken on tap", () => {
  const { results, spoken } = setup();
  en("brave"); ar("شجاع");
  expect(cell("الكلمات", "brave").dataset.state).toBe("right");
  expect(results).toEqual([]);
  ar("تعبان"); en("tired");          // meaning first works too
  en("give up"); ar("يستسلم");
  en("find out"); ar("يكتشف");
  expect(results).toEqual([{ verdict: "right", tries: 1 }]);
  expect(spoken).toEqual(["brave", "tired", "give up", "find out"]);
  expect(screen.getByRole("status").textContent).toContain("ممتاز");
});

test("a wrong pair flashes red and clears; one or two wrong → close, more → done", () => {
  vi.useFakeTimers();
  const { results } = setup();
  en("brave"); ar("تعبان");
  expect(cell("الكلمات", "brave").dataset.state).toBe("wrong");
  act(() => { vi.advanceTimersByTime(1000); });
  expect(cell("الكلمات", "brave").dataset.state).toBe("idle");
  for (const [e, a] of pairs) { en(e); ar(a); }
  expect(results).toEqual([{ verdict: "close", tries: 2, missed: ["brave"] }]);
  vi.useRealTimers();
});

test("three wrong pairs: the board still settles, as done", () => {
  const { results } = setup();
  for (let k = 0; k < 3; k++) { en("brave"); ar("يكتشف"); }
  for (const [e, a] of pairs) { en(e); ar(a); }
  expect(results).toEqual([{ verdict: "done", tries: 4, missed: ["brave"] }]);
});
