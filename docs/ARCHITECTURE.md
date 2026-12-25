آخر تحديث: 2026-12-25

# الـ architecture: فين كل حاجة

الخطة الكاملة والسبب في `../../ARCHITECTURE-PLAN.md`. القرارات مكتوبة في `docs/decisions/`. **قبل أي تعديل في الشكل اقرا `docs/DESIGN-SYSTEM.md`.**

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

## السيرفر (`server/`)

الطلب بيمشي كده: `functions/` (نقطة دخول فاضية)، ثم `server/app.ts` (الـ middleware والمسارات)، ثم controller، ثم service، ثم repository. السبب في `decisions/0003-server-modules.md`.

| عايز | روح على |
|---|---|
| تعديل رد أو مسار API | `server/modules/<name>/<name>.controller.ts` |
| تعديل قاعدة | الـ service في نفس الـ module |
| تعديل SQL | الـ repository في نفس الـ module (ممنوع SQL في أي مكان تاني) |
| نوع خطوة جديد في رفع الدروس | ملف في `server/modules/authoring/steps/` واسمه في `steps/index.ts` |
| أداة MCP جديدة | `server/modules/mcp/tools/` |
| feature جديدة (بحث، دفع، محادثات) | فولدر جديد في `server/modules/`، وتسجيله في `server/container.ts` و`server/app.ts` |
| قاعدة بيانات تانية | adapter جديد في `server/core/db/`، وسطر في `connect.ts`، وسطر في `scripts/lib/engines.mjs` عشان نفس الاختبارات تمشي عليها |
| شركة AI أو صوت تانية | adapter جديد في `server/core/ai/`، وسطر في `providers.ts`، والاختيار بـ `AI_PROVIDER` |
| صوت الدروس المتسجّل | `tools/voice/` بيسجّل، و`server/modules/speech/recordings.*` بيستقبل ويخزّن، و`.github/workflows/voice.yml` بيشغّله كل ليلة. السبب في `decisions/0006-free-voice-and-ear.md` |
| استضافة تانية | ملف في `server/platform/`: ‏`pages.ts` لـ Cloudflare، و`node.ts` لأي سيرفر عليه Node. ملفات الـ VPS في `deploy/vps/` |
| نقل البيانات من قاعدة لقاعدة | `scripts/move-database.mjs` |

اختبار نسخة منشورة: `node scripts/smoke-host.mjs <الموقع> <نسخة للمقارنة> [ملف المفتاح]`. المفتاح بيتحط مع `dev` بس، مش مع الموقع الأساسي.

## الواجهة: عايز تصلّح أو تضيف إيه؟

| عايز | روح على |
|---|---|
| نوع سؤال جديد | `npm run new:exercise <type> "<الاسم>"`، وبعدين املا الـ TODO |
| المقالات («قراءة») | الصفحة `src/pages/read/`، والشاشات `src/features/reading/`، والشكل `src/exercises/_article/`، وفحص الرفع `server/modules/authoring/article.ts`، والتخزين جدول `articles` (`server/modules/content/content.repository.ts` بيختار الجدول من الـ id) |
| الأنشطة العملية («تطبيق عملي») | الصفحة `src/pages/lab/`، والشاشات `src/features/lab/`، والأسئلة والتصحيح `src/exercises/_lab/`، والتقدم `src/services/progress/lab.ts`، وفحص الرفع `server/modules/authoring/lab.ts`، ودليل الكتابة `server/modules/authoring/guide/lab.ts`، والتخزين جدول `labs`. القرار: `docs/decisions/0007-documentation-lab.md` |
| القطعة اللي كل كلمة فيها بتتداس | `src/exercises/passage/`، وقواعد مطابقة الـ phrasal verbs في `shared/` (السيرفر بياخد نسخة متولّدة منها) |
| كلام عربي وإنجليزي شكله غلط | `src/ui/text/` (العرض)، و`server/modules/authoring/text/` (وقت الرفع). ممنوع تصلّحه في درس لوحده |
| درس مش راضي يفتح | `src/exercises/playable.ts`: الخطوة المكسورة بتتشال لوحدها وتتسجل، والباقي بيفتح |
| شكل سؤال معيّن | `src/exercises/<type>/View.tsx` و`View.module.css` |
| تصحيح سؤال معيّن | `src/exercises/<type>/check.ts` |
| شكل بيانات سؤال في الدرس | `src/exercises/<type>/kind.ts` |
| رسالة غلط في رفع درس | `src/schema/` أو `src/exercises/<type>/kind.ts` (الرسالة بتقول الـ path) |
| درس أو قاعدة مدمجة | `content/`، وبعدين `npm run content:convert` |
| صفحة | `src/pages/<name>/`، والشغل نفسه في `src/features/<name>/` |
| المايك: محرّك الجهاز لما المتصفح مايبقاش عنده | `src/services/speech/onDevice/`، والكارت اللي بيعرض التحميل `src/exercises/_core/MicDownload.tsx` |
| الـ service worker (من غير نت، والإشعارات) | `public/sw.js`، و`tools/release-plugin.ts` بيملا قايمة الملفات |
| أيقونة جديدة | `tools/icons.json`، وبعدين `node tools/gen-icons.mjs`. نجمة الـ AI (`sparkles` وأخواتها) ممنوعة، والمولّد بيرفضها |
| لون، مسافة، خط | `src/styles/tokens.css` بس |
| عنصر شايفه على الشاشة | Inspect، وبعدين `data-src` بتاعه = الملف |

## الفحص

| الأمر | بيتأكد من |
|---|---|
| `npm run check` | الأنواع، وlint (ESLint، وstylelint، وحدود الطبقات)، والـ unit tests، واختبارات السيرفر، وإن `dist/` مبنية من آخر كود |
| `npm run e2e` | كل الصفحات والتمارين في متصفح حقيقي على 360 و768 و1280 |
| `npm run audit:text` | مكان كل حرف عربي وإنجليزي في كل شاشة من كل درس وقاعدة (على `dist/`)، ومعاهم درس الفخاخ `scripts/fixtures/tricky-lesson.json`. جزء بس: `-- --match "id=hp"` |
| `npm run test:offline` | إن التطبيق والدروس بتفتح من غير نت (على `dist/`) |

## النشر

`npm run build`، وبعدين commit للكود و`dist/` مع بعض. `dev` بيتنشر على `dev.fluent-gamal.pages.dev`، و`main` على الموقع الأساسي. السبب في `decisions/0004-dist-in-git.md`.

## الملفات المتولّدة (ممنوع تعدّلها بإيدك)

- `src/exercises/*.gen.ts`: من `tools/gen-registry.mjs`، وبتتعمل لوحدها قبل dev وbuild وtest.
- `src/ui/Icon/paths.gen.ts`: من `tools/gen-icons.mjs`.
- `public/content/` و`server/modules/authoring/builtin.gen.ts`: من `content/`، بـ `npm run content:convert`.
- `dist/`: من `npm run build`.
