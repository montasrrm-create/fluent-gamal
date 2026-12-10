// Sample data: unit tests, gallery page, Playwright layout check. Keep one LONG item to catch wrapping problems.
import type { __Pascal__Data } from "./kind";

export const fixture: __Pascal__Data = {
  items: [
    { prompt: "TODO short prompt", answer: "TODO" },
    { prompt: "TODO a much longer prompt that runs over two or three lines on a phone so the layout check sees it", answer: "TODO" },
  ],
};
