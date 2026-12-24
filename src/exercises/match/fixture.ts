// Sample data: unit tests, gallery page, Playwright layout check. Keeps one LONG Arabic meaning and a long
// English phrase, so a wrapping problem in the two columns shows up at 360px before it reaches a learner.
import type { MatchData } from "./kind";

export const fixture: MatchData = {
  pairs: [
    ["give up", "يستسلم / يبطّل", "<p>كلمة give لوحدها معناها «يدّي»، بس مع up المعنى بيتغيّر خالص ويبقى «يستسلم».</p><p>تخيّل واحد بيلعب ورفع إيديه لفوق وقال «خلاص»: ده give up.</p>"],
    ["find out", "يعرف / يكتشف"],
    ["brave", "شجاع"],
    ["look forward to", "يستنّى حاجة وهو مبسوط ومتحمّس إنها تحصل قريب"],
    ["tired", "تعبان"],
    ["run out of", "يخلص منه (الحاجة تخلص)"],
  ],
};
