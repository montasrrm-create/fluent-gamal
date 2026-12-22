آخر تحديث: 2026-12-22

# القرار 0003: السيرفر modules بطبقات، ومن غير ORM كامل

**الحالة:** متطبّق في `server/`، وشغّال على `dev`. حالة الموقع الأساسي مكتوبة في `ARCHITECTURE-PLAN.md`.

## الموقف
السيرفر القديم (`functions/_lib/*.js`) كان JavaScript من غير types، والـ SQL والقواعد والـ HTTP في نفس الملفات. جاي عليه بحث وتصنيفات ومحادثات ودفع و50 نوع سؤال، وتلات واجهات: موقع وAndroid وWindows.

## القرار
1. **كل موضوع module لوحده** في `server/modules/`، وجواه: controller (الـ HTTP بس)، ثم service (القواعد)، ثم repository (الـ SQL بس).
2. **الـ module بيكلّم غيره من `index.ts` بس.** `dependency-cruiser` بيرفض أي استيراد غير كده.
3. **الواجهات بتكلّم `/api/v1/*`.** المسار `/api/*` فاضل للموقع الحالي. أي تغيير يكسر تطبيق متسطّب ينزل في `/api/v2`، و`v1` يفضل شغّال.
4. **مفيش ORM كامل.** الـ SQL مكتوب بـ parameters جوه الـ repositories، وورا واجهة واحدة اسمها `Database`.

## ليه مش ORM
- الخوف إن الـ ORM يقيّدنا في محله: هو بيدخل في شكل البيانات وفي كل طبقة، والخروج منه بعدين غالي.
- العزل اللي محتاجينه جاي من الـ repository نفسه: مفيش ملف تاني يعرف إن فيه SQL.
- لو module كبر واستعلاماته اتعقدت (البحث مثلًا)، نستخدم query builder زي Kysely أو Drizzle جوه الـ repository بتاعه بس.

## حدود الـ scaling
- **D1:** الحد 10 GB للقاعدة الواحدة، وكل قاعدة بتنفّذ استعلام واحد في المرة. كفاية للبداية، ومش كفاية لمحادثات ملايين المستخدمين.
- **الخطوة الجاية وقت الحاجة:** Postgres عن طريق Hyperdrive. المطلوب adapter جديد في `server/core/db/` ومراجعة الـ SQL جوه الـ repositories، من غير لمس الـ services.
- **الشغل اللي في الخلفية** (Queues وCron): محتاج Cloudflare Workers مش Pages. نقطة الدخول معزولة في `server/platform/pages.ts`، فالنقل ملف واحد جنبه.

## العواقب
- Cloudflare Pages مابيعملش `npm install` عندنا، فالـ router (Hono) متجمّع في `server/vendor/hono.gen.js`. بعد أي تحديث ليه: `npm run vendor`.
- كل module جديد محتاج اختباراته في `scripts/test-*.mjs`، و`npm run check` بيشغّلها كلها.
