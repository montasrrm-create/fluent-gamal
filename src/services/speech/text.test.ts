import { endText, liveText } from "./text";
import { results } from "./fakes";

test("final and interim words, rebuilt from the whole list", () => {
  expect(liveText(results(["I am", true], [" going home ", false], ["", true]))).toEqual({ fin: "I am", all: "I am going home" });
  expect(liveText(results())).toEqual({ fin: "", all: "" });
});

test("at the end the interim tail is kept when it extends the final words", () => {
  expect(endText("I am", "I am going")).toBe("I am going");
  expect(endText("I am here", "I was")).toBe("I am here");
  expect(endText("", "hello")).toBe("hello");
});
