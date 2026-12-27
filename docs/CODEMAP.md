آخر تحديث: 2026-12-27 (متولّد من tools/codemap.mjs، ماتعدّلوش بإيدك)

# خريطة الكود

| الفولدر | مسؤول عن | الملفات |
|---|---|---|
| `src/` | (مفيش README) | `vite-env.d.ts` |
| `src/exercises/` | أنواع الأسئلة والمحتوى: فولدر لكل نوع، والـ registry متولّد | `README.md`، `anyUpload.test.ts`، `contract.test.ts`، `contractEdges.test.ts`، `legacyLesson.ts`، `loadLesson.test.ts`، `loadLesson.ts`، `playable.ts`، `registry.test.ts`، `reveal.test.tsx`، `validate.ts` |
| `src/exercises/_article/` | `_article/`: المقالة | `README.md`، `article.ts` |
| `src/exercises/_ask/` | `_ask/`: سؤال واحد بره الدرس | `AskMistake.module.css`، `AskMistake.tsx`، `Mcq.module.css`، `Mcq.tsx`، `README.md`، `Verdict.module.css`، `Verdict.tsx`، `whyOf.ts`، `wordWhys.test.ts`، `wordWhys.ts` |
| `src/exercises/_core/` | `src/exercises/_core/`: اللي كل الأنواع بتشاركه | `MeaningCard.module.css`، `MeaningCard.tsx`، `MicButton.module.css`، `MicButton.tsx`، `MicDownload.test.tsx`، `MicDownload.tsx`، `MicNote.module.css`، `MicNote.tsx`، `README.md`، `SpeakButton.module.css`، `SpeakButton.tsx`، `builtin.fixture.ts`، `capabilities.tsx`، `compare.test.ts`، `compare.ts`، `everyWhy.test.ts`، `hints.test.ts`، `hints.ts`، `kind.ts`، `legacyWhy.ts`، `normalize.test.ts`، `normalize.ts`، `numbers.ts`، `options.ts`، `random.ts`، `useListen.ts`، `useReadAloud.ts`، `view.ts`، `wordWhy.ts` |
| `src/exercises/_drill/` | `_drill`: محرك تمارين القواعد | `Drill.module.css`، `Drill.tsx`، `DrillEnd.tsx`، `Feedback.tsx`، `Gap.tsx`، `Questions.tsx`، `README.md`، `TypeQuestion.tsx`، `drill.test.tsx`، `formats.ts`، `item.ts`، `legacyUnit.ts`، `loadUnit.ts`، `place.ts`، `record.ts`، `round.ts` |
| `src/exercises/_lab/` | `_lab/`: تطبيق عملي | `ChoiceAnswer.tsx`، `FieldsAnswer.tsx`، `Lab.module.css`، `LabQuestion.tsx`، `PlaceAnswer.tsx`، `README.md`، `WriteAnswer.tsx`، `assess.ts`، `content.test.ts`، `grade.test.ts`، `lab.ts`، `load.ts`، `useQuestion.ts` |
| `src/exercises/_lab/shared/` | (مفيش README) | `grade.ts`، `key.ts`، `types.ts` |
| `src/exercises/_player/` | `src/exercises/_player/`: مشغّل الأسئلة المشترك | `HelpRow.module.css`، `HelpRow.tsx`، `ItemPlayer.module.css`، `ItemPlayer.test.tsx`، `ItemPlayer.tsx`، `README.md`، `SequencePlayer.tsx`، `StepPlayer.module.css`، `StepPlayer.test.tsx`، `StepPlayer.tsx`، `outcome.test.ts`، `outcome.ts`، `practice.ts`، `saved.test.ts`، `saved.ts`، `useView.ts` |
| `src/exercises/clips/` | `clips`: من الأصل | `README.md`، `View.module.css`، `View.tsx`، `clips.test.ts`، `fixture.ts`، `kind.ts`، `legacy.ts` |
| `src/exercises/gaps/` | نوع السؤال `gaps`: «كمّل الجملة» | `README.md`، `View.module.css`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts` |
| `src/exercises/match/` | نوع السؤال `match`: «وصّل» | `README.md`، `View.module.css`، `View.test.tsx`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts`، `shuffle.ts` |
| `src/exercises/mission/` | نوع السؤال `mission`: «المهمة» | `Feedback.tsx`، `README.md`، `View.module.css`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts` |
| `src/exercises/note/` | نوع المحتوى `note`: «الفكرة» | `README.md`، `View.module.css`، `View.test.tsx`، `View.tsx`، `fixture.ts`، `kind.test.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts` |
| `src/exercises/order/` | نوع السؤال `order`: «رتّب الجملة» | `README.md`، `View.module.css`، `View.test.tsx`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts`، `shuffle.ts`، `slots.test.ts`، `slots.ts` |
| `src/exercises/passage/` | نوع المحتوى `passage`: «القطعة» | `Paragraph.module.css`، `Paragraph.tsx`، `README.md`، `Reader.module.css`، `Reader.tsx`، `View.module.css`، `View.test.tsx`، `View.tsx`، `fixture.glossary.ts`، `fixture.ts`، `kind.test.ts`، `kind.ts`، `layout.ts`، `legacy.ts`، `match.test.ts`، `units.test.ts`، `useSelection.ts` |
| `src/exercises/passage/shared/` | (مفيش README) | `candidates.ts`، `dictionary.ts`، `forced.ts`، `inflect.ts`، `irregular.ts`، `markup.ts`، `match.ts`، `patterns.ts`، `phrasal.ts`، `problems.ts`، `tokenize.ts`، `types.ts` |
| `src/exercises/quiz/` | نوع السؤال `quiz`: «اختار الصح» | `README.md`، `View.module.css`، `View.test.tsx`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts` |
| `src/exercises/shadow/` | نوع السؤال `shadow`: «قول ورايا» | `README.md`، `View.module.css`، `View.test.tsx`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts` |
| `src/exercises/skill/` | نوع السؤال `skill`: «المهارة» | `README.md`، `View.module.css`، `View.tsx`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts` |
| `src/exercises/story/` | نوع المحتوى `story`: «القصة» | `README.md`، `Term.module.css`، `Term.tsx`، `View.module.css`، `View.test.tsx`، `View.tsx`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts`، `parse.test.ts`، `parse.ts` |
| `src/exercises/translate/` | نوع السؤال `translate`: «ترجم» | `Compare.tsx`، `README.md`، `View.module.css`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts` |
| `src/exercises/words/` | نوع السؤال `words`: «الكلمات» | `README.md`، `View.module.css`، `View.tsx`، `check.test.ts`، `check.ts`، `fixture.ts`، `kind.ts`، `legacy.test.ts`، `legacy.ts` |
| `src/features/` | `src/features/`: الشاشات الكاملة | `README.md` |
| `src/features/grammar/` | `grammar/`: مكتبة القواعد | `GrammarHub.module.css`، `GrammarHub.tsx`، `README.md`، `UnitIntro.module.css`، `UnitIntro.tsx` |
| `src/features/home/` | `home/`: الرئيسية | `DayCard.module.css`، `DayCard.tsx`، `NextCard.module.css`، `NextCard.tsx`، `README.md` |
| `src/features/lab/` | `lab/`: تطبيق عملي | `Lab.module.css`، `LabEnd.tsx`، `LabHub.tsx`، `LabPlayer.tsx`، `LabStep.tsx`، `LabTask.tsx`، `README.md`، `SkillBars.tsx`، `StepBar.module.css`، `StepBar.tsx`، `run.test.ts`، `run.ts` |
| `src/features/lesson/` | (مفيش README) | `AdultGate.tsx`، `DrillStage.module.css`، `DrillStage.tsx`، `LessonEnd.module.css`، `LessonEnd.tsx`، `LessonHead.module.css`، `LessonHead.tsx`، `LessonRunner.test.tsx`، `LessonRunner.tsx`، `Segments.module.css`، `Segments.tsx`، `run.test.ts`، `run.ts`، `stages.ts` |
| `src/features/practice/` | `practice/`: اتمرّن على نوع واحد | `PracticeRound.module.css`، `PracticeRound.tsx`، `PracticeTiles.module.css`، `PracticeTiles.tsx`، `README.md`، `practice.test.ts`، `rank.ts`، `round.ts` |
| `src/features/profile/` | `profile/`: البروفايل | `IdentityCard.module.css`، `IdentityCard.tsx`، `PlanCard.module.css`، `PlanCard.tsx`، `README.md`، `Reminder.tsx`، `Settings.module.css`، `Settings.tsx`، `SkillsCard.module.css`، `SkillsCard.tsx`، `hours.ts`، `plan.ts`، `profile.test.ts`، `saved.ts` |
| `src/features/reading/` | `reading/`: القراءة | `ArticleHub.module.css`، `ArticleHub.tsx`، `ArticleReader.module.css`، `ArticleReader.tsx`، `README.md` |
| `src/features/review/` | `review/`: المراجعة | `MistakesRound.tsx`، `README.md`، `ReviewHub.module.css`، `ReviewHub.tsx`، `WordsRound.module.css`، `WordsRound.tsx`، `queue.test.ts`، `queue.ts` |
| `src/features/shell/` | `shell/`: إطار صفحات التصفح | `CelebrationHost.tsx`، `README.md`، `Shell.module.css`، `Shell.tsx`، `SignInSheet.module.css`، `SignInSheet.tsx`، `TabBar.module.css`، `TabBar.tsx`، `TopBar.module.css`، `TopBar.tsx` |
| `src/features/start/` | `start/`: البداية | `Interests.tsx`، `README.md`، `Start.module.css`، `Welcome.tsx` |
| `src/features/topics/` | `topics/`: كل المواضيع | `README.md`، `TrackList.module.css`، `TrackList.tsx`، `counts.test.ts`، `counts.ts` |
| `src/pages/` | صفحات HTML، كل صفحة في فولدر فيه index.html وmain.tsx | `README.md` |
| `src/pages/404/` | (مفيش README) | `NotFoundPage.tsx`، `index.html`، `main.tsx` |
| `src/pages/_shared/` | `src/pages/_shared/`: حاجات مشتركة بين الصفحات | `AppShell.tsx`، `Frame.tsx`، `Nudges.tsx`، `README.md`، `app.ts`، `device.test.ts`، `device.ts`، `mount.tsx`، `usePath.ts` |
| `src/pages/certificate/` | (مفيش README) | `CertificatePage.module.css`، `CertificatePage.tsx`، `index.html`، `main.tsx`، `pdf.test.ts`، `pdf.ts` |
| `src/pages/gallery/` | المعرض: كل أنواع الأسئلة من الـ fixtures، للناس ولفحص Playwright | `Gallery.module.css`، `Gallery.tsx`، `README.md`، `TypeSample.tsx`، `index.html`، `main.tsx` |
| `src/pages/grammar/` | (مفيش README) | `DrillRound.tsx`، `GrammarPage.tsx`، `index.html`، `main.tsx` |
| `src/pages/home/` | (مفيش README) | `HomePage.module.css`، `HomePage.tsx`، `index.html`، `main.tsx` |
| `src/pages/lab/` | (مفيش README) | `LabPage.tsx`، `index.html`، `main.tsx` |
| `src/pages/lesson/` | (مفيش README) | `LessonPage.tsx`، `demo.ts`، `index.html`، `loadAll.ts`، `main.tsx`، `save.ts`، `spoken.test.ts` |
| `src/pages/practice/` | (مفيش README) | `PracticePage.tsx`، `index.html`، `main.tsx` |
| `src/pages/profile/` | (مفيش README) | `ProfilePage.module.css`، `ProfilePage.tsx`، `index.html`، `main.tsx` |
| `src/pages/read/` | (مفيش README) | `ReadPage.tsx`، `index.html`، `main.tsx` |
| `src/pages/review/` | (مفيش README) | `ReviewPage.tsx`، `index.html`، `main.tsx` |
| `src/pages/start/` | (مفيش README) | `StartPage.tsx`، `index.html`، `main.tsx` |
| `src/pages/topics/` | (مفيش README) | `TopicsPage.tsx`، `index.html`، `main.tsx` |
| `src/schema/` | `src/schema/` — شكل البيانات (Zod) | `README.md`، `catalog.ts`، `grammar.ts`، `lesson.ts`، `level.ts`، `mistake.ts`، `result.ts`، `step.ts`، `text.ts`، `tolerant.ts` |
| `src/schema/shared/` | (مفيش README) | `englishSentence.ts`، `ids.ts` |
| `src/services/` | `src/services/`: الخدمات من غير UI | `README.md`، `app.ts`، `contracts.ts`، `session.test.ts`، `session.ts` |
| `src/services/api/` | api: المكان الوحيد اللي بيعمل fetch. بيرجّع ApiResult، وفيه timeout وتوكن الدخول | `README.md`، `api.test.ts`، `api.ts` |
| `src/services/audio/` | audio: النطق وأصوات الصح والغلط (`Audio` في `contracts.ts`) | `README.md`، `audio.test.ts`، `audio.ts`، `cache.test.ts`، `cache.ts`، `canSpeak.ts`، `fakes.ts`، `loader.test.ts`، `loader.ts`، `pad.test.ts`، `pad.ts`، `sfx.test.ts`، `sfx.ts`، `speed.ts`، `text.test.ts`، `text.ts`، `tts.test.ts`، `tts.ts`، `unlock.ts`، `voice.test.ts`، `voice.ts`، `warm.test.ts`، `warm.ts`، `win.test.ts`، `win.ts` |
| `src/services/auth/` | auth: تسجيل الدخول بجوجل (`Auth` في `contracts.ts`) | `README.md`، `auth.test.ts`، `auth.ts`، `config.test.ts`، `config.ts`، `fakes.ts`، `firebase.ts`، `ready.ts`، `remembered.test.ts`، `remembered.ts` |
| `src/services/billing/` | `billing/`: اشتراك المتعلم | `README.md`، `subscription.ts` |
| `src/services/content/` | content: منين الدروس بتيجي | `README.md`، `cards.ts`، `content.test.ts`، `content.ts`، `counts.ts`، `plan.test.ts`، `plan.ts`، `preview.ts` |
| `src/services/errlog/` | errlog: سجل الأخطاء من المتصفح لـ `/api/log` | `README.md`، `errlog.test.ts`، `errlog.ts`، `event.test.ts`، `event.ts`، `listen.test.ts`، `listen.ts`، `overflow.test.ts`، `overflow.ts`، `queue.test.ts`، `queue.ts`، `send.test.ts`، `send.ts` |
| `src/services/path/` | `path/`: المسار الشخصي وعناوين الصفحات | `README.md`، `links.ts`، `path.ts`، `scope.test.ts`، `scope.ts` |
| `src/services/progress/` | `progress/`: تقدّم المتعلّم بنفس شكل الموقع القديم | `README.md`، `celebrations.ts`، `gram.ts`، `lab.test.ts`، `lab.ts`، `levels.ts`، `merge.test.ts`، `merge.ts`، `mergeLab.ts`، `milestones.ts`، `mistakes.ts`، `place.ts`، `practice.ts`، `profile.ts`، `progress.test.ts`، `progress.ts`، `read.test.ts`، `rules.test.ts`، `rules.ts`، `skills.test.ts`، `skills.ts`، `snooze.ts`، `srs.ts`، `state.test.ts`، `state.ts`، `trackItems.ts` |
| `src/services/push/` | `push/`: التذكير اليومي وتثبيت التطبيق | `README.md`، `device.ts`، `keep.ts`، `push.test.ts`، `push.ts`، `types.ts`، `win.ts` |
| `src/services/speech/` | speech: المايك بمحرّك المتصفح (`Speech` في `contracts.ts`) | `README.md`، `browserMic.ts`، `errors.test.ts`، `errors.ts`، `fakes.ts`، `recognition.test.ts`، `recognition.ts`، `recorder.test.ts`، `recorder.ts`، `server.ts`، `speech.test.ts`، `speech.ts`، `text.test.ts`، `text.ts`، `win.ts` |
| `src/services/speech/onDevice/` | (مفيش README) | `ear.test.ts`، `ear.ts`، `messages.ts`، `samples.ts`، `worker.ts` |
| `src/services/storage/` | storage: المكان الوحيد اللي بيلمس localStorage، ومابيرميش أخطاء أبدًا | `README.md`، `store.test.ts`، `store.ts` |
| `src/services/sync/` | `sync/`: مزامنة التقدّم مع حساب المتعلّم | `README.md`، `fakes.ts`، `rules.test.ts`، `rules.ts`، `sync.test.ts`، `sync.ts`، `transfer.ts` |
| `src/styles/` | الـ tokens (ألوان، مسافات، خطوط) وقواعد الصفحة العامة بس | `README.md`، `base.css`، `tokens.css` |
| `src/ui/` | components عامة بيستخدمها أي نوع سؤال أو صفحة | `README.md` |
| `src/ui/Avatar/` | `Avatar`: صورة المتعلم أو أول حرف من اسمه | `Avatar.module.css`، `Avatar.tsx`، `README.md` |
| `src/ui/Badge/` | `Badge`: علامة صغيرة (المستوى، Pro، عدد) | `Badge.module.css`، `Badge.tsx`، `README.md` |
| `src/ui/Button/` | Button: زرار التطبيق (primary، وsecondary، وghost)، وكل الأزرار بتستخدمه | `Button.module.css`، `Button.tsx`، `LinkButton.tsx`، `README.md` |
| `src/ui/Card/` | Card: الصندوق اللي بيتحط فيه أي سؤال أو قصة أو نصيحة | `Card.module.css`، `Card.tsx`، `README.md` |
| `src/ui/Celebration/` | `Celebration`: كارت احتفال صغير فوق الصفحة | `Celebration.module.css`، `Celebration.tsx`، `README.md` |
| `src/ui/Choice/` | Choice: زرار اختيار إجابة، وحالاته: صح، وغلط، وباهت | `Choice.module.css`، `Choice.tsx`، `ChoiceGroup.module.css`، `ChoiceGroup.tsx`، `README.md` |
| `src/ui/EndCard/` | `EndCard`: شاشة نهاية جولة | `EndCard.module.css`، `EndCard.tsx`، `README.md` |
| `src/ui/FocusPage/` | `FocusPage`: صفحة فيها حاجة واحدة بس (درس، جولة، اختبار) | `FocusPage.module.css`، `FocusPage.tsx`، `README.md` |
| `src/ui/Icon/` | Icon: أيقونة Lucide بالاسم (المجموعة في paths.gen.ts) | `Icon.module.css`، `Icon.tsx`، `README.md` |
| `src/ui/Mixed/` | `Mixed`: نص عادي فيه عربي وإنجليزي | `Mixed.tsx`، `README.md` |
| `src/ui/Notice/` | `Notice`: رسالة كاملة ومعاها الخطوة الجاية | `Notice.module.css`، `Notice.tsx`، `OpenProblem.tsx`، `README.md`، `errors.ts` |
| `src/ui/Nudge/` | `Nudge`: عرض هادي بزرار واحد وممكن يتقفل | `Nudge.module.css`، `Nudge.tsx`، `README.md` |
| `src/ui/Page/` | `Page`: عمود الصفحة وعنوانها، و`Section` لجزء بعنوان | `Page.module.css`، `Page.tsx`، `README.md` |
| `src/ui/ProgressBar/` | ProgressBar: شريط تقدّم رفيع، بيتملي من ناحية البداية (اليمين في العربي) | `ProgressBar.module.css`، `ProgressBar.tsx`، `README.md` |
| `src/ui/RankBar/` | `RankBar`: الباقي للرتبة الجاية | `README.md`، `RankBar.module.css`، `RankBar.tsx` |
| `src/ui/Rich/` | Rich: بيعرض النص المنسّق (rich) كعناصر آمنة من غير innerHTML | `README.md`، `Rich.module.css`، `Rich.tsx`، `lines.test.ts`، `lines.ts`، `nodes.tsx`، `richParse.test.ts`، `richParse.ts` |
| `src/ui/Ring/` | `Ring`: حلقة بتتملي مع التقدّم | `README.md`، `Ring.module.css`، `Ring.tsx` |
| `src/ui/RowLink/` | `RowLink`: سطر كامل بيفتح صفحة | `README.md`، `RowLink.module.css`، `RowLink.tsx` |
| `src/ui/Segmented/` | `Segmented`: اختيار واحد من كام قيمة | `README.md`، `Segmented.module.css`، `Segmented.tsx` |
| `src/ui/Skeleton/` | `Skeleton`: مكان المحتوى وهو بيحمّل | `README.md`، `Skeleton.module.css`، `Skeleton.tsx` |
| `src/ui/Stars/` | `Stars`: نجوم إتقان القاعدة (من 0 لـ 3) | `README.md`، `Stars.module.css`، `Stars.tsx` |
| `src/ui/Switch/` | `Switch`: إعداد بيتفتح ويتقفل | `README.md`، `Switch.module.css`، `Switch.tsx` |
| `src/ui/TermRow/` | `src/ui/TermRow/` | `README.md`، `TermRow.module.css`، `TermRow.tsx` |
| `src/ui/Tile/` | Tile: بلاطة كلمة بتتدّاس (رتّب الجملة وأي نوع فيه كلمات بتتنقل) | `README.md`، `Tile.module.css`، `Tile.tsx` |
| `src/ui/Toast/` | `Toast`: رسالة قصيرة تحت | `README.md`، `Toasts.module.css`، `Toasts.tsx`، `toast.ts` |
| `src/ui/TrackIcon/` | `TrackIcon`: أيقونة المسار بلونه | `README.md`، `TrackIcon.module.css`، `TrackIcon.tsx` |
| `src/ui/Why/` | `Why`: صندوق «ليه؟» اللي بيظهر بعد كل سؤال، صح أو غلط | `README.md`، `Why.module.css`، `Why.tsx` |
| `src/ui/WordDiff/` | WordDiff: جملة كلمة بكلمة، والكلمات الناقصة متعلّم عليها | `README.md`، `WordDiff.module.css`، `WordDiff.tsx` |
| `src/ui/hooks/` | `hooks/`: إعادة الرسم لما خدمة تتغيّر، وانتظار نتيجة | `README.md`، `useBusy.ts`، `useStore.ts` |
| `src/ui/layers/` | (مفيش README) | `place.ts` |
| `src/ui/text/` | `src/ui/text/`: محرك النص المختلط (عربي وإنجليزي) | `README.md`، `anyAuthor.test.ts`، `chars.ts`، `count.ts`، `dates.ts`، `days.ts`، `direction.ts`، `isolate.test.ts`، `isolate.ts`، `lines.ts`، `runs.ts`، `sentence.ts`، `serverW6.test.ts`، `tags.ts`، `text.test.ts`، `tidy.test.ts`، `tidy.ts`، `wrap.ts` |
