import { render, screen, fireEvent } from "@testing-library/react";
import type { GrammarUnit } from "@schema/grammar";
import { createStore, memoryBackend } from "@services/storage/store";
import { createProgress } from "@services/progress/progress";
import { unitStars } from "@services/progress/gram";
import { Drill } from "./Drill";
import { CapabilitiesProvider, NO_DEVICE } from "../_core/capabilities";
import { buildQuestion, eligible } from "./formats";
import { normalizeTyped, parseItem, withOption } from "./item";
import { unpackRound } from "./place";
import { accuracy, answer, poolOf, startRound } from "./round";
import unitJson from "../../../public/content/grammar/g-pres.json";

const unit = unitJson as GrammarUnit;
const p = (sentence: string, ar = "معنى") => parseItem({ sentence, wrong: ["a", "b", "c"], ar });

test("sentence parts; «—» is no word at all; contractions are the same answer", () => {
  expect(p("She {has lived} here.")).toMatchObject({ pre: "She ", answer: "has lived", post: " here.", full: "She has lived here." });
  expect(p("I like {—} tea.").full).toBe("I like tea.");
  expect(withOption(p("I like {—} tea."), "the")).toBe("I like the tea.");
  expect(normalizeTyped("Won’t.")).toBe(normalizeTyped("will not"));
});

test("formats only where they make sense", () => {
  expect(eligible(p("I like {—} tea."), true)).not.toContain("type");
  expect(eligible(p("I {go}."), false)).toEqual(expect.not.arrayContaining(["order", "listen"]));
  expect(eligible(p("She {has lived} here.", ""), true)).toEqual(expect.not.arrayContaining(["order", "translate"]));
  const q = buildQuestion(p("She {has} it."), "mcq");
  expect(q.format === "mcq" && q.options.filter(o => o.right).map(o => o.text)).toEqual(["has"]);
});

test("round: combo doubles at 3, a wrong item returns once two questions later", () => {
  let r = startRound(poolOf([unit]), 12, () => 0);
  const first = r.queue[0];
  r = answer(r, false).round;
  expect(r.queue[2]).toBe(first);
  expect(r.total).toBe(13);
  const points = [1, 2, 3].map(() => { const x = answer(r, true); r = x.round; return x.points; });
  expect(points).toEqual([2, 2, 4]);
  expect(accuracy(r)).toBe(67);          // 3 different items seen, one of them wrong at first
});

test("weak items are asked first", () => {
  const r = startRound(poolOf([unit]), 3, q => (q.index < 3 ? 0 : 5));
  expect(r.queue.map(q => q.index).sort()).toEqual([0, 1, 2]);
});

test("the component: an answer shows why and is saved; the round ends with the result", () => {
  const progress = createProgress({ store: createStore(memoryBackend({})), now: () => 1e12 });
  const one: GrammarUnit = { ...unit, items: unit.items.slice(0, 4) };
  const { container } = render(<Drill pool={poolOf([one])} questions={1} progress={progress} onDone={() => undefined} />);
  for (let i = 0; i < 4 && !screen.queryByText("من أول مرة"); i++) {
    const give = screen.queryByText("وريني الإجابة");
    fireEvent.click(give ?? container.querySelector<HTMLElement>("[data-state=idle]") ?? screen.getByText("صح"));
    expect(container.querySelector("[data-why]")?.textContent?.length).toBeGreaterThan(20);
    fireEvent.click(screen.queryByText("كمّل") ?? screen.getByText("النتيجة"));
  }
  expect(screen.getByText("من أول مرة")).toBeTruthy();
  expect(progress.get().gram?.[one.id]?.rounds).toBe(1);
  expect(unitStars(progress.get(), one.id, 4)).toBe(0);
});

test("leaving a round in the middle: it continues at the same question with the same score, and a finished one is forgotten", () => {
  const kept = new Map<string, unknown>(), pool = poolOf([unit]);
  const rounds = { read: (n: string) => kept.get(n) ?? null, save: (n: string, r: unknown) => { if (r === null) kept.delete(n); else kept.set(n, JSON.parse(JSON.stringify(r))); } };
  const open = () => render(<CapabilitiesProvider value={{ ...NO_DEVICE, rounds }}><Drill pool={pool} questions={3} progress={createProgress({ store: createStore(memoryBackend({})), now: () => 1e12 })} onDone={() => undefined} /></CapabilitiesProvider>);
  const reveal = () => { fireEvent.click(screen.getByText("وريني الإجابة")); };
  const first = open();
  expect(screen.getByText("1/3")).toBeTruthy();
  reveal();
  first.unmount();
  const second = open();                             // the shown one comes back later: 4 in all, this is the second
  expect(screen.getByText("2/4")).toBeTruthy();
  second.unmount();
  expect(unpackRound({ queue: ["gone:1"], done: 1 }, pool)).toBeNull();
  expect(unpackRound("junk", pool)).toBeNull();
  open();
  for (let i = 0; i < 12 && screen.queryByText("وريني الإجابة"); i++) { reveal(); fireEvent.click(screen.getByText(/^(كمّل|النتيجة)$/)); }
  expect(kept.size).toBe(0);
});
