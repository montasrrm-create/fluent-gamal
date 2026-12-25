// One unit of meaning per tap: a word, a whole phrasal verb (its parts may be apart), or a whole sentence.
import { exampleArticle } from "../../../server/modules/authoring/articleExample";
import { spokenTexts } from "../../../server/modules/speech/spoken";
import { analyse, type Options } from "./shared/match";
import { passageProblems } from "./shared/problems";
import type { GlossaryEntry } from "./shared/types";

const e = (en: string, extra: Partial<GlossaryEntry> = {}): GlossaryEntry => ({ en, ar: `معنى ${en}`, ...extra });
/** the meaning shown for each place where this word is written */
const tap = (text: string, word: string, glossary: GlossaryEntry[], sentences?: Options["sentences"]) => {
  const p = analyse(text, glossary, { plain: true, sentences }).paras[0]!;
  return p.tokens.flatMap((t, i) => (t.text === word ? [p.units[p.unitOf[i]!]?.ar] : []));
};
const article = (text: string, glossary: GlossaryEntry[], sentences?: { en: string; ar: string }[]) =>
  passageProblems({ title: "T", text, glossary, sentences }, { plain: true }).map(p => p.message);

test("a split phrasal verb answers from each of its parts", () => {
  const text = "She turned the offer down.", g = [e("turn down", { split: true }), e("offer")];
  expect(tap(text, "turned", g)).toEqual(["معنى turn down"]);
  expect(tap(text, "down", g)).toEqual(["معنى turn down"]);
  expect(tap(text, "offer", g)).toEqual(["معنى offer"]);
});

test("any word of a whole sentence shows the sentence, and only there", () => {
  const text = "Take it or leave it. I will take it.", g = [e("take"), e("will")];
  const whole = [{ en: "Take it or leave it.", ar: "ده آخر كلام." }];
  for (const w of ["Take", "or", "leave"]) expect(tap(text, w, g, whole)).toEqual(["ده آخر كلام."]);
  expect(tap(text, "it", g, whole)).toEqual(["ده آخر كلام.", "ده آخر كلام.", "هو / هي (لغير العاقل)"]);
  expect(tap(text, "take", g, whole)).toEqual(["معنى take"]);
});

test("one word, two meanings: `in` says which place each one is for", () => {
  const text = "I waited for an hour and sold it for ten.", g = [e("for", { ar: "لمدة", in: "for an hour" }), e("for", { ar: "بسعر", in: "sold it for ten" })];
  expect(tap(text, "for", g)).toEqual(["لمدة", "بسعر"]);
});

test("an article gets no ready-made meaning for a word that depends on its place", () => {
  expect(article("The cat is on the table.", [e("cat"), e("table")]).join()).toMatch(/2 words have no meaning: "is", "on"/);
  expect(article("The cat is on the table.", [e("cat"), e("table"), e("is"), e("on")]).join()).not.toMatch(/no meaning/);
});

test("a phrasal verb cut into words, a sentence that is not in the text, too many whole sentences", () => {
  expect(article("He gave up.", [e("gave"), e("up")]).join()).toMatch(/"give up"/);
  expect(article("He sat.", [e("sat")], [{ en: "She left.", ar: "مشيت" }]).join()).toMatch(/She left/);
  expect(article("He sat down. She left.", [e("left")], [{ en: "He sat down.", ar: "قعد" }]).join()).toMatch(/sentences/);
});

test("colour: only what the author marks, split verbs and whole sentences; names and ordinary groups stay plain", () => {
  const text = "Victor Hale gave up. He turned it off. No way! It is on the floor.";
  const g = [e("Victor Hale"), e("give up", { mark: true }), e("turn off", { split: true }), e("is"), e("on the floor")];
  const { paras } = analyse(text, g, { plain: true, sentences: [{ en: "No way!", ar: "مستحيل!" }] });
  expect(paras[0]!.units.filter(u => u.mark).map(u => u.label).sort()).toEqual(["No way!", "give up", "turn off"]);
  expect(article(text, g).join()).toMatch(/coloured expressions/);
});

test("the guide's example: every word has a meaning, and everything the page says is recorded", () => {
  expect(passageProblems(exampleArticle, { plain: true })).toEqual([]);
  const { paras } = analyse(exampleArticle.text, exampleArticle.glossary, { sentences: exampleArticle.sentences, plain: true });
  for (const p of paras) expect(p.tokens.filter((t, i) => /[a-z]/i.test(t.text) && p.unitOf[i]! < 0)).toEqual([]);
  const recorded = new Set(spokenTexts("article", exampleArticle));
  const said = [exampleArticle.title, ...paras.flatMap(p => [p.text, ...p.units.map(u => u.label)])];
  expect(said.filter(s => !recorded.has(s))).toEqual([]);
});
