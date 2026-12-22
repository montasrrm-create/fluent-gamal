import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ItemResult } from "@schema/result";
import { CapabilitiesProvider, NO_DEVICE, type Capabilities, type Heard, type MicProblem } from "../_core/capabilities";
import { SLOW_RATE } from "../_core/SpeakButton";
import ShadowView from "./View";

const item = { en: "I want to go home" };

function setup(caps: Partial<Capabilities>) {
  const results: ItemResult[] = [];
  const speak = vi.fn<Capabilities["speak"]>(() => Promise.resolve(true));
  const value: Capabilities = { ...NO_DEVICE, speak, listen: () => Promise.resolve({ problem: "no-speech" }), canListen: true, ...caps };
  render(<CapabilitiesProvider value={value}><ShadowView item={item} onResult={r => results.push(r)} /></CapabilitiesProvider>);
  return { results, speak };
}

type Listened = Heard | { problem: MicProblem };
const hearing = (...texts: string[]) => {
  let i = 0;
  return () => { const t = texts[i++]; return Promise.resolve<Listened>(t === undefined ? { problem: "no-speech" } : { text: t }); };
};

test("listen buttons speak at normal and slow rate", () => {
  const { speak } = setup({});
  fireEvent.click(screen.getByText("اسمع"));
  fireEvent.click(screen.getByText("اسمع ببطء"));
  expect(speak.mock.calls).toEqual([[item.en, undefined], [item.en, { rate: SLOW_RATE }]]);
});

test("a low score is wrong and marks the missed words; a retry at 100% is right with tries 2", async () => {
  const { results } = setup({ listen: hearing("I go home", "I want to go home") });
  fireEvent.click(screen.getByText("قول الجملة"));
  await screen.findByText("60%");
  expect(screen.getByText(/^جرّب تاني/)).toBeTruthy();
  expect([...document.querySelectorAll('[data-hit="false"]')].map(e => e.textContent)).toEqual(["want", "to"]);
  fireEvent.click(screen.getByText("قولها تاني"));
  await screen.findByText("100%");
  expect(screen.getByText("ممتاز")).toBeTruthy();
  expect(results).toEqual([{ verdict: "wrong", tries: 1, score: 60 }, { verdict: "right", tries: 2, score: 100 }]);
});

test("after right, more tries are practice only (no new result)", async () => {
  const { results } = setup({ listen: hearing("I want go home", "I go home") });
  fireEvent.click(screen.getByText("قول الجملة"));
  await screen.findByText("كويس جدًا");
  fireEvent.click(screen.getByText("قولها تاني"));
  await screen.findByText("60%");
  expect(results).toEqual([{ verdict: "right", tries: 1, score: 80 }]);
});

test.each<[MicProblem, RegExp]>([["no-speech", /مسمعتش كلام/], ["denied", /المايك مقفول/], ["no-mic", /برنامج تاني/], ["network", /الاتصال وقف/],
  ["server", /واقفة مؤقتًا/], ["unsupported", /Google Chrome/]])("%s → says why, no verdict", async (problem, words) => {
  const { results } = setup({ listen: () => Promise.resolve({ problem }) });
  fireEvent.click(screen.getByText("قول الجملة"));
  await screen.findByText(words);
  expect(results).toEqual([]);
});

test("a second tap while listening ends it", () => {
  const stop = vi.fn();
  let opened: () => void = () => undefined;
  setup({ stop, listen: onOpen => { opened = onOpen ?? opened; return new Promise(() => undefined); } });
  fireEvent.click(screen.getByText("قول الجملة"));
  expect(screen.getByText("بفتح المايك…").closest("button")!.getAttribute("aria-busy")).toBe("true");   // the permission question may be open: not "talk" yet
  act(() => opened());
  const live = screen.getByText("اتكلم، سامعك").closest("button")!;
  expect(live.getAttribute("aria-busy")).toBeNull();                 // an open mic is not "loading"
  fireEvent.click(live);
  expect(stop).toHaveBeenCalledTimes(1);
  expect(screen.getByText("بشوف قلت إيه…").closest("button")!.getAttribute("aria-busy")).toBe("true");
});

test("no mic → note and «قلتها» gives done", async () => {
  const { results } = setup({ canListen: false });
  expect(screen.queryByText("قول الجملة")).toBeNull();
  expect(screen.getByText(/المايك مش متاح/)).toBeTruthy();
  fireEvent.click(screen.getByText("قلتها"));
  await waitFor(() => expect(results).toEqual([{ verdict: "done", tries: 1 }]));
});
