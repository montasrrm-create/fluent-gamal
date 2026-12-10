آخر تحديث: 2026-12-11

# الـ architecture: فين كل حاجة

الخطة الكاملة والسبب في `../../ARCHITECTURE-PLAN.md`. القرارات مكتوبة في `docs/decisions/`.

## الطبقات (من تحت لفوق)

| الطبقة | الفولدر | مسؤولة عن | ممنوع تستورد من |
|---|---|---|---|
| schema | `src/schema/` | شكل البيانات (Zod)، مشتركة مع السيرفر | أي حاجة غير Zod |
| services | `src/services/` | المايك، والصوت، والحفظ، والـ API، وتسجيل الدخول، وسجل الأخطاء | ui، exercises، features، pages |
| ui | `src/ui/` | components عامة: Card، Choice، Icon… | exercises، features، pages |
| exercises | `src/exercises/` | كل نوع سؤال أو محتوى في فولدر لوحده | features، pages، وأي نوع تاني |
| features | `src/features/` | حاجة كاملة يستخدمها المتعلم (الدرس، التمرين، المراجعة…) | أي feature تانية |
| pages | `src/pages/` | صفحة HTML ونقطة البداية بتاعتها | — |

الحدود دي بيفرضها `.dependency-cruiser.cjs`، فأي استيراد غلط بيوقّع `npm run lint`.

## عايز تصلّح أو تضيف إيه؟

| عايز | روح على |
|---|---|
| نوع سؤال جديد | `npm run new:exercise <type> "<الاسم>"`، وبعدين املا الـ TODO |
| شكل سؤال معيّن | `src/exercises/<type>/View.tsx` و`View.module.css` |
| تصحيح سؤال معيّن | `src/exercises/<type>/check.ts` |
| شكل بيانات سؤال في الدرس | `src/exercises/<type>/kind.ts` |
| رسالة غلط في رفع درس | `src/schema/` أو `src/exercises/<type>/kind.ts` (الرسالة بتقول الـ path) |
| لون، مسافة، خط | `src/styles/tokens.css` بس |
| عنصر شايفه على الشاشة | Inspect، وبعدين `data-src` بتاعه = الملف |

## الفحص

- `npm run check`: بيشغّل typecheck، وlint (ESLint، وstylelint، وحدود الطبقات)، والـ unit tests.
- `npm run e2e`: بيشغّل Playwright على 360 و768 و1280، وبيتأكد إن مفيش حاجة خارجة بره الشاشة في كل أنواع الأسئلة.

## الملفات المتولّدة (ممنوع تعدّلها بإيدك)

- `src/exercises/*.gen.ts`: من `tools/gen-registry.mjs`، وبتتعمل لوحدها قبل dev وbuild وtest.
- `src/ui/Icon/paths.gen.ts`: من `tools/gen-icons.mjs`.
