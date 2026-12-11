آخر تحديث: 2026-12-11 (متولّد من tools/codemap.mjs، ماتعدّلوش بإيدك)

# خريطة الكود

| الفولدر | مسؤول عن | الملفات |
|---|---|---|
| `src/` | (مفيش README) | `vite-env.d.ts` |
| `src/exercises/` | أنواع الأسئلة والمحتوى: فولدر لكل نوع، والـ registry متولّد | `README.md`، `registry.test.ts`، `validate.ts` |
| `src/exercises/_core/` | `src/exercises/_core/`: اللي كل الأنواع بتشاركه | `README.md`، `SpeakButton.module.css`، `SpeakButton.tsx`، `capabilities.tsx`، `compare.test.ts`، `compare.ts`، `hints.test.ts`، `hints.ts`، `kind.ts`، `normalize.test.ts`، `normalize.ts`، `numbers.ts`، `useListen.ts`، `view.ts` |
| `src/exercises/_player/` | `src/exercises/_player/`: مشغّل الأسئلة المشترك | `HelpRow.module.css`، `HelpRow.tsx`، `ItemPlayer.tsx`، `README.md`، `StepPlayer.module.css`، `StepPlayer.test.tsx`، `StepPlayer.tsx`، `outcome.test.ts`، `outcome.ts`، `useView.ts` |
| `src/exercises/gaps/` | نوع السؤال `gaps`: «كمّل الجملة» | `README.md`، `View.module.css`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts` |
| `src/exercises/order/` | نوع السؤال `order`: «رتّب الجملة» | `README.md`، `View.module.css`، `View.test.tsx`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts`، `shuffle.ts`، `slots.test.ts`، `slots.ts` |
| `src/exercises/quiz/` | نوع السؤال `quiz`: «اختار الصح» | `README.md`، `View.module.css`، `View.test.tsx`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts` |
| `src/exercises/shadow/` | نوع السؤال `shadow`: «قول ورايا» | `README.md`، `View.module.css`، `View.test.tsx`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts` |
| `src/exercises/story/` | نوع المحتوى `story`: «القصة» | `README.md`، `Term.module.css`، `Term.tsx`، `View.module.css`، `View.test.tsx`، `View.tsx`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts`، `parse.test.ts`، `parse.ts`، `useReadAloud.ts` |
| `src/exercises/translate/` | نوع السؤال `translate`: «ترجم» | `Compare.tsx`، `README.md`، `View.module.css`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts` |
| `src/exercises/words/` | نوع السؤال `words`: «الكلمات» | `README.md`، `View.module.css`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts` |
| `src/features/` | الـ features الكاملة: الدرس، والتمرين، والمراجعة… (لسه) | `README.md` |
| `src/pages/` | صفحات HTML، كل صفحة في فولدر فيه index.html وmain.tsx | `README.md` |
| `src/pages/gallery/` | المعرض: كل أنواع الأسئلة من الـ fixtures، للناس ولفحص Playwright | `Gallery.module.css`، `Gallery.tsx`، `README.md`، `TypeSample.tsx`، `index.html`، `main.tsx` |
| `src/schema/` | `src/schema/` — شكل البيانات (Zod) | `README.md`، `lesson.ts`، `level.ts`، `result.ts`، `step.ts`، `text.ts` |
| `src/services/` | الخدمات من غير UI: المايك، والصوت، والحفظ، والـ API، وتسجيل الدخول، وسجل الأخطاء (لسه) | `README.md` |
| `src/styles/` | الـ tokens (ألوان، مسافات، خطوط) وقواعد الصفحة العامة بس | `README.md`، `base.css`، `tokens.css` |
| `src/ui/` | components عامة بيستخدمها أي نوع سؤال أو صفحة | `README.md` |
| `src/ui/Button/` | Button: زرار التطبيق (primary، وsecondary، وghost)، وكل الأزرار بتستخدمه | `Button.module.css`، `Button.tsx`، `README.md` |
| `src/ui/Card/` | Card: الصندوق اللي بيتحط فيه أي سؤال أو قصة أو نصيحة | `Card.module.css`، `Card.tsx`، `README.md` |
| `src/ui/Choice/` | Choice: زرار اختيار إجابة، وحالاته: صح، وغلط، وباهت | `Choice.module.css`، `Choice.tsx`، `README.md` |
| `src/ui/Icon/` | Icon: أيقونة Lucide بالاسم (المجموعة في paths.gen.ts) | `Icon.module.css`، `Icon.tsx`، `README.md` |
| `src/ui/Rich/` | Rich: بيعرض النص المنسّق (rich) كعناصر آمنة من غير innerHTML | `README.md`، `Rich.module.css`، `Rich.tsx`، `richParse.test.ts`، `richParse.ts` |
| `src/ui/Tile/` | Tile: بلاطة كلمة بتتدّاس (رتّب الجملة وأي نوع فيه كلمات بتتنقل) | `README.md`، `Tile.module.css`، `Tile.tsx` |
| `src/ui/WordDiff/` | WordDiff: جملة كلمة بكلمة، والكلمات الناقصة متعلّم عليها | `README.md`، `WordDiff.module.css`، `WordDiff.tsx` |
