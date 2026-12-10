import { isFull, placeTile, removeTile } from "./slots";

test("removing from the middle leaves a hole that the next tap fills", () => {
  let s = placeTile(placeTile(placeTile([], 2), 0), 1);   // [2, 0, 1]
  s = removeTile(s, 0);
  expect(s).toEqual([2, null, 1]);
  expect(isFull(s, 3)).toBe(false);
  s = placeTile(s, 0);
  expect(s).toEqual([2, 0, 1]);
  expect(isFull(s, 3)).toBe(true);
});

test("holes at the end are dropped", () => {
  expect(removeTile([1, null, 2], 2)).toEqual([1]);
});
