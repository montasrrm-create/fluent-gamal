import { linkedKeys, markupProblems, parseParagraph, parseStory, plainText } from "./parse";
import kind from "./kind";
import { fixture } from "./fixture";

test("a paragraph splits into text and terms; [shown|key] keeps the shown form and a lower-case key", () => {
  expect(parseParagraph("He [Stood up for|stand up for] her, [brave] boy.")).toEqual([
    { kind: "text", text: "He " },
    { kind: "term", shown: "Stood up for", key: "stand up for" },
    { kind: "text", text: " her, " },
    { kind: "term", shown: "brave", key: "brave" },
    { kind: "text", text: " boy." },
  ]);
});

test("paragraphs split on blank lines; a single line break is a space", () => {
  const paras = parseStory("One\ntwo [x].\n\n  \n\nThree.\n");
  expect(paras.map(plainText)).toEqual(["One two x.", "Three."]);
});

test("markup that is not a link is text, never HTML", () => {
  const [p] = parseStory("A <b>bold</b> & [word] move");
  expect(p?.[0]).toEqual({ kind: "text", text: "A <b>bold</b> & " });
});

test("linked keys are unique, in order", () => {
  expect(linkedKeys("[a] [B|b] [c] [A]")).toEqual(["a", "b", "c"]);
});

test("stray brackets, bars and inner spaces are reported", () => {
  expect(markupProblems("fine [a] and [b|c]")).toEqual([]);
  expect(markupProblems("a [broken link")).toHaveLength(1);
  expect(markupProblems("a | b")).toHaveLength(1);
  expect(markupProblems("[ a]")).toHaveLength(1);
  expect(markupProblems("[a| b]")).toHaveLength(1);
});

describe("schema", () => {
  test("the fixture is valid", () => {
    const r = kind.schema.safeParse(fixture);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });

  test("refuses a link whose key is not in the glossary", () => {
    const text = fixture.text.replace("[stubborn]", "[stubborn|mulish]");
    const r = kind.schema.safeParse({ ...fixture, text });
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error?.issues)).toContain("mulish");
  });

  test("refuses a glossary entry that is never linked", () => {
    const r = kind.schema.safeParse({ ...fixture, glossary: [...fixture.glossary, ["harbour", "ميناء"]] });
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error?.issues)).toContain("never linked");
  });

  test("refuses a duplicate glossary entry, a short text and stray brackets", () => {
    const [first] = fixture.glossary;
    expect(kind.schema.safeParse({ ...fixture, glossary: [...fixture.glossary, first] }).success).toBe(false);
    expect(kind.schema.safeParse({ ...fixture, text: "Too [short]." }).success).toBe(false);
    expect(kind.schema.safeParse({ ...fixture, text: `${fixture.text} [oops` }).success).toBe(false);
  });

  test("matches glossary words case-insensitively", () => {
    const text = fixture.text.replace("[stubborn]", "[Stubborn]");
    expect(kind.schema.safeParse({ ...fixture, text }).success).toBe(true);
  });
});
