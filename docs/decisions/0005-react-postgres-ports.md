آخر تحديث: 2026-12-22

# قرار 0005: React، وPostgreSQL هدف القاعدة، وكل خدمة بره ورا port

**الحالة:** جمال طلبه (2026-12-22)، واتنفّذ على branch `arch`.

**السبب:**
- الموقع مش هيفضل على Cloudflare، وممكن يشتغل على أكتر من سيرفر.
- المنصة هتكبر لمئات الـ features، فمش عايزين framework تجريبي ولا ربط بشركة واحدة.

**القرار:**
- **الواجهة:** React الأصلية بدل Preact.
- **القاعدة:** كل الـ SQL في الـ repositories، ورا `Database` port. شغال عليها D1 وSQLite وPostgreSQL، ونفس الاختبارات بتمشي على SQLite وPostgreSQL (`scripts/test-databases.mjs`). فروق PostgreSQL كلها في `server/core/db/postgresSql.ts`. مفيش ORM.
- **الاستضافة:** نفس `server/app.ts` بيشتغل من `platform/pages.ts` أو `platform/node.ts`. السيرفر مابيحفظش حاجة عنده، فينفع يتكرر.
- **AI والصوت:** ports في `server/core/ai/ports.ts`.
- **قراية الدروس:** الرفع بيتحاسب بشدة في السيرفر، والتطبيق متسامح وقت الفتح (`src/exercises/playable.ts`).

**النص العربي مع الإنجليزي (ضمان، مش مجهود اللي بيكتب):**
1. وقت الرفع: السيرفر بيظبط الترقيم والعلامات (`authoring/text/normalize.ts`).
2. وقت العرض: كل جملة في سطر، وكل قطعة إنجليزي معزولة (`src/ui/text/`).
3. الفحص: درس الفخاخ، وآلاف الجمل العشوائية (`anyAuthor.test.ts`)، وقياس مكان الحروف في متصفح حقيقي.

**لسه ماتجربش على سيرفر حقيقي:**
- `docker compose` وHTTPS في `deploy/vps/`.
- PostgreSQL حقيقي تحت ضغط. الاختبارات على PGlite.
- على الـ VPS مفيش Workers AI، فالصوت الجديد وفحص النطق محتاجين adapter لشركة تانية.
- قبل أول `ALTER TABLE` على PostgreSQL لازم سجل migrations، لأن ملفات الـ schema بتتشغل مع كل قومة.
