آخر تحديث: 2026-12-22

# platform: المضيف

كل مضيف ليه ملفات دخول صغيرة هنا، والتطبيق نفسه (`server/app.ts`) واحد.

| الملف | بيعمل إيه |
|---|---|
| `pages.ts` | Cloudflare Pages (من `functions/`) |
| `node.ts` و`node/` | أي جهاز عليه Node: الـ API وملفات `dist/` بنفس سلوك Pages |
| `firebaseProxy.ts` | تمرير `/__/auth/*` لـ Firebase، للاتنين |
| `reminders.ts` | الخبطة على `/api/push/run`، للاتنين |
| `cron.ts` | ساعة التذكير على الـ VPS (`workers/` هي ساعة Cloudflare) |

التشغيل على VPS: `deploy/vps/README.md`. الاختبار: `node scripts/test-node-host.mjs`.
