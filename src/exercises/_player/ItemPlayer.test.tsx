// «ليه؟» after EVERY answer: right, wrong with no second try, and revealed.
import { render, screen, fireEvent } from "@testing-library/preact";
import type { AnyKind } from "../_core/kind";
import gaps from "../gaps/kind";
import GapsView from "../gaps/View";
import quiz from "../quiz/kind";
import QuizView from "../quiz/View";
import type { AnyView } from "./useView";
import { ItemPlayer } from "./ItemPlayer";

const box = (c: Element) => c.querySelector("[data-why]")?.textContent ?? null;
const play = (kind: unknown, View: unknown, item: unknown) =>
  render(<ItemPlayer kind={kind as AnyKind} View={View as AnyView} item={item} itemKey="0" onResults={() => undefined} />).container;

const q = quiz.items!(quiz.schema.parse({ items: [{ q: "Which?", options: ["one", "two"], answer: 1, why: "الجملة محتاجة <b>two</b> هنا." }] }))[0];
const g = gaps.items!(gaps.schema.parse({ items: [
  { text: "I ___ it.", answer: "do", why: "معناها أعمل." }, { text: "We ___ it.", answer: "make" }, { text: "They ___ it.", answer: "take" }] }))[0];

test.each([["right", "two"], ["wrong", "one"]])("quiz %s pick shows why", (_name, pick) => {
  const c = play(quiz, QuizView, q);
  expect(box(c)).toBeNull();
  fireEvent.click(screen.getByText(pick));
  expect(box(c)).toContain("الجملة محتاجة two هنا.");
});

test("a revealed answer shows why; a wrong pick that can be tried again does not yet", () => {
  const c = play(gaps, GapsView, g);
  fireEvent.click(screen.getByText("make"));
  expect(box(c)).toBeNull();
  fireEvent.click(screen.getByText("وريني الإجابة"));
  expect(box(c)).toContain("معناها أعمل.");
});
