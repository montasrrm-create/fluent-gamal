آخر تحديث: 2026-12-11

# auth: تسجيل الدخول بجوجل (`Auth` في `contracts.ts`)

`createAuth({ store, log, hostname, load? })`. الـ `load` الافتراضي بيحمّل Firebase الحقيقي كـ lazy chunk، والـ tests بتدّيله `fakeFirebase()` من `fakes.ts` من غير نت.

- الحالة: `loading` (ومعاها الحساب المتفتكر من `fv-acct`) ← `guest` أو `signed-in` أول ما Firebase يرد، وكلامه هو النهائي.
- `fv-acct` بنفس المفتاح ونفس شكل `js/common.js`، فالصفحات القديمة والجديدة بتشوف نفس الحساب. الـ `plan`/`sub` بيفضلوا لو نفس الـ `uid`، والملف بيتمسح مع الخروج. عمره ما بيشيل توكن.
- `token()`: توكن جديد من الـ SDK، و`null` للضيف أو وقت التحميل.
- `signInWithGoogle()`: popup جوجل مع `prompt=select_account`. لو المتعلّم قفله يرجع `cancelled` (مش غلطة)، وأي فشل تاني يرجع `failed` ويتسجّل `auth_signin_failed`. رسالة الغلط للمتعلّم شغلة الـ UI.
- لو الـ SDK فشل يتحمّل: بيتسجّل `auth_load_failed`، والحساب المتفتكر يفضل ظاهر، وبيحاول تاني مع ضغطة الدخول.
- `signOut()` بيخرج بس، ورفع التقدّم قبل الخروج شغلة `sync`.

| الملف | شغلته |
|---|---|
| `auth.ts` | الـ factory والحالة والأخطاء |
| `firebase.ts` | الملف الوحيد اللي بيستورد `firebase` (بـ `import()`) |
| `config.ts` | قيم المشروع و`authDomain(hostname)`: الموقع نفسه على `fluent-gamal.pages.dev` و`dev.`، وغير كده `gamalwebsite.firebaseapp.com` |
| `remembered.ts` | قراية وكتابة ومسح `fv-acct` |
| `fakes.ts` | `fakeFirebase()` و`fakeLog()` للـ tests |
