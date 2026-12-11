آخر تحديث: 2026-12-11

# speech: المايك بمحرّك المتصفح (`Speech` في `contracts.ts`)

`createSpeech({ log, win })`، والـ `win.SpeechRecognition` بييجي من `app.ts` (`SpeechRecognition || webkitSpeechRecognition`). الـ tests بتستخدم `FakeRec` من `fakes.ts`، من غير مايك حقيقي.

- جملة واحدة بالإنجليزي (`en-US`)، والكلام بيتبني من أول القايمة كل مرة عشان مفيش كلمة تضيع أو تتكرر.
- الـ AI مقفول (`AI_ON = false`)، فمفيش `/api/stt`. المسار موجود ومتوصّلش: لو اتدّى `record` و`fallback` بيتستخدموا بس لما المتصفح مالوش محرّك أو المحرّك قال إنه مش متاح.
- الأخطاء: `not-allowed` ← `denied`، `audio-capture` ← `no-mic`، `network`، `no-speech`، `aborted`، ومحرّك ناقص أو رافض ← `unsupported`.
- الزرار عمره ما يعلق: لو ماابتداش في 12 ثانية ← `no-mic`، ساكت 20 ثانية ← `no-speech`، `maxMs` (افتراضي 30 ثانية) أو `stop()` ← بيقفل ويرجّع اللي اتسمع، وبعد 1.5 ثانية بيقفله بالعافية.
- `listen` جديد بيلغي اللي شغال (يرجع `aborted`).

| الملف | شغلته |
|---|---|
| `speech.ts` | الـ factory ومسار السيرفر الاحتياطي |
| `recognition.ts` | جلسة استماع واحدة بالـ timers |
| `errors.ts` | تحويل أكواد المتصفح لـ `ListenError` |
| `text.ts` | الكلام النهائي والمؤقت من النتايج |
| `win.ts` | شكل `SpeechRecognition` (مش موجود في أنواع TypeScript) |
