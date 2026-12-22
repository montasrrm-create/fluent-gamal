آخر تحديث: 2026-12-11

# `progress/`: تقدّم المتعلّم بنفس شكل الموقع القديم

بيقرا ويكتب نفس المفتاح `fluent_v1` في `localStorage` (عن طريق `Store`) وبنفس الشكل اللي في أول `js/common.js`، فالمتعلّم مش هيخسر أي تقدّم لما ننقل للتطبيق الجديد. أي حقل مانعرفوش بيفضل زي ما هو.

| الملف | شغلته |
|---|---|
| `state.ts` | شكل الحالة بـ Zod، و`emptyState()`، و`parseState()`: الحقل البايظ بيرجع لقيمته الافتراضية لوحده، والباقي مايتلمسش |
| `merge.ts` | `mergeState()`: نسخة TypeScript مطابقة لـ `server/modules/progress/merge.ts` (الـ test بيقارنها بالأصل) |
| `rules.ts` | تحديثات نقية: `addXP` (اليوم والـ streak)، و`markLessonDone` (بونص 25 أول مرة)، والغلطات (`recordMistake` / `saveForLater` / `answerMistake` / `clearMistake` / `pruneGone`) |
| `progress.ts` | `createProgress({store, now})`: `get` و`update` و`subscribe` و`dirty` و`applyOutcome` |

## قواعد

- الوقت دايمًا جاي من بره (`today` و`at`)؛ مفيش `Date.now()` جوه `rules.ts`.
- مفتاح الغلطة في `applyOutcome` هو `L:<lessonId>:<itemKey>` زي القديم (مثلًا `itemKey = "q:3"`).
- لو عدّلت `merge.ts` لازم `server/modules/progress/merge.ts` و`mergeState` في `js/common.js` يتعدّلوا بنفس الشكل.
