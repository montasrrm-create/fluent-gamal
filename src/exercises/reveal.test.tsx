// «وريني الإجابة» shows the answer where the learner is looking, and the item takes no more answers.
import { render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { KINDS } from "./kinds.gen";
import { VIEWS } from "./views.gen";
import GapsView from "./gaps/View";
import MatchView from "./match/View";
import OrderView from "./order/View";
import QuizView from "./quiz/View";
import { toItem } from "./order/kind";

const none = () => { throw new Error("no answer may be taken after the reveal"); };
const buttons = () => screen.getAllByRole<HTMLButtonElement>("button");

test("gaps: the word is in its place and the choices are closed", () => {
  render(<GapsView revealed onResult={none} item={{ before: "I ", after: " tea.", answer: "drink", choices: ["walk", "drink"] } as never} />);
  expect(document.querySelector("p[lang=en]")?.textContent).toBe("I drink tea.");
  buttons().forEach(b => { b.click(); });
});

test("order: the right sentence is on the line, without the red of a wrong try", () => {
  render(<OrderView revealed onResult={none} item={toItem({ en: "The cat saw the other cat", ar: "القطة" }, 0)} />);
  expect(screen.getByLabelText("الإجابة").textContent).toBe("Thecatsawtheothercat");
  expect(screen.queryByText(/الكلمات الحمرا/)).toBeNull();
  buttons().forEach(b => { b.click(); });
});

test("matching: every word sits beside its own meaning", () => {
  render(<MatchView revealed onResult={none} item={{ pairs: [["one", "واحد"], ["two", "اتنين"], ["six", "ستة"]], left: [2, 0, 1], right: [1, 2, 0] } as never} />);
  expect(buttons().map(b => b.textContent)).toEqual(["one", "two", "six", "واحد", "اتنين", "ستة"]);
  buttons().forEach(b => { b.click(); });
});

test("quiz: the right option is marked", () => {
  render(<QuizView revealed onResult={none} item={{ q: "2 + 2?", options: ["3", "4"], answer: 1 } as never} />);
  expect(buttons().every(b => b.disabled)).toBe(true);
});

test("a type that says revealInPlace is an exercise with an answer and a View", () => {
  const list = Object.values(KINDS).filter(k => k.revealInPlace);
  expect(list.map(k => k.type).sort()).toEqual(["gaps", "match", "order", "quiz"]);
  list.forEach(k => { expect(k.reveal).toBeTypeOf("function"); expect((VIEWS as unknown as Record<string, ComponentType>)[k.type]).toBeTruthy(); });
});
