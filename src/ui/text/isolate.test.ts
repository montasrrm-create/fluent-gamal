// The rules of the mixed-text engine, one test per rule (ported from the first engine, which was checked in a real
// browser on every page). They are decisions: change one only on purpose, and run `npm run audit:text` after it.
import { isolate as B } from "./isolate";
import { formulaLines as LINES, tidy } from "./tidy";

const eq = (a: unknown, b: unknown) => { expect(a).toBe(b); };
const has = (s: string, re: RegExp) => { expect(s).toMatch(re); };
const bdis = (h: string) => (h.match(/<bdi>/g) ?? []).length;

test("formatting inside an English run keeps ONE isolate (i, span.en, b, code)", () => {
  eq(B("find <i>out</i> = يكتشف"), "<bdi>find <i>out</i></bdi> = يكتشف");
  eq(bdis(B(`المصطلح <span class="en">product</span>-market fit مهم`)), 1);
  eq(bdis(B("الـ <b>Software</b> Architecture بتاعتك")), 1);
  eq(bdis(B("اكتب <code>npm</code> install في الترمينال")), 1);
});
test("entities stay inside the run: P&amp;L is one isolate", () => {
  eq(B("اقرا الـ P&amp;L كويس"), "اقرا الـ <bdi>P&amp;L</bdi> كويس");
});
test("a function keeps its empty brackets, a variable its $", () => {
  eq(B("صفحة wp_schedule_event()"), "صفحة <bdi>wp_schedule_event()</bdi>");
  eq(B("time() بترجّع الوقت، و get_option()."), "<bdi>time()</bdi> بترجّع الوقت، و <bdi>get_option()</bdi>.");
  eq(B("لو $wp_error متساب"), "لو <bdi>$wp_error</bdi> متساب");
  eq(B("فاضي () هنا"), "فاضي () هنا");
});
test("numbers + English unit, lists with slashes", () => {
  eq(B("فيه 5 GB بس"), "فيه <bdi>5 GB</bdi> بس");
  eq(bdis(B("القيم: Fresh / Honest / Slow")), 1);
});
test("numbers alone and Arabic alone are untouched", () => {
  for (const s of ["سنة 1997 كانت صعبة", "مفيش إنجليزي هنا", "من <bdi>6</bdi> دروس"]) eq(B(s), s);
});
test("sentence punctuation: a mark that ends the Arabic line belongs to it", () => {
  eq(B("قال: So what?"), "قال: <bdi>So what</bdi>?");
  eq(B("ابدأ بـ Neville never gave up. وبعدين"), "ابدأ بـ <bdi>Neville never gave up</bdi>. وبعدين");
  eq(B("هل نحتاج Cache؟"), "هل نحتاج <bdi>Cache</bdi>؟");
});
test("idempotent: a second pass changes nothing", () => {
  for (const s of ["find <i>out</i> = يكتشف · give <i>up</i> = يستسلم", "اقرا الـ P&amp;L", "قال: Neville never gave up.", "<b>give</b> = يدي، بس <b>give up</b> = يستسلم"]) {
    const once = B(s); eq(B(once), once);
  }
});
test("block tags split runs; bold around Arabic is kept", () => {
  eq(B("<p>one</p><p>two</p>"), "<p><bdi>one</bdi></p><p><bdi>two</bdi></p>");
  eq(B("<b>give up = يستسلم</b>"), "<b><bdi>give up</bdi> = يستسلم</b>");
});
test("runs that cross tags stay ONE isolate and the HTML stays well nested", () => {
  eq(B(`مثال: <span class="en"><b>Before running</b> the app, <b>install</b> it.</span>`), `مثال: <span class="en"><bdi><b>Before running</b> the app, <b>install</b> it.</bdi></span>`);
  eq(B("Hello world."), "<bdi>Hello world.</bdi>");   // a line of its own is turned to ltr by Rich/lines.ts
  eq(B("المستقبل في الـ passive: <b>will be</b> + V3."), "المستقبل في الـ <bdi>passive: <b>will be</b> + V3</bdi>.");
  const h = B(`كلمة قصيرة ← <span class="en">-er than / the -est</span>: <span class="en">fast</span> → <span class="en">faster</span>`);
  eq(bdis(h), 1);
  eq(h, `كلمة قصيرة ← <bdi><span class="en">-er than / the -est</span>: <span class="en">fast</span> → <span class="en">faster</span></bdi>`);
});
test("brackets and quotes opened in Arabic stay outside the isolate", () => {
  eq(B("الخلفية (past continuous): الناس"), "الخلفية (<bdi>past continuous</bdi>): الناس");
  eq(B("قال «So what?» وسكت"), "قال «<bdi>So what?</bdi>» وسكت");
  eq(B(`قال "So what?" وسكت`), `قال <bdi>"So what?"</bdi> وسكت`);
  eq(B("القاعدة: is → was (في الماضي)"), "القاعدة: <bdi>is → was</bdi> (في الماضي)");
});
test("left-to-right boxes (.formula, .en, options): Arabic runs are isolated instead", () => {
  const L = (h: string) => B(h, "ltr");
  eq(L("find <i>out</i> = يكتشف · give <i>up</i> = يستسلم"), "find <i>out</i> = <bdi>يكتشف</bdi> · give <i>up</i> = <bdi>يستسلم</bdi>");
  eq(L("look up to = يقتدي بـ · put off = يأجل"), "look up to = <bdi>يقتدي بـ</bdi> · put off = <bdi>يأجل</bdi>");
  eq(L("night / light — كلهم بيتنطقوا «-ايت»"), "night / light — <bdi>كلهم بيتنطقوا «-ايت»</bdi>");
  eq(L("be + V3 (للماضي)"), "be + V3 (<bdi>للماضي</bdi>)");
  eq(L("مستني بحماس"), "<bdi>مستني بحماس</bdi>");
  eq(L("Plain English."), "Plain English.");
  const once = L(B("find out = يكتشف · give up = يستسلم")); eq(L(once), once);
});
test("escaped user text (arT): quotes and ampersands", () => {
  eq(B("درس &quot;Pitch&quot; في R&amp;D"), `درس <bdi>"Pitch"</bdi> في <bdi>R&amp;D</bdi>`);
});
test("two touching isolates are merged into one", () => {
  eq(bdis(B("<code>a</code> <code>b</code> هنا").replace(/<code>.*?<\/code>/g, "")), 1);
});
test("trailing . : , ; belong to the Arabic sentence and stay outside", () => {
  eq(B("بتدي punch."), "بتدي <bdi>punch</bdi>.");
  eq(B("بعد رقم من غير s."), "بعد رقم من غير <bdi>s</bdi>.");
  eq(B("فبنقول a. مش an."), "فبنقول <bdi>a</bdi>. مش <bdi>an</bdi>.");
  eq(B("في الـ U.S. وكمان 9 a.m. الصبح"), "في الـ <bdi>U.S.</bdi> وكمان <bdi>9 a.m.</bdi> الصبح");
  eq(B("Pitch: كلام"), "<bdi>Pitch</bdi>: كلام");
  eq(B("However, ده مهم"), "<bdi>However</bdi>, ده مهم");
  eq(B("الحد الأقصى 50."), "الحد الأقصى 50.");
  eq(B("كتب وأفلام etc. وغيره"), "كتب وأفلام <bdi>etc.</bdi> وغيره");
  eq(B("أول should've، تاني must've"), "أول <bdi>should\u2019ve</bdi>، تاني <bdi>must\u2019ve</bdi>".replace(/\u2019/g, "'"));
});
test("a formula box: every line takes the direction of what it says", () => {
  const f = LINES('<div class="formula">should have + V3 = كان المفروض (ماحصلش)<br>ever / never → have + V3<br>ناس → who</div>');
  has(f, /<span class="fl" dir="rtl">should have \+ V3 = كان المفروض \(ماحصلش\)<\/span>/);
  has(f, /<span class="fl" dir="ltr">ever \/ never → have \+ V3<\/span>/);
  has(f, /<span class="fl" dir="rtl">ناس ← who<\/span>/);          // the arrow points the way the line reads
  eq(LINES(f), f);                                                // idempotent
  eq(LINES("<p>مش formula</p>"), "<p>مش formula</p>");
});
test("Arabic next to an English isolate that already exists is isolated alone (never wrapped together with it)", () => {
  eq(B("<bdi><b>flow / though</b></bdi> — كلهم «-أو»", "ltr"), "<bdi><b>flow / though</b></bdi> — <bdi>كلهم «-أو»</bdi>");
});
test("numeric expressions are one isolate: 150,000 ÷ 0.25 = 600, 4–6, 2026-11-03, 10% = 500, 10:30", () => {
  eq(B("الناتج 150,000 ÷ 0.25 = 600 كويس"), "الناتج <bdi>150,000 ÷ 0.25 = 600</bdi> كويس");
  eq(B("المدى 4–6 دقايق"), "المدى <bdi>4–6</bdi> دقايق");
  eq(B("التاريخ 2026-11-03 مهم"), "التاريخ <bdi>2026-11-03</bdi> مهم");
  eq(B("مقابل 10% = 500 ألف"), "مقابل <bdi>10%</bdi> = 500 ألف");        // "=" said in an Arabic sentence reads from right to left
  eq(B("يعني 60 ÷ 400 = 15 تقريبًا"), "يعني <bdi>60 ÷ 400 = 15</bdi> تقريبًا");
  eq(B("عندي 3 كتب و5 أقلام"), "عندي 3 كتب و5 أقلام");   // plain numbers are left alone
});
test("a percentage keeps its sign on the right of the number, whatever the words around it", () => {
  eq(B("خد 20% من الشركة"), "خد <bdi>20%</bdi> من الشركة");
  eq(B("النسبة 12.5%."), "النسبة <bdi>12.5%</bdi>.");
  eq(B(B("خد 20% من الشركة")), "خد <bdi>20%</bdi> من الشركة");
  eq(B(B("مقابل 10% = 500 ألف")), B("مقابل 10% = 500 ألف"));
});
test("an English template with Arabic placeholders in [ ] is ONE isolate", () => {
  eq(B("الوصفة: You're as [صفة] as [حاجة] ده"), "الوصفة: <bdi>You're as [صفة] as [حاجة]</bdi> ده");
});
test("an ellipsis followed by a full stop stays together, and two English sentences in a row merge into one isolate", () => {
  eq(B("قول: I have… since… / for…. I have made mistakes, but…"), "قول: <bdi>I have… since… / for…. I have made mistakes, but…</bdi>");
});
test("a number after \"word:\" goes with the Arabic after it", () => {
  eq(B("مستوى B1: 0 من 13"), "مستوى <bdi>B1</bdi>: 0 من 13");
  eq(B("نسخة Node 18 أو أحدث"), "نسخة <bdi>Node 18</bdi> أو أحدث");
});
test("an \"English\" box that is mostly Arabic becomes an Arabic line; a sentence with its gloss stays", () => {
  eq(tidy('<p class="en"><b>night / bite</b> — كلهم بيتنطقوا «-ايت»</p>'), "<p><b>night / bite</b> — كلهم بيتنطقوا «-ايت»</p>");
  expect(tidy('<p class="en">I finally gave up on the old plan. (استسلمت)</p>')).toMatch(/^<p class="en">/);
});
test("a sign stays on the left of its number", () => {
  eq(B("+15"), "<bdi>+15</bdi>");
  eq(B("كسبت +15 نقطة"), "كسبت <bdi>+15</bdi> نقطة");
  eq(B("الحرارة -5."), "الحرارة <bdi>-5</bdi>.");
  eq(B(B("كسبت +15 نقطة")), "كسبت <bdi>+15</bdi> نقطة");
});
test("a sign glued to a word or a number stays with it: C++, .NET, @name, #1, +18, 5+, a phone", () => {
  eq(B("لغة C++ مهمة"), "لغة <bdi>C++</bdi> مهمة");
  eq(B("لغتي C++ وC#."), "لغتي <bdi>C++</bdi> و<bdi>C#</bdi>.");
  eq(B("منصة .NET والـ.NET"), "منصة <bdi>.NET</bdi> والـ<bdi>.NET</bdi>");
  eq(B("اكتب لـ @gamal_dev."), "اكتب لـ <bdi>@gamal_dev</bdi>.");
  eq(B("بتغلي عند 100°C وابعت لـ Sara, @omar"), "بتغلي عند <bdi>100°C</bdi> وابعت لـ <bdi>Sara, @omar</bdi>");
  eq(B("اكتب /start وافتح .env"), "اكتب <bdi>/start</bdi> وافتح <bdi>.env</bdi>");
  eq(B("ألفاظ صريحة (+18) وبس"), "ألفاظ صريحة (<bdi>+18</bdi>) وبس");
  eq(B("خبرة 5+ سنين بـ $500."), "خبرة <bdi>5+</bdi> سنين بـ <bdi>$500</bdi>.");
  eq(B("كلم +20 100 123 4567 أو 010 1234 5678"), "كلم <bdi>+20 100 123 4567</bdi> أو <bdi>010 1234 5678</bdi>");
});
test("…but a plus between two parts, a sound between slashes and a list of numbers stay in the Arabic order", () => {
  eq(B("be + فعل، وbe+فعل"), "<bdi>be</bdi> + فعل، و<bdi>be</bdi>+فعل");
  eq(B("بصوت /y/ ساكن"), "بصوت /<bdi>y</bdi>/ ساكن");
  eq(B("الـ-ing بتيجي في الآخر"), "الـ<bdi>-ing</bdi> بتيجي في الآخر");
  eq(B("الأرقام 5 10 15 كده"), "الأرقام 5 10 15 كده");
  eq(B("خد 25%: 60 × 0.75 = 45 كده"), "خد <bdi>25%</bdi>: <bdi>60 × 0.75 = 45</bdi> كده");
});
test("the mark that ends the Arabic sentence shows on the left of the last English word", () => {
  eq(B("هدوّر على Vercel!"), "هدوّر على <bdi>Vercel</bdi>!");
  eq(B("Look! و right now بيزعقولك"), "<bdi>Look</bdi>! و <bdi>right now</bdi> بيزعقولك");
  eq(B('<b class="en">Task:</b> المطلوب'), '<bdi><b class="en">Task</b></bdi>: المطلوب');
  eq(B(tidy("بعد الصفة: good enough. وقبل الاسم: enough money.")).replaceAll(/<span[^>]*><\/span>/g, "|"), "بعد الصفة: <bdi>good enough</bdi>.|وقبل الاسم: <bdi>enough money</bdi>.");
  eq(B("يعني إيه Fresh…"), "يعني إيه <bdi>Fresh</bdi>…");
  eq(B("اتفرج على <b>Shark Tank</b>!"), "اتفرج على <bdi><b>Shark Tank</b></bdi>!");
});
test("the mark stays with the English when it is its own", () => {
  eq(B("معناها حلو: The tacos are bussin."), "معناها حلو: <bdi>The tacos are bussin.</bdi>");       // a whole sentence
  eq(B("دوس Create new project."), "دوس <bdi>Create new project</bdi>.");                            // a button is not one
  eq(B("كتبلي \"Are you sure?\" ومشي"), "كتبلي <bdi>\"Are you sure?\"</bdi> ومشي");
  eq(B("قال (Really?)"), "قال (<bdi>Really?</bdi>)");
  eq(B('قول <span class="en">Shut up!</span>'), 'قول <span class="en"><bdi>Shut up!</bdi></span>');
  eq(B("القالب the more…, the more…"), "القالب <bdi>the more…, the more…</bdi>");
  eq(B("Look!"), "<bdi>Look!</bdi>");                                                               // no Arabic at all
});
test("in an English line the full stop after an Arabic word stays with the English", () => {
  eq(B("The folder شغل. Is it ok?", "ltr"), "The folder <bdi>شغل</bdi>. Is it ok?");
  eq(B("bars (سطور.)", "ltr"), "bars (<bdi>سطور.</bdi>)");
});
