آخر تحديث: 2026-12-25

# `progress/`: تقدّم المتعلّم بنفس شكل الموقع القديم

بيقرا ويكتب نفس المفتاح `fluent_v1` في `localStorage` (عن طريق `Store`) وبنفس الشكل من أول نسخة (`state.ts`)، فالمتعلّم مش هيخسر أي تقدّم لما ننقل للتطبيق الجديد. أي حقل مانعرفوش بيفضل زي ما هو.

| الملف | شغلته |
|---|---|
| `state.ts` | شكل الحالة بـ Zod، و`emptyState()`، و`parseState()`: الحقل البايظ بيرجع لقيمته الافتراضية لوحده، والباقي مايتلمسش |
| `merge.ts` | `mergeState()`: نسخة TypeScript مطابقة لـ `server/modules/progress/merge.ts` (الـ test بيقارنها بالأصل) |
| `practice.ts` | «اتمرّن على نوع واحد» (`S.prac`): اللي اتشاف في الدورة، والجولة اللي في النص |
| `lab.ts` | «تطبيق عملي» (`S.lab`): كل إجابة ومسودة، والخطوة، والنقط، والنتيجة، والمهارات الضعيفة |
| `mergeLab.ts` | جمع الأنشطة بين جهازين. نفس القواعد في `server/modules/progress/mergeLab.ts` (الـ test بيقارنهم) |
| `rules.ts` | تحديثات نقية: `addXP` (اليوم والـ streak)، و`markLessonDone` (بونص 25 أول مرة)، والغلطات (`recordMistake` / `saveForLater` / `answerMistake` / `clearMistake` / `pruneGone`) |
| `progress.ts` | `createProgress({store, now})`: `get` و`update` و`subscribe` و`dirty` و`applyOutcome` |

## قواعد

- الوقت دايمًا جاي من بره (`today` و`at`)؛ مفيش `Date.now()` جوه `rules.ts`.
- مفتاح الغلطة في `applyOutcome` هو `L:<lessonId>:<itemKey>` زي القديم (مثلًا `itemKey = "q:3"`).
- `S.prac`: لكل نوع آخر جولة تكسب، واللي اتشاف في نفس الدورة بيتجمع. `S.own`: اتحاد الجهازين.
- لو عدّلت `merge.ts` لازم `server/modules/progress/merge.ts` يتعدّل بنفس الشكل.
- الهدف والسرعة والصوت: آخر تغيير هو اللي بيكسب بين الأجهزة (`setAt`)، والهدف الافتراضي لجهاز جديد مايمسحش اختيار محفوظ في الحساب.
