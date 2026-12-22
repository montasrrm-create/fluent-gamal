import kind from "./kind";
import { fixture } from "./fixture";
import { appendHeard, checkMission, countSentences, countWords, nudge, patterns, sameWord, sentencesAr, usesWord, wordsAr } from "./check";

const item = kind.items!(kind.schema.parse(fixture))[0]!;

test("schema: the fixture is one item; Arabic in the task or words is refused", () => {
  expect(kind.items!(kind.schema.parse(fixture))).toHaveLength(1);
  expect(kind.schema.safeParse({ task: "Write about your day." }).success).toBe(true);
  expect(kind.schema.safeParse({ task: "اكتب عن يومك" }).success).toBe(false);
  expect(kind.schema.safeParse({ task: "Write.", words: ["يستسلم"] }).success).toBe(false);
  expect(kind.schema.safeParse({ task: "Write.", extra: 1 }).success).toBe(false);
});

test("fewer than 3 English words: no verdict, a gentle Arabic nudge", () => {
  expect(checkMission(item, "  he was ")).toBeNull();
  expect(checkMission(item, "أنا كنت خايف جدًا")).toBeNull();
  expect(nudge("أنا كنت خايف")).toContain("بالإنجليزي");
  expect(nudge("he was")).toContain("3");
});

test("anything with 3+ words is done, never wrong, with counts", () => {
  const r = checkMission(item, "I like cats. They are soft! Do you?")!;
  expect(r).toMatchObject({ verdict: "done", words: 8, sentences: 3, used: [] });
  expect(r.suggest).toEqual(["give up", "stand up to"]);
});

test("lesson words used: case-insensitive, whole words, phrasal verbs inflected", () => {
  const r = checkMission(item, "Harry Gave Up once, but he stood up to Malfoy. Later it turned out he was brave.")!;
  expect(r.used).toEqual(["give up", "stand up to", "turn out", "brave / bravery"]);
  expect(r.suggest).toEqual(["find out", "catch up (with)"]);
});

test("usesWord: inflections, words in between, alternatives, no partial words", () => {
  expect(usesWord("She gives up too fast", "give up")).toBe(true);
  expect(usesWord("he gave it up", "give up")).toBe(true);
  expect(usesWord("we're catching up", "catch up (with)")).toBe(true);
  expect(usesWord("she figured out the answer", "figure out")).toBe(true);
  expect(usesWord("I keep putting it off", "put off")).toBe(true);
  expect(usesWord("he took his mum for granted", "take (someone) for granted")).toBe(true);
  expect(usesWord("the company's growth", "grow / growth")).toBe(true);
  expect(usesWord("I’m convinced", "I'm convinced (that)")).toBe(true);
  expect(usesWord("he gave me a book and I gave up", "give up")).toBe(true);
  expect(usesWord("he gave me a book upstairs", "give up")).toBe(false);
  expect(usesWord("the bravest", "brave")).toBe(false);
  expect(usesWord("upgrade", "up")).toBe(false);
});

test("helpers: patterns, sameWord, counts, Arabic numbers, mic append", () => {
  expect(patterns("catch up (with)")).toEqual([["catch", "up"]]);
  expect(patterns("worse / the worst")).toEqual([["worse"], ["the", "worst"]]);
  expect(sameWord("try", "tried")).toBe(true);
  expect(sameWord("stop", "stopped")).toBe(true);
  expect(sameWord("make", "making")).toBe(true);
  expect(sameWord("i", "is")).toBe(false);
  expect(countWords("I was scared جدًا today")).toBe(4);
  expect(countSentences("no punctuation here")).toBe(1);
  expect(countSentences("One.\nTwo\n\nThree…")).toBe(3);
  expect(wordsAr(5)).toBe("5 كلمات");
  expect(wordsAr(12)).toBe("12 كلمة");
  expect(sentencesAr(1)).toBe("جملة واحدة");
  expect(sentencesAr(2)).toBe("جملتين");
  expect(appendHeard("", "hello")).toBe("hello");
  expect(appendHeard("I was here. ", "Then I left")).toBe("I was here. Then I left");
});
