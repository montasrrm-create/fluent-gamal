آخر تحديث: 2026-12-22

# core/db: قاعدة البيانات

الـ repositories بتشوف `Database` بس (`database.ts`)، وبتكتب SQL عادي بأماكن `?1 ?2`. مين اللي بيرد (D1 ولا PostgreSQL) مش شغلها.

| الملف | بيعمل إيه |
|---|---|
| `d1.ts` | Cloudflare D1 |
| `postgres.ts` | PostgreSQL (من غير driver: بياخد اتصال بالشكل `PgConnection`) |
| `postgres.pool.ts` | الـ driver `pg`. بيتحمّل على Node بس |
| `postgresSql.ts` | **كل** فروق PostgreSQL: `?1` بتبقى `$1`، و`INTEGER` بتبقى `BIGINT`، و`BLOB` بتبقى `BYTEA` |
| `sqlText.ts` | بيفرّق بين الكود والنص والتعليق جوه SQL |
| `connect.ts` | `DATABASE_URL` بيبقى قاعدة مفتوحة، وبيعمل الجداول من `migrations/` |
| `selfCreating.ts` | جدول بيتعمل أول ما يتطلب |

## قواعد الـ SQL

- قيمة ممكن تبقى `null` ومقارنتها `IS NULL`: اكتب `CAST(?1 AS TEXT) IS NULL`، عشان PostgreSQL لازم يعرف نوعها.
- مع `GROUP BY` كل عمود يا إما في المجموعة يا إما جوه `MAX()` أو زيها.
- الملفات في `migrations/` لازم تفضل `IF NOT EXISTS`: بتتشغل مع كل قومة على PostgreSQL. تغيير جدول موجود (`ALTER`) محتاج سجل migrations الأول.

## محرك جديد

adapter في ملف واحد، وسطر في `connect.ts`، وإضافته في `scripts/lib/engines.mjs`. يتقبل لما `node scripts/test-databases.mjs` يعدّي.
