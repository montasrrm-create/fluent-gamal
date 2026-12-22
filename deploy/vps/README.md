آخر تحديث: 2026-12-22

# تشغيل FluentVibes على VPS

نفس السيرفر اللي شغال على Cloudflare، بس بـ Node وقاعدة بيانات PostgreSQL. الموقع على Cloudflare مابيتأثرش.

| الحاجة | بتعمل إيه |
|---|---|
| `postgres` | قاعدة البيانات، والداتا في volume اسمه `pgdata` |
| `app` | الموقع و`/api` و`/mcp`. ممكن تشغّل منه أكتر من نسخة |
| `reminders` | بيخبط على `/api/push/run` كل 15 دقيقة. نسخة واحدة بس |
| `caddy` | HTTPS تلقائي وتوزيع الطلبات على النسخ |

## اللي لازم تعرفه قبل ما تنقل

- **الذكاء الاصطناعي والصوت:** `Workers AI` موجود على Cloudflare بس. على الـ VPS المقاطع الصوتية المتخزنة قبل كده بتشتغل عادي بعد نقل الداتا، لكن مفيش صوت جديد ولا تعرف على الكلام ولا مدرّس لحد ما نضيف مزوّد (ملف واحد في `server/core/ai/` وسطر في `providers.ts`).
- **تسجيل الدخول:** لازم تضيف النطاق الجديد في Firebase (`Authentication` ثم `Settings` ثم `Authorized domains`). ولو عايز نافذة Google تعرض نطاقك: ضيفه في `OWN_SITES` في `src/services/auth/config.ts` واعمل build، وضيف `https://<النطاق>/__/auth/handler` في الـ OAuth client.
- **`dist/`:** الصورة بتنسخ `dist/` المتبنية من الريبو، فاتأكد إنها أحدث حاجة.

## الخطوات

1. VPS عليه Docker وDocker Compose، وسجل DNS من نوع `A` للنطاق بيشاور على عنوانه، والبورتات 80 و443 مفتوحة.
2. انسخ الريبو على السيرفر وادخل فولدره.
3. جهّز الإعدادات:

```sh
cp deploy/vps/.env.example deploy/vps/.env
nano deploy/vps/.env          # DOMAIN و POSTGRES_PASSWORD على الأقل
```

4. شغّل:

```sh
docker compose -f deploy/vps/docker-compose.yml up -d --build
docker compose -f deploy/vps/docker-compose.yml ps
curl https://<النطاق>/api/health      # {"ok":true,"db":true,...}
```

الجداول بتتعمل لوحدها أول ما التطبيق يقوم.

## نقل الداتا من Cloudflare D1

1. على جهازك (محتاج دخول Cloudflare بتاعك):

```sh
npx wrangler d1 export fluent-prod --remote --output=fluent-prod.sql
```

2. انقل الملف للسيرفر، وبعدين:

```sh
docker compose -f deploy/vps/docker-compose.yml run --rm -v "$PWD/fluent-prod.sql:/app/export.sql:ro" app \
  node scripts/move-database.mjs export.sql
```

- النقل كله أو لا حاجة، ولو الجداول فيها داتا بيرفض. `--replace` بيمسح داتا PostgreSQL ويحط داتا الملف مكانها.
- بيطبع عدد الصفوف لكل جدول بعد النقل.
- الملف فيه بيانات المستخدمين: امسحه بعد ما تخلص.
- اللي يتكتب على الموقع القديم بعد الـ export مش هيتنقل، فاعمل النقل الأخير وقت التحويل.

## مفتاح الأدمن (MCP)

لو نقلت الداتا فمفاتيحك القديمة شغالة. لمفتاح جديد:

```sh
docker compose -f deploy/vps/docker-compose.yml run --rm app node scripts/new-admin-key.mjs "owner"
docker compose -f deploy/vps/docker-compose.yml exec postgres psql -U fluentvibes -d fluentvibes
# الصق سطر INSERT اللي ظهر
```

## التشغيل اليومي

```sh
docker compose -f deploy/vps/docker-compose.yml logs -f app
git pull && docker compose -f deploy/vps/docker-compose.yml up -d --build      # تحديث
docker compose -f deploy/vps/docker-compose.yml exec -T postgres pg_dump -U fluentvibes fluentvibes | gzip > backup.sql.gz
```

خد النسخة الاحتياطية بشكل دوري وخزّنها بره السيرفر.

## من غير Docker

Node 24 وPostgreSQL:

```sh
cd <الريبو> && npm ci
DATABASE_URL=postgres://... PUBLIC_URL=https://<النطاق> node server/platform/node.ts
APP_URL=http://127.0.0.1:8080 node server/platform/cron.ts     # في process تاني
```

محتاج قدامه reverse proxy بيعمل HTTPS.

## اللي اتجرب واللي لأ

اتجرب: السيرفر على Node (نسختين مع بعض على PostgreSQL داخلي `PGlite`)، ونقل الداتا على قاعدة تجريبية. **ماتجربش:** `docker build` و`docker compose` وCaddy وشهادة HTTPS وPostgreSQL منفصل على سيرفر حقيقي.
