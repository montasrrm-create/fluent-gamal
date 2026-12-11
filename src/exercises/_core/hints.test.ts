import { initials } from "./hints";

test("first letters stay, the rest becomes blanks, punctuation kept", () => {
  expect(initials("I want to go home.")).toBe("I w___ t_ g_ h___.");
  expect(initials("Don't stop!")).toBe("D____ s___!");
});
