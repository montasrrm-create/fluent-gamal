import { countWords, grade, hasTerm, isFilled, plainTerm, rightAnswer } from "./shared/grade";
import { keyOf, mixed } from "./shared/key";
import type { ChoiceQ, FieldsQ, MatchQ, OrderQ, WriteQ } from "./shared/types";

const one: ChoiceQ = { type: "choice", q: "Pick", options: [{ text: "a", right: true, why: "صح" }, { text: "b", why: "غلط" }, { text: "c", why: "برضه" }] };
const many: ChoiceQ = { ...one, options: [{ text: "a", right: true, why: "1" }, { text: "b", right: true, why: "2" }, { text: "c", why: "3" }] };
const fields: FieldsQ = { type: "fields", q: "Fill", hint: "h", fields: [{ label: "name", accept: ["wp_next_scheduled"], why: "ليه", wrong: [{ is: ["wp_cron"], why: "دي غيرها" }] }, { label: "op", accept: ["==="], why: "ليه" }] };
const match: MatchQ = { type: "match", q: "Match", hint: "h", pairs: [{ left: "1", right: "x", why: "" }, { left: "2", right: "x", why: "" }, { left: "3", right: "y", why: "" }] };
const order: OrderQ = { type: "order", q: "Order", hint: "h", items: ["a", "b", "c"], why: "" };
const write: WriteQ = { type: "write", q: "Write", words: 5, model: "It expires, so the code fetches the rates again.", why: "", criteria: [{ name: "الوقت", need: [["expir*"]], tip: "t1" }, { name: "الحل", need: [["fetch*", "call*"], ["again"]], tip: "t2" }] };

test("the right answer of every type passes its own rules", () => {
  for (const q of [one, many, fields, match, order, write]) expect(grade(q, rightAnswer(q))).toMatchObject({ ok: true, share: 1 });
});
test("one option: the last pick counts, and it brings its own explanation", () => {
  expect(grade(one, [1])).toMatchObject({ ok: false, parts: [{ at: 1, ok: false, note: "غلط" }] });
  expect(grade(one, [1, 0]).ok).toBe(true);
});
test("tick all: says how many are missing, and a wrong extra costs", () => {
  expect(grade(many, [0])).toMatchObject({ ok: false, missing: 1, share: 0.5 });
  expect(grade(many, [0, 1, 2])).toMatchObject({ ok: false, share: 0.5 });
  expect(grade(many, [0, 1, 2]).missing).toBeUndefined();
});
test("a field accepts the way people type a name, and knows the typical mistake", () => {
  for (const typed of ["wp_next_scheduled", " WP_Next_Scheduled() ", "`wp_next_scheduled`", "wp_next_scheduled( )."]) expect(grade(fields, [typed, "==="]).ok).toBe(true);
  expect(grade(fields, ["wp_cron()", "=="]).parts).toEqual([{ at: 0, ok: false, note: "دي غيرها" }, { at: 1, ok: false }]);
  expect(plainTerm("$post_id")).toBe(plainTerm("post_id"));
  expect(plainTerm("١٧٢")).toBe("172");
});
test("pairs with the same right side may be swapped; order may not", () => {
  expect(grade(match, [1, 0, 2]).ok).toBe(true);
  expect(grade(match, [2, 0, 1]).ok).toBe(false);
  expect(grade(order, [0, 2, 1])).toMatchObject({ ok: false, share: 1 / 3 });
});
test("writing: too short is not a try; the reply names what is missing", () => {
  expect(grade(write, "It expires")).toMatchObject({ ok: false, short: 3, parts: [] });
  expect(grade(write, "The copy will expire after one hour")).toMatchObject({ ok: false, share: 0.5, parts: [{ at: 0, ok: true }, { at: 1, ok: false, note: "t2" }] });
  expect(countWords("هو wp_next_scheduled() returns false.")).toBe(3);
});
test("a term is a whole word, an ending is asked for with a star, a space also means a hyphen", () => {
  expect(hasTerm("it is false.", "false")).toBe(true);
  expect(hasTerm("falsely", "false")).toBe(false);
  expect(hasTerm("Expiration time", "expir*")).toBe(true);
  expect(hasTerm("a one-hour copy", "one hour")).toBe(true);
  expect(hasTerm("get_transient() is", "transient")).toBe(false);
});
test("whatever was saved never breaks the check", () => {
  for (const q of [one, many, fields, match, order, write]) for (const bad of ["", [], [null], ["x"], [99], "text"] as never[]) expect(grade(q, bad).ok).toBe(false);
  expect(isFilled(match, [0, null, 1])).toBe(false);
  expect(isFilled(fields, ["a", "b"])).toBe(true);
});
test("the key follows the question, not its explanations; mixing is stable and never in order", () => {
  expect(keyOf({ ...one, options: one.options.map(o => ({ ...o, why: "شرح تاني" })) })).toBe(keyOf(one));
  expect(keyOf({ ...one, q: "Other" })).not.toBe(keyOf(one));
  for (const n of ["a", "b", "c", "d"]) { expect(mixed(4, n)).toEqual(mixed(4, n)); expect(mixed(4, n)).not.toEqual([0, 1, 2, 3]); expect([...mixed(4, n)].sort()).toEqual([0, 1, 2, 3]); }
});
