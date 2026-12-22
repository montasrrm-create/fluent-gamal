// One sentence per line, and nothing else is touched.
import { LINE_BREAK as B, tidy } from "./tidy";

test.each([
  ["splits sentences", "الجملة الأولى. الجملة التانية؟ التالتة.", `الجملة الأولى.${B}الجملة التانية؟${B}التالتة.`],
  ["splits before a bold word", "<b>سامي</b> بيتعلم. <b>نور</b> مبرمجة.", `<b>سامي</b> بيتعلم.${B}<b>نور</b> مبرمجة.`],
  ["splits before a sentence that opens in English", "قال كلمته. Give up معناها يستسلم.", `قال كلمته.${B}Give up معناها يستسلم.`],
  ["decimals", "السعر 3.5 جنيه بس.", "السعر 3.5 جنيه بس."],
  ["abbreviation", "د. أحمد وصل.", "د. أحمد وصل."],
  ["numbered item", "1. اكتب الجملة.", "1. اكتب الجملة."],
  ["ellipsis", "استنى... وبعدين كمّل.", "استنى... وبعدين كمّل."],
  ["English text", "He left. She stayed.", "He left. She stayed."],
  ["an English example gets its own line", "أوقات خلصت: We sold it last year.", `أوقات خلصت:${B}We sold it last year.`],
  ["a short form stays on the line", "المقارنة: good ← better", "المقارنة: good ← better"],
  ["paragraphs", "<p>أول.</p> <p>تاني.</p>", "<p>أول.</p> <p>تاني.</p>"],
])("%s", (_name, from, to) => { expect(tidy(from)).toBe(to); expect(tidy(to)).toBe(to); });
