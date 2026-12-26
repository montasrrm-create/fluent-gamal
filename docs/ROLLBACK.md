آخر تحديث: 2026-12-26

# الرجوع لأكتر نسخة مستقرة

**النسخة:** `93e9b75` (2026-12-26، قبل Bit Skills). محفوظة في tag وbranch بنفس الاسم `stable-2026-12-26` على GitHub (`montasrrm-create/fluent-gamal`). جمال قال عليها «النسخة الحالية مستقرة جدا».

## أسرع طريقة (دقيقة): من Cloudflare
- Cloudflare ← Workers & Pages ← `fluent-gamal` ← Deployments.
- دوّر على النشر بتاع `main` اللي الـ commit بتاعه `93e9b75`، ومن قايمة الـ ⋯ اختار **Rollback to this deployment**.
- الموقع بيرجع فورًا، والكود على GitHub مابيتغيرش.

## من الكود (عشان `main` نفسه يرجع)
- من فولدر `F:\fluent-vibes\_wt-dev`:
  - `git checkout -B rollback stable-2026-12-26 && npm run build && npm run check:dist` (المفروض `dist/` يبقى زي ما هو).
  - النشر على `main` بيحتاج force، فاعمله بعد موافقة جمال بس: `bash ../content-why/.log/push.sh +rollback:main`.
- Cloudflare بيبني ويرفع لوحده بعد الـ push بحوالي دقيقتين.

## اللي مابيرجعش
- **قاعدة البيانات** (D1): الدروس المرفوعة وتقدّم المتعلمين مابيتغيروش. Bit Skills مابتضيفش جدول ولا عمود: اسم المهارة بيتحفظ جوه `tracks.metadata.skill`، والنسخة القديمة بتتجاهله.
- **تقدّم المتعلم على جهازه** (`fluent_v1`): المهارة اللي اتحققت بتتحفظ في `cel["skill-<id>"]`، والنسخة القديمة بتسيبها زي ما هي.
