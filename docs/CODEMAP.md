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
| `src/features/` | `src/features/`: الشاشات الكاملة | `README.md` |
| `src/features/lesson/` | (مفيش README) | `LessonEnd.module.css`، `LessonEnd.tsx`، `LessonRunner.module.css`، `LessonRunner.test.tsx`، `LessonRunner.tsx`، `run.test.ts`، `run.ts` |
| `src/pages/` | صفحات HTML، كل صفحة في فولدر فيه index.html وmain.tsx | `README.md` |
| `src/pages/_shared/` | `src/pages/_shared/`: حاجات مشتركة بين الصفحات | `README.md`، `device.test.ts`، `device.ts` |
| `src/pages/gallery/` | المعرض: كل أنواع الأسئلة من الـ fixtures، للناس ولفحص Playwright | `Gallery.module.css`، `Gallery.tsx`، `README.md`، `TypeSample.tsx`، `index.html`، `main.tsx` |
| `src/pages/lesson/` | (مفيش README) | `demo.ts`، `index.html`، `main.tsx` |
| `src/schema/` | `src/schema/` — شكل البيانات (Zod) | `README.md`، `lesson.ts`، `level.ts`، `result.ts`، `step.ts`، `text.ts` |
| `src/services/` | `src/services/`: الخدمات من غير UI | `README.md`، `app.ts`، `contracts.ts`، `session.test.ts`، `session.ts` |
| `src/services/api/` | api: المكان الوحيد اللي بيعمل fetch. بيرجّع ApiResult، وفيه timeout وتوكن الدخول | `README.md`، `api.test.ts`، `api.ts` |
| `src/services/audio/` | audio: النطق وأصوات الصح والغلط (`Audio` في `contracts.ts`) | `README.md`، `audio.test.ts`، `audio.ts`، `cache.test.ts`، `cache.ts`، `fakes.ts`، `loader.test.ts`، `loader.ts`، `pad.test.ts`، `pad.ts`، `sfx.test.ts`، `sfx.ts`، `text.test.ts`، `text.ts`، `tts.test.ts`، `tts.ts`، `unlock.ts`، `voice.test.ts`، `voice.ts`، `win.test.ts`، `win.ts` |
| `src/services/auth/` | auth: تسجيل الدخول بجوجل (`Auth` في `contracts.ts`) | `README.md`، `auth.test.ts`، `auth.ts`، `config.test.ts`، `config.ts`، `fakes.ts`، `firebase.ts`، `remembered.test.ts`، `remembered.ts` |
| `src/services/errlog/` | errlog: سجل الأخطاء من المتصفح لـ `/api/log` | `README.md`، `errlog.test.ts`، `errlog.ts`، `event.test.ts`، `event.ts`، `listen.test.ts`، `listen.ts`، `overflow.test.ts`، `overflow.ts`، `queue.test.ts`، `queue.ts`، `send.test.ts`، `send.ts` |
| `src/services/progress/` | `progress/`: تقدّم المتعلّم بنفس شكل الموقع القديم | `README.md`، `merge.test.ts`، `merge.ts`، `progress.test.ts`، `progress.ts`، `rules.test.ts`، `rules.ts`، `state.test.ts`، `state.ts` |
| `src/services/speech/` | speech: المايك بمحرّك المتصفح (`Speech` في `contracts.ts`) | `README.md`، `errors.test.ts`، `errors.ts`، `fakes.ts`، `recognition.test.ts`، `recognition.ts`، `speech.test.ts`، `speech.ts`، `text.test.ts`، `text.ts`، `win.ts` |
| `src/services/storage/` | storage: المكان الوحيد اللي بيلمس localStorage، ومابيرميش أخطاء أبدًا | `README.md`، `store.test.ts`، `store.ts` |
| `src/services/sync/` | `sync/`: مزامنة التقدّم مع حساب المتعلّم | `README.md`، `fakes.ts`، `rules.test.ts`، `rules.ts`، `sync.test.ts`، `sync.ts`، `transfer.ts` |
| `src/styles/` | الـ tokens (ألوان، مسافات، خطوط) وقواعد الصفحة العامة بس | `README.md`، `base.css`، `tokens.css` |
| `src/ui/` | components عامة بيستخدمها أي نوع سؤال أو صفحة | `README.md` |
| `src/ui/Button/` | Button: زرار التطبيق (primary، وsecondary، وghost)، وكل الأزرار بتستخدمه | `Button.module.css`، `Button.tsx`، `README.md` |
| `src/ui/Card/` | Card: الصندوق اللي بيتحط فيه أي سؤال أو قصة أو نصيحة | `Card.module.css`، `Card.tsx`، `README.md` |
| `src/ui/Choice/` | Choice: زرار اختيار إجابة، وحالاته: صح، وغلط، وباهت | `Choice.module.css`، `Choice.tsx`، `README.md` |
| `src/ui/Icon/` | Icon: أيقونة Lucide بالاسم (المجموعة في paths.gen.ts) | `Icon.module.css`، `Icon.tsx`، `README.md` |
| `src/ui/ProgressBar/` | ProgressBar: شريط تقدّم رفيع، بيتملي من ناحية البداية (اليمين في العربي) | `ProgressBar.module.css`، `ProgressBar.tsx`، `README.md` |
| `src/ui/Rich/` | Rich: بيعرض النص المنسّق (rich) كعناصر آمنة من غير innerHTML | `README.md`، `Rich.module.css`، `Rich.tsx`، `richParse.test.ts`، `richParse.ts` |
| `src/ui/Tile/` | Tile: بلاطة كلمة بتتدّاس (رتّب الجملة وأي نوع فيه كلمات بتتنقل) | `README.md`، `Tile.module.css`، `Tile.tsx` |
| `src/ui/WordDiff/` | WordDiff: جملة كلمة بكلمة، والكلمات الناقصة متعلّم عليها | `README.md`، `WordDiff.module.css`، `WordDiff.tsx` |
