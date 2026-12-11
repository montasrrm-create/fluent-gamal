import { decodeEntities, parseRich } from "./richParse";

test("allowed tags become elements with only en/formula classes", () => {
  expect(parseRich("قول <b class='en'>should have</b> هنا")).toEqual([
    { kind: "text", text: "قول " },
    { kind: "el", tag: "b", classes: ["en"], children: [{ kind: "text", text: "should have" }] },
    { kind: "text", text: " هنا" },
  ]);
  expect(parseRich('<span class="foo formula" onclick="x">a</span>')).toEqual([
    { kind: "el", tag: "span", classes: ["formula"], children: [{ kind: "text", text: "a" }] },
  ]);
});

test("unknown tags are dropped (their text stays as text), stray closers ignored, unclosed tags closed", () => {
  expect(parseRich("<script>alert(1)</script></i>ok")).toEqual([{ kind: "text", text: "alert(1)ok" }]);
  expect(parseRich('<a href="x">link</a>')).toEqual([{ kind: "text", text: "link" }]);
  expect(parseRich("<ul><li>one<li>two</ul>after")).toEqual([
    { kind: "el", tag: "ul", classes: [], children: [
      { kind: "el", tag: "li", classes: [], children: [
        { kind: "text", text: "one" },
        { kind: "el", tag: "li", classes: [], children: [{ kind: "text", text: "two" }] },
      ] },
    ] },
    { kind: "text", text: "after" },
  ]);
});

test("br is a leaf, markers become icons, entities and Arabic digits are decoded", () => {
  expect(parseRich("a<br>b<br/>")).toEqual([
    { kind: "text", text: "a" }, { kind: "el", tag: "br", classes: [], children: [] },
    { kind: "text", text: "b" }, { kind: "el", tag: "br", classes: [], children: [] },
  ]);
  expect(parseRich("✅ صح ❌️ غلط 💡")).toEqual([
    { kind: "icon", name: "circle-check" }, { kind: "text", text: " صح " },
    { kind: "icon", name: "circle-x" }, { kind: "text", text: " غلط " }, { kind: "icon", name: "lightbulb" },
  ]);
  expect(parseRich("5 &lt; 6 &amp; ٣")).toEqual([{ kind: "text", text: "5 < 6 & 3" }]);
  expect(decodeEntities("&#39;&#x41;&bogus;")).toBe("'A&bogus;");
});

test("text that looks like markup after decoding stays text", () => {
  expect(parseRich("&lt;b&gt;x&lt;/b&gt;")).toEqual([{ kind: "text", text: "<b>x</b>" }]);
});
