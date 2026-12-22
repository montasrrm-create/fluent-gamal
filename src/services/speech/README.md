آخر تحديث: 2026-12-22

# speech: المايك بمحرّك المتصفح (`Speech` في `contracts.ts`)

`createSpeech({ log, win })`، والـ `win.SpeechRecognition` بييجي من `app.ts` (`SpeechRecognition || webkitSpeechRecognition`). الـ tests بتستخدم `FakeRec` من `fakes.ts`، من غير مايك حقيقي.

- جملة واحدة بالإنجليزي (`en-US`)، والكلام بيتبني من أول القايمة كل مرة عشان مفيش كلمة تضيع أو تتكرر.
- لو المتصفح مالوش محرّك، أو المحرّك مش شغال على الجهاز، التسجيل بيروح للسيرفر (`POST /api/stt`). قبلها بنسأل `GET /api/stt`: لو السيرفر مش مقدّم الخدمة دلوقتي، المتعلم ما بيتكلمش على الفاضي.
- كل فشل بيرجع بسببه الحقيقي، والكلام اللي بيتعرض للمتعلم في `src/exercises/_core/MicNote.tsx`.
- الأخطاء: `not-allowed` ← `denied`، `audio-capture` ← `no-mic`، `network`، `no-speech`، `aborted`، ومحرّك ناقص أو رافض ← `unsupported`.
- الزرار عمره ما يعلق: لو ماابتداش في 12 ثانية ← `no-mic`، ساكت 20 ثانية ← `no-speech`، `maxMs` (افتراضي 30 ثانية) أو `stop()` ← بيقفل ويرجّع اللي اتسمع، وبعد 1.5 ثانية بيقفله بالعافية.
- `listen` جديد بيلغي اللي شغال (يرجع `aborted`).

| الملف | شغلته |
|---|---|
| `speech.ts` | الـ factory ومسار السيرفر الاحتياطي |
| `recorder.ts` | تسجيل جملة واحدة: بيقف لوحده لما المتعلم يسكت |
| `browserMic.ts` | المايك الحقيقي ورا `recorder.ts` |
| `server.ts` | السيرفر بيقدّم الخدمة دلوقتي؟ والتسجيل ← كلام |
| `recognition.ts` | جلسة استماع واحدة بالـ timers |
| `errors.ts` | تحويل أكواد المتصفح لـ `ListenError` |
| `text.ts` | الكلام النهائي والمؤقت من النتايج |
| `win.ts` | شكل `SpeechRecognition` (مش موجود في أنواع TypeScript) |
