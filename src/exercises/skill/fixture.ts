// Sample data for this type (unit tests, gallery page, Playwright layout check): hp-01's skill from the old lessons.
// Long on purpose: a list, English inside Arabic lines, a long title and long term meanings.
import type { SkillData } from "./kind";

export const fixture: SkillData = {
  name: "قوس تطوّر الشخصية",
  title: "3 أسئلة تحلل بيها أي شخصية: Neville كمثال",
  html: `<p>أي شخصية حلوة في قصة (أو في الحياة) تقدر تفهمها بـ 3 أسئلة:</p>
<ol><li><b>عايز إيه؟</b> (<span class="en">motivation</span>): Neville كان عايز يخلّي أهله فخورين بيه.</li>
<li><b>خايف من إيه؟</b> (<span class="en">fear</span>): خايف يفشل، وخايف من Snape، وخايف يبان ضعيف قدام الناس.</li>
<li><b>اتغيّر إزاي؟</b> (<span class="en">character arc</span>): من ولد بيترعش لواحد بيقف قصاد الكل.</li></ol>
<p>💡 سر قوس Neville: الشجاعة ماجتش مرة واحدة. اتبنت من مواقف صغيرة: مرة يقف قصاد صحابه، ومرة يدافع عن حد. يعني الـ <span class="en">growth</span> بيحصل بخطوات صغيرة، مش بمعجزة.</p>
<p>في حياتك: لو حاسس إنك «مش هيطلع منك حاجة»، اسأل نفسك الـ 3 أسئلة، واختار موقف صغير واحد الأسبوع ده تبقى فيه أشجع حبة صغيرين.</p>`,
  terms: [
    ["motivation", "الدافع: الشخص عايز إيه"],
    ["fear", "الخوف اللي بيحرّك الشخصية"],
    ["character arc", "قوس التطوّر: الشخصية اتغيرت إزاي من الأول للآخر"],
    ["growth", "النمو / التطوّر"],
  ],
};
