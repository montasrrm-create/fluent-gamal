import { describe, expect, it } from "vitest";
import { normalizeContent, normalizeText } from "../../../server/modules/authoring/text/normalize.ts";

describe("W6 drops the mark only when it would look misplaced", () => {
  it.each([
    "<p>رتّب الجملة كده (Who + Action + Detail).</p>",
    "<p>تصرف الفعل في الماضي بعد didn't:</p><ul><li>went</li></ul>",
    "<p>المعادلة بعد didn't:</p><div class=\"formula\">V1</div>",
    "الأمثلة بعد didn't:\n• go",
  ])("keeps: %s", text => expect(normalizeText(text).text).toContain(text.includes("Detail") ? "Detail)." : "didn't:"));

  it("still drops a mark glued to the English at the end of a line", () => {
    expect(normalizeText("<p>يبقى نستخدم have / has + V3:</p><p>مثال</p>").text).toContain("V3</p>");
  });
  it("says what each rule code means", () => {
    expect(normalizeContent({ a: "يبقى الحرف up." }).summary?.rules.W6).toContain("dropped");
  });
});
