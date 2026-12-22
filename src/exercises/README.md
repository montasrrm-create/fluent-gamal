آخر تحديث: 2026-12-22

# أنواع الأسئلة والمحتوى: فولدر لكل نوع، والـ registry متولّد

كل نوع خطوة في `src/exercises/<type>/`. الفولدرات اللي بتبدأ بـ `_` كود مشترك. الأنواع ما بتستوردش من بعض.

## إضافة نوع جديد

1. `npm run new:exercise <type> "<الاسم بالعربي>"` وبعدين املا كل `TODO` (`kind.ts`، `View.tsx`، `fixture.ts`، `README.md`، و`check.ts` للأسئلة). كده النوع ظهر في المعرض والتحقق والشاشات لوحده.
2. **لو محتوى مش سؤال:** `role: "content"`، وامسح `check.ts` واختباره و`items`.
3. **لو بيترفع في الدروس (MCP):**
   - `src/exercises/<type>/legacy.ts` فيه `fromLegacy(lesson)`: حقل الدرس المرفوع → بيانات الخطوة.
   - سطر في `LEGACY_ORDER` في `src/exercises/legacyLesson.ts` (مكانه في ترتيب الدرس).
   - ملف `server/modules/authoring/steps/<type>.ts` (`LessonStep`: المثال، والـ schema، ونص الدليل، والفحص) واسمه في `steps/index.ts`.
   - لو له ترتيب ظاهر للمتعلم، عدّل سطر «Lesson steps shown to the learner» في `server/modules/authoring/guide/formats.ts`.
4. **لو السيرفر محتاج نفس فحص التطبيق:** حط الكود الـ pure في `src/exercises/<type>/shared/` (imports بينه وبين بعضه بس، بالامتداد `.ts`). `tools/gen-registry.mjs` بينسخه لـ `server/modules/authoring/shared/<type>/*.gen.ts`. مثال: `passage`.
5. `npm run check` + اختبار رفع في `scripts/test-<type>.mjs` + بص على المعرض بعرض 390px.
