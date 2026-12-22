آخر تحديث: 2026-12-22

# `push/`: التذكير اليومي وتثبيت التطبيق

| الملف | مسؤول عن |
|---|---|
| `types.ts` | العقد اللي الصفحات بتشوفه |
| `push.ts` | المنطق: التشغيل، والقفل، وتغيير الساعة |
| `device.ts` | الجهاز يقدر ولا لأ، والإذن |
| `keep.ts` | الحفظ على الجهاز في `fluent_push` |
| `win.ts` | المتصفح الحقيقي: الـ service worker وFirebase Messaging |

- جزء السيرفر في `server/modules/notifications`، والشرح الكامل في `NOTIFICATIONS.md`.
