// Sample data for this type: used by the unit tests, the gallery page and the Playwright layout check.
// Keep one LONG sentence in it, so a wrapping problem shows up in the gallery before it reaches a learner.
import type { GapsData } from "./kind";

export const fixture: GapsData = {
  items: [
    { text: "I ___ coffee every morning before work.", answer: "drink" },
    { text: "She ___ to the office because the weather was nice and the traffic was terrible this morning.", answer: "walked" },
    { text: "They ___ a lot of money on their first business, but they learned how to price their product properly.", answer: "lost" },
  ],
};
