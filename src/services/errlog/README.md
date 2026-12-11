آخر تحديث: 2026-12-11

# errlog: سجل الأخطاء من المتصفح لـ `/api/log`

نقل لـ `js/errlog.js` القديم بنفس شكل الأحداث بالظبط، عشان `functions/_lib/errlog.js` وأدوات MCP (`error_report` و`error_events`) بتقرا نفس الحقول. مابيسجّلش أبدًا اللي المتعلّم كتبه أو قاله.

| الملف | شغلته |
|---|---|
| `errlog.ts` | `createErrLog({store, api, now, page, version, random, timers})`: يضم التكرار في `n` (حسب view\|code\|msg)، يقف عند 25 حدث مختلف في الـ view، يبعت بعد 3 ثواني من آخر خطأ، ويعيد كل 30 ثانية لو فيه حاجة لسه |
| `event.ts` | شكل الحدث، وتنضيف `code` (60) و`msg` (300) و`stack` (1500)، وفلتر `NOISE`، والصفحة من غير `?key=` |
| `queue.ts` | الطابور في `fv-errq` (آخر 60 بس)، ورقم الجهاز في `fv-dev` (أو `nostore`) |
| `send.ts` | `POST /api/log {events}` بأقدم 25؛ يشيلهم لو اتقبلوا أو 400/413، ويسيبهم غير كده؛ وoffline مايعملش إعادة |
| `listen.ts` | `listen(win, log, timers)`: أخطاء JS، والـ promises المرفوضة (إلا `AbortError`)، وscript/link اللي ماتحمّلوش، والصفحات المش موجودة، وflush عند `pagehide` وبعد `online` بثانية وبعد البداية بـ 5 ثواني |
| `overflow.ts` | حارس العرض: أول عنصر أعرض من الشاشة يتسجّل `layout_overflow` مرة واحدة، بعد 1.5 ثانية من `load` أو أي ضغطة |

## الفرق عن القديم
- رقم الجهاز القديم كان متخزّن نص خام مش JSON، و`Store` بيقرا JSON بس، فالأجهزة القديمة هتاخد رقم جديد مرة واحدة.
- انتظار الدخول (`CLOUD.ready`) والتوكن بقوا شغل `Api` نفسه، ومفيش `window.logErr`: الـ `ErrLog` بيتوصّل من `app.ts`.
