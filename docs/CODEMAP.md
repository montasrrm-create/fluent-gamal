آخر تحديث: 2026-12-10 (متولّد من tools/codemap.mjs، ماتعدّلوش بإيدك)

# خريطة الكود

| الفولدر | مسؤول عن | الملفات |
|---|---|---|
| `src/` | (مفيش README) | `vite-env.d.ts` |
| `src/exercises/` | أنواع الأسئلة والمحتوى: فولدر لكل نوع، والـ registry متولّد | `README.md`، `registry.test.ts`، `validate.ts` |
| `src/exercises/_core/` | العقد المشترك لكل الأنواع: defineKind، وprops الـ View، ومقارنة الإجابات | `README.md`، `kind.ts`، `normalize.test.ts`، `normalize.ts`، `view.ts` |
| `src/exercises/gaps/` | نوع السؤال `gaps`: «كمّل الجملة» | `README.md`، `View.module.css`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts` |
| `src/features/` | الـ features الكاملة: الدرس، والتمرين، والمراجعة… (لسه) | `README.md` |
| `src/pages/` | صفحات HTML، كل صفحة في فولدر فيه index.html وmain.tsx | `README.md` |
| `src/pages/gallery/` | المعرض: كل أنواع الأسئلة من الـ fixtures، للناس ولفحص Playwright | `Gallery.module.css`، `Gallery.tsx`، `README.md`، `TypeSample.tsx`، `index.html`، `main.tsx` |
| `src/schema/` | `src/schema/` — شكل البيانات (Zod) | `README.md`، `lesson.ts`، `level.ts`، `result.ts`، `step.ts`، `text.ts` |
| `src/services/` | الخدمات من غير UI: المايك، والصوت، والحفظ، والـ API، وتسجيل الدخول، وسجل الأخطاء (لسه) | `README.md` |
| `src/styles/` | الـ tokens (ألوان، مسافات، خطوط) وقواعد الصفحة العامة بس | `README.md`، `base.css`، `tokens.css` |
| `src/ui/` | components عامة بيستخدمها أي نوع سؤال أو صفحة | `README.md` |
| `src/ui/Card/` | Card: الصندوق اللي بيتحط فيه أي سؤال أو قصة أو نصيحة | `Card.module.css`، `Card.tsx`، `README.md` |
| `src/ui/Choice/` | Choice: زرار اختيار إجابة، وحالاته: صح، وغلط، وباهت | `Choice.module.css`، `Choice.tsx`، `README.md` |
| `src/ui/Icon/` | Icon: أيقونة Lucide بالاسم (المجموعة في paths.gen.ts) | `Icon.module.css`، `Icon.tsx`، `README.md` |
