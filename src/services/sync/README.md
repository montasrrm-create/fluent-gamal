آخر تحديث: 2026-12-11

# `sync/`: مزامنة التقدّم مع حساب المتعلّم

نسخة من `js/cloud.js` (السطور 36-80) بنفس الفكرة بالظبط. شغلتها إنها تحمي تقدّم المتعلّم، فهي صارمة.

| الملف | شغلته |
|---|---|
| `rules.ts` | قواعد نقية: إمتى نعمل pull، وإمتى يتسمح بـ push، وأكشن كل tick، والحالة اللي الواجهة بتعرضها، و`mergeAccount()` (نفس `mergeState`) |
| `transfer.ts` | الحركتين على الشبكة: `pull` (GET ← دمج ← حفظ ← PUT) و`push` (PUT) |
| `sync.ts` | `createSync({auth, api, progress, log, timers, onPageHide})`: بيربط تغيّر الـ auth، والـ tick كل 30 ثانية، وإخفاء الصفحة |
| `fakes.ts` | fakes للتست بس (Auth وApi وtimers وpage hide) |

## قواعد

- أول ما المتعلّم يسجّل دخول بـ uid لسه ماعملناش له pull في الصفحة دي: `GET /api/progress` ← `mergeState(local, account)` ← `progress.update` ← `PUT`.
- **الـ pull لو فشل عمره ما يوصّل لـ PUT** (مفيش كتابة عمياء فوق الحساب)؛ بيتعاد في الـ tick الجاي، وبيتسجّل `sync_pull_failed`.
- الـ PUT بيروح بس لو: مسجّل دخول + اتعمل pull لنفس الـ uid + فيه تغييرات. `markSynced()` قبل الإرسال؛ ولو فشل بنعلّم `owed` عندنا فيتبعت تاني (مش محتاجين `markDirty` من `progress`). `sync_push_failed` بيتسجّل إلا في الـ keepalive.
- لو الحساب اتغيّر وإحنا مستنيين الـ GET، النسخة بتترمي.
- تسجيل الخروج: اللي بينادي يعمل `await sync.push()` الأول وبعدين `auth.signOut()`؛ لما الحالة تبقى guest بننسى `pulledFor`.
- الحالة: `off` (ضيف) / `pulling` / `synced` / `pending` (فيه تغييرات لسه ماتأكدتش) / `error`.
- مفيش globals: الـ timers و`onPageHide` (pagehide + visibilitychange → hidden) جايين من `app.ts`.
