import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CapabilitiesProvider, NO_DEVICE } from "../_core/capabilities";
import { fixture } from "./fixture";
import PassageView from "./View";

function setup() {
  const said: string[] = [];
  const speak = (t: string) => { said.push(t); return Promise.resolve(true); };
  const onDone = vi.fn();
  const r = render(
    <CapabilitiesProvider value={{ ...NO_DEVICE, speak }}>
      <PassageView data={fixture} onDone={onDone} />
    </CapabilitiesProvider>,
  );
  const word = (text: string, nth = 0) => screen.getAllByRole("button", { name: text })[nth]!;
  const lit = () => [...r.container.querySelectorAll('[data-w][aria-pressed="true"]')].map(x => x.textContent);
  return { said, onDone, word, lit, ...r };
}

const card = () => screen.queryByRole("region", { name: "معنى الكلمة" });

test("the page reads as the text itself: every paragraph, no markup", () => {
  const { container } = setup();
  const shown = [...container.querySelectorAll("article p")].map(p => p.textContent);
  expect(shown).toEqual(fixture.text.split("\n\n"));
});

test("tapping one part of a separated phrasal verb lights the whole unit and shows its meaning", () => {
  const { word, lit } = setup();
  fireEvent.click(word("Sort"));
  expect(lit()).toEqual(["Sort", "out"]);
  expect(card()!.textContent).toContain("sort out");
  expect(card()!.textContent).toContain("يحل / يظبّط");
  fireEvent.click(word("problem", 1));
  expect(lit()).toEqual(["problem"]);
  expect(card()!.textContent).toContain("مشكلة");
});

test("the card: note, hearing normally and slowly, X closes", () => {
  const { word, said, lit } = setup();
  fireEvent.click(word("running"));
  expect(lit()).toEqual(["running", "out", "of"]);
  expect(card()!.textContent).toContain("لما حاجة تقرّب تخلص");
  expect(said).toEqual(["run out of"]);
  fireEvent.click(screen.getByRole("button", { name: "اسمع" }));
  fireEvent.click(screen.getByRole("button", { name: "اسمع ببطء" }));
  expect(said).toEqual(["run out of", "run out of", "run out of"]);
  expect(card()).not.toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "اقفل" }));
  expect(card()).toBeNull();
  expect(lit()).toEqual([]);
});

test("Escape and a tap on empty space close the card; a tap inside it does not", () => {
  const { word, container } = setup();
  fireEvent.click(word("team"));
  fireEvent.click(card()!);
  expect(card()).not.toBeNull();
  fireEvent.keyDown(word("team"), { key: "Escape" });
  expect(card()).toBeNull();
  fireEvent.click(word("team"));
  fireEvent.click(container.querySelector("article")!);
  expect(card()).toBeNull();
});

test("keyboard: one tab stop, arrows walk the words, Enter opens", () => {
  const { container, word, lit } = setup();
  const stops = () => [...container.querySelectorAll('[data-w][tabindex="0"]')].map(x => x.textContent);
  expect(stops()).toEqual(["Every"]);
  fireEvent.keyDown(word("Every"), { key: "ArrowRight" });
  expect(stops()).toEqual(["team"]);
  expect(document.activeElement?.textContent).toBe("team");
  fireEvent.keyDown(document.activeElement!, { key: "Enter" });
  expect(lit()).toEqual(["team"]);
});

test("«اسمع القطعة» reads the title then each paragraph; «خلصت القطعة» calls onDone", async () => {
  const { said, onDone } = setup();
  fireEvent.click(screen.getByRole("button", { name: "اسمع القطعة" }));
  await waitFor(() => expect(said).toHaveLength(6));
  expect(said[0]).toBe(fixture.title);
  fireEvent.click(screen.getByRole("button", { name: "خلصت القطعة" }));
  expect(onDone).toHaveBeenCalledOnce();
});
