import { render, fireEvent, screen } from "@testing-library/react";
import { CapabilitiesProvider, NO_DEVICE } from "../_core/capabilities";
import NoteView from "./View";
import { fixture } from "./fixture";
import type { NoteData } from "./kind";

function setup(data: NoteData = fixture) {
  const said: string[] = [];
  const speak = (t: string) => { said.push(t); return Promise.resolve(true); };
  const onDone = vi.fn();
  const r = render(
    <CapabilitiesProvider value={{ ...NO_DEVICE, speak }}>
      <NoteView data={data} onDone={onDone} />
    </CapabilitiesProvider>,
  );
  return { said, onDone, ...r };
}

test("shows the title and the explanation as elements, English marked lang=en", () => {
  const { container } = setup({ ...fixture, title: "make ولا do ولا take؟" });
  expect(screen.getByRole("heading").textContent).toBe("make ولا do ولا take؟");
  expect([...container.querySelectorAll("h2 [lang=en]")].map(e => e.textContent)).toEqual(["make", "do", "take"]);
  expect(container.querySelector("script")).toBeNull();
  expect(container.textContent).not.toContain("<p>");
  expect(container.querySelector("p[lang=en]")?.textContent).toBe("If + had + V3, … would have + V3");
});

test("each example is a button that reads it aloud", () => {
  const { said } = setup();
  const lines = screen.getAllByRole("button", { name: /^اسمع: / });
  expect(lines).toHaveLength(fixture.examples!.length);
  fireEvent.click(lines[1]!);
  expect(said).toEqual([fixture.examples![1]]);
});

test("no examples, no list", () => {
  const { examples: _, ...bare } = fixture;
  setup(bare);
  expect(screen.queryByRole("list")).toBeNull();
});

test("«فهمت» finishes the step", () => {
  const { onDone } = setup();
  fireEvent.click(screen.getByRole("button", { name: "فهمت" }));
  expect(onDone).toHaveBeenCalledOnce();
});
