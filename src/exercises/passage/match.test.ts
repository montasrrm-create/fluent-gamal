import { inflections } from "./shared/inflect";
import { analyse } from "./shared/match";
import type { GlossaryEntry } from "./shared/types";

const e = (en: string, extra: Partial<GlossaryEntry> = {}): GlossaryEntry => ({ en, ar: `معنى ${en}`, ...extra });

/** the written words of the unit a tap on `word` shows (the n-th occurrence), and its label */
function tap(text: string, glossary: GlossaryEntry[], word: string, nth = 0) {
  const para = analyse(text, glossary).paras[0]!;
  const i = para.tokens.flatMap((t, k) => (t.text === word ? [k] : []))[nth]!;
  const unit = para.units[para.unitOf[i]!];
  return unit && { label: unit.label, parts: unit.tokens.map(k => para.tokens[k]!.text), ar: unit.ar };
}

test("the longest unit wins: run out of, not run out", () => {
  const g = [e("run"), e("run out"), e("run out of")];
  expect(tap("We run out of time.", g, "out")).toMatchObject({ label: "run out of", parts: ["run", "out", "of"] });
});

test("inflected and irregular forms match the base entry", () => {
  const g = [e("pick up"), e("run out of"), e("give up"), e("write"), e("study"), e("stop"), e("lie")];
  expect(tap("She picked up.", g, "up")?.label).toBe("pick up");
  expect(tap("We were running out of milk.", g, "of")?.label).toBe("run out of");
  expect(tap("We ran out of milk.", g, "ran")?.label).toBe("run out of");
  expect(tap("He has given up.", g, "given")?.label).toBe("give up");
  for (const w of ["writes", "wrote", "written", "writing"]) expect(tap(`It ${w}.`, g, w)?.label).toBe("write");
  for (const w of ["studies", "studied", "studying", "stopped", "stopping", "lying"]) expect(tap(`It ${w}.`, g, w)?.label).toMatch(/study|stop|lie/);
});

test("separated phrasal verb: both parts are one unit, the object keeps its own meaning", () => {
  const g = [e("pick up", { split: true }), e("book")];
  expect(tap("Pick it up now.", g, "Pick")?.parts).toEqual(["Pick", "up"]);
  expect(tap("Pick it up now.", g, "up")?.label).toBe("pick up");
  expect(tap("Pick it up now.", g, "it")).toMatchObject({ label: "it", parts: ["it"] });
  expect(tap("She picked the big red book up.", g, "picked")?.parts).toEqual(["picked", "up"]);
  expect(tap("She picked the big red book up.", g, "book")?.label).toBe("book");
});

test("no split without the flag, past 4 words, across punctuation, or across another clause", () => {
  const g = [e("pick up", { split: true }), e("turn on", { split: true }), e("pick"), e("up"), e("turn")];
  expect(tap("Pick it up.", [e("pick up"), e("pick")], "Pick")?.label).toBe("pick");
  expect(tap("Pick the very big red book up.", [...g, e("big"), e("red"), e("book")], "Pick")?.label).toBe("pick");
  expect(tap("Pick this, then up you go.", g, "Pick")?.label).toBe("pick");
  expect(tap("Turn to the left on Monday.", g, "Turn")?.label).toBe("turn");
});

test("[shown|key] links join what automatic matching cannot see", () => {
  const g = [e("pick up"), e("put up with")];
  const text = "Please [pick|pick up] that very large and heavy box [up|pick up] today.";
  expect(tap(text, g, "pick")?.parts).toEqual(["pick", "up"]);
  expect(analyse(text, g).paras[0]!.text).not.toMatch(/[[\]|]/);
  expect(analyse("I [put|put up with] it.", g).links[0]).toMatch(/only part/);
  expect(analyse("A [cat|dog] sat.", g).links[0]).toMatch(/matches no glossary/);
  expect(analyse("Read items[0] now.", g).links).toEqual([]);
});

test("punctuation is never part of a word, and it ends a unit", () => {
  const g = [e("give up"), e("give")];
  const para = analyse("\"Give up!\", she said (loudly)... I give, up to you.", g).paras[0]!;
  expect(para.tokens.every(t => /^[\p{L}\p{N}'’.]+$/u.test(t.text))).toBe(true);
  expect(tap("I give, up to you.", g, "give")?.label).toBe("give");
});

test("contractions, curly apostrophes, possessives and capitals", () => {
  const g = [e("developer"), e("API"), e("look after")];
  const text = "Don’t worry. It's the DEVELOPER’s job; I'm fine. An api. LOOKS After it.";
  expect(tap(text, g, "Don’t")?.ar).toBeTruthy();
  expect(tap(text, g, "It's")?.ar).toBeTruthy();
  expect(tap(text, g, "DEVELOPER’s")?.label).toBe("developer");
  expect(tap(text, g, "api")?.label).toBe("API");
  expect(tap(text, g, "After")?.label).toBe("look after");
  expect(analyse(text, g).missing).toEqual(["worry", "job", "fine"]);
});

test("hyphens: a hyphenated unit is one, otherwise each part has its meaning", () => {
  const g = [e("state-of-the-art"), e("well"), e("known"), e("pull request")];
  expect(tap("A state-of-the-art tool.", g, "art")?.parts).toEqual(["state", "of", "the", "art"]);
  expect(tap("A well-known thing.", g, "known")?.label).toBe("known");
  expect(tap("Two pull requests.", g, "requests")?.label).toBe("pull request");
});

test("repeated words: every occurrence is its own unit; the author's entry wins over the built-in one", () => {
  const g = [e("pick up", { split: true }), e("will", { ar: "وصية" })];
  const text = "Pick it up, then pick up his will.";
  expect(tap(text, g, "up", 0)?.parts).toEqual(["Pick", "up"]);
  expect(tap(text, g, "up", 1)?.parts).toEqual(["pick", "up"]);
  expect(tap(text, g, "will")?.ar).toBe("وصية");
  expect(analyse(text, g).paras[0]!.units.filter(u => u.label === "pick up")).toHaveLength(2);
});

test("forms add what the rules miss; numbers need no meaning; unused entries are reported", () => {
  const g = [e("child", { forms: ["children"] }), e("banana"), e("e.g.", { ar: "مثلا" })];
  const found = analyse("The children are 12, e.g. 2024.\n\nThe end.", g);
  expect(found.paras).toHaveLength(2);
  expect(found.missing).toEqual(["end"]);
  expect(found.unused).toEqual([1]);
});

test("a unit never crosses a paragraph", () => {
  expect(analyse("I give\n\nup.", [e("give up")]).unused).toEqual([0]);
});

test("inflections", () => {
  expect(inflections("plan")).toEqual(expect.arrayContaining(["plans", "planned", "planning"]));
  expect(inflections("make")).toEqual(expect.arrayContaining(["makes", "made", "making"]));
  expect(inflections("go")).toEqual(expect.arrayContaining(["goes", "went", "gone", "going"]));
  expect(inflections("the")).toEqual(["the"]);
});
