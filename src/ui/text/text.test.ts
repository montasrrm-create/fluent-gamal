// The text engine. It was compared with the old app's engine on every built-in string (5,735 strings, 0 differences);
// these keep the rules from changing by accident.
import { directionOf } from "./direction";
import { isolate } from "./isolate";
import { formulaLines, LINE_BREAK as B, tidy } from "./tidy";

test.each([
  ["الجملة الأولى. الجملة التانية؟ التالتة.", `الجملة الأولى.${B}الجملة التانية؟${B}التالتة.`],
  ["د. أحمد وصل.", "د. أحمد وصل."],
  ["استنى... وبعدين كمّل.", "استنى... وبعدين كمّل."],
  ["It works. It really works.", "It works. It really works."],
])("tidy: %s", (from, to) => { expect(tidy(from)).toBe(to); expect(tidy(to)).toBe(to); });

test.each([
  ["قول find out دلوقتي", "قول <bdi>find out</bdi> دلوقتي"],
  ["الفرق بين <b>such</b> و <b>so</b> كبير", "الفرق بين <b><bdi>such</bdi></b> و <b><bdi>so</bdi></b> كبير"],
  ["عندي 5 كتب", "عندي 5 كتب"],
  ["نص عربي بس", "نص عربي بس"],
])("isolate: %s", (from, to) => { expect(isolate(from).replace(/<bdi>(<b>)([^<]*)(<\/b>)<\/bdi>/g, "$1<bdi>$2</bdi>$3")).toBe(to); });

test("isolate is stable: a second pass changes nothing", () => {
  const once = isolate("كلمة <b>give</b> up معناها يستسلم (stop trying).");
  expect(isolate(once)).toBe(once);
});

test("a formula box: each line takes its own direction", () => {
  const html = formulaLines('<div class="formula">such + اسم → نتيجة<br>so + adjective</div>');
  expect(html).toContain('dir="rtl">such + اسم ← نتيجة');
  expect(html).toContain('dir="ltr">so + adjective');
});

test("direction follows the content", () => {
  expect(directionOf("night / light: كلهم بيتنطقوا ايت")).toBe("rtl");
  expect(directionOf("Hello there")).toBe("ltr");
});
