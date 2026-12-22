import kind, { toItem } from "./kind";
import { fixture } from "./fixture";
import { boardResult, boardVerdict, isPair } from "./check";
import { columnOrders, shuffledIndices } from "./shuffle";

test("schema accepts the fixture; refuses too few/many pairs, repeated words or meanings, Arabic on the left", () => {
  expect(kind.schema.safeParse(fixture).success).toBe(true);
  const ok = (pairs: unknown) => kind.schema.safeParse({ pairs }).success;
  const four: [string, string][] = [["brave", "شجاع"], ["tired", "تعبان"], ["give up", "يستسلم"], ["find out", "يكتشف"]];
  expect(ok(four)).toBe(true);
  expect(ok(four.slice(0, 3))).toBe(false);
  expect(ok([...four, ...four.map(([e, a]) => [e + "x", a + "ة"]), ["one", "واحد"]])).toBe(false);
  expect(ok([...four.slice(0, 3), ["Brave", "جريء"]])).toBe(false);
  expect(ok([...four.slice(0, 3), ["bold", "شجاع"]])).toBe(false);
  expect(ok([...four.slice(0, 3), ["شجاع", "brave"]])).toBe(false);
});

test("fixture keeps a long meaning to catch wrapping", () => {
  expect(fixture.pairs.some(([, ar]) => ar.length >= 40)).toBe(true);
});

test("one item per step: the whole board, shuffled the same way every time, columns never row-aligned in full", () => {
  const items = kind.items!(kind.schema.parse(fixture));
  expect(items).toHaveLength(1);
  const a = items[0]!, b = toItem(kind.schema.parse(fixture));
  expect(a).toEqual(b);
  expect([...a.left].sort()).toEqual(fixture.pairs.map((_p, k) => k));
  expect([...a.right].sort()).toEqual(fixture.pairs.map((_p, k) => k));
  for (let seed = 0; seed < 300; seed++) for (const n of [4, 6, 8]) {
    const { left, right } = columnOrders(n, seed);
    expect(right.join()).not.toBe(left.join());
  }
  expect(shuffledIndices(6, 9)).toEqual(shuffledIndices(6, 9));
});

test("a pair is right only when both taps are the same pair", () => {
  expect(isPair(2, 2)).toBe(true);
  expect(isPair(2, 3)).toBe(false);
});

test("a finished board is right, close or done, never wrong; tries count the wrong pairs", () => {
  expect(boardResult(0)).toEqual({ verdict: "right", tries: 1 });
  expect(boardResult(1)).toEqual({ verdict: "close", tries: 2 });
  expect(boardResult(2)).toEqual({ verdict: "close", tries: 3 });
  expect(boardResult(3)).toEqual({ verdict: "done", tries: 4 });
  for (let w = 0; w < 20; w++) expect(boardVerdict(w)).not.toBe("wrong");
});

test("reveal lists every pair", () => {
  const item = kind.items!(kind.schema.parse(fixture))[0]!;
  expect(kind.reveal!(item)).toContain(`${fixture.pairs[0]![0]} = ${fixture.pairs[0]![1]}`);
});
