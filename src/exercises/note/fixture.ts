// Sample data for this type (unit tests, gallery page, Playwright layout check): hp-03's note from the old lessons.
// Long on purpose: several paragraphs, English inside Arabic lines, a long example sentence.
import type { NoteData } from "./kind";

export const fixture: NoteData = {
  title: "الندم عن حاجة في الماضي",
  html: `<p>لما تتكلم عن حاجة <b>ماحصلتش في الماضي</b> وتتخيل لو كانت حصلت:</p>
<p class="en"><b>If + had + V3, … would have + V3</b></p>
<p>«لو كنت عرفت إنك جاي، كنت جهزت الغدا» =</p>
<p class="en"><b>If I had known you were coming, I would have made lunch.</b></p>
<p>❌ أشهر غلطة: <span class="en">if I would know… I would make</span>. الـ <b>would</b> مابتدخلش جنب <b>if</b> أبدًا.</p>
<p>وعشان تلوم حد (أو نفسك): <b class="en">should have + V3</b> = «كان المفروض…»<br>
<span class="en">You should have told me!</span> = كان المفروض تقولّي!</p>`,
  examples: [
    "If I had studied, I would have passed.",
    "If Harry had listened to Hermione, he wouldn't have got into trouble.",
    "I should have called you.",
    "You shouldn't have said that.",
  ],
};
