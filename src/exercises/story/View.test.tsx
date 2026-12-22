import { render, fireEvent, screen, waitFor } from "@testing-library/react";
import { CapabilitiesProvider, NO_DEVICE } from "../_core/capabilities";
import StoryView from "./View";
import { fixture } from "./fixture";

function setup() {
  const said: string[] = [];
  const speak = (t: string) => { said.push(t); return Promise.resolve(true); };
  const onDone = vi.fn();
  const r = render(
    <CapabilitiesProvider value={{ ...NO_DEVICE, speak }}>
      <StoryView data={fixture} onDone={onDone} />
    </CapabilitiesProvider>,
  );
  return { said, onDone, ...r };
}

test("no story markup reaches the page: brackets and keys are gone", () => {
  const { container } = setup();
  expect(container.textContent).not.toMatch(/[[\]|]/);
  expect(container.textContent).toContain("came up with");
});

const card = () => screen.queryByRole("region", { name: "معنى الكلمة" });

test("tapping a term speaks it and opens its meaning outside the text; the sentence itself does not change", () => {
  const { said, container } = setup();
  const text = container.querySelector("article")!.textContent;
  const [word] = screen.getAllByRole("button", { name: "stubborn" });
  fireEvent.click(word!);
  expect(word!.getAttribute("aria-pressed")).toBe("true");
  expect(card()!.textContent).toContain("عنيد / راسه ناشفة");
  expect(container.querySelector("article")!.contains(card())).toBe(false);
  expect(container.querySelector("article")!.textContent).toBe(text);
  expect(said).toEqual(["stubborn"]);
  fireEvent.click(word!);
  expect(card()).toBeNull();
});

test("only one meaning is open at a time; a tap elsewhere closes it", () => {
  const { container } = setup();
  fireEvent.click(screen.getByRole("button", { name: "risk" }));
  fireEvent.click(screen.getByRole("button", { name: "crunchy" }));
  expect(screen.getAllByRole("region")).toHaveLength(1);
  expect(card()!.textContent).toContain("مقرمش");
  fireEvent.click(container.querySelector("h2")!);
  expect(card()).toBeNull();
});

test("«اسمع القصة» reads the title, then each paragraph without markup", async () => {
  const { said } = setup();
  fireEvent.click(screen.getByRole("button", { name: "اسمع القصة" }));
  await waitFor(() => expect(said).toHaveLength(6));
  expect(said[0]).toBe(fixture.title);
  expect(said[1]).toMatch(/^Mona had always been stubborn\./);
  expect(said.join(" ")).not.toMatch(/[[\]|]/);
});

test("«خلصت القصة» calls onDone", () => {
  const { onDone } = setup();
  fireEvent.click(screen.getByRole("button", { name: "خلصت القصة" }));
  expect(onDone).toHaveBeenCalledOnce();
});
