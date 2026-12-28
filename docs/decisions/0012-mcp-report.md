آخر تحديث: 2026-12-28

# 0012: تقرير الـ MCP (أحجام، pagination، تشابه، dry_run، patch، عمليات مجمعة)

التقرير: `F:\fluent-vibes\docs\reports\2026-12-28-mcp-report.md`.

## القرارات
- **الأمثلة مش في الـ schema.** كل حقل سطر واحد بشكله (`[{en, ar, why}]`). الأمثلة في `get_authoring_guide`، والرفض بيعرض `correct_shape`. أي حقل جديد يتكتب كده، واختبار `test-mcp.mjs` بيرفض لو `tools/list` عدّى 25,000 حرف.
- **ردود الأدوات JSON من غير مسافات.**
- **`list_content`:** الافتراضي لسه كل العناصر (سكريبتات الرفع معتمدة على كده). الجديد `query` و`summary` و`limit`/`offset`.
- **`check_content_similarity`:** `all_tracks` بقت بـ `include_all_tracks:true`. الافتراضي `tracks`: سطر `id: skill` لكل مسار، عشان الموديل يفضل يحكم بالمعنى.
- **التشابه:** مرادفات عربي/إنجليزي في `server/modules/content/concepts.ts` (مش embeddings: تكلفة وتعقيد). ده مش فهم دلالي حقيقي؛ أي زوج يفوت يتضاف في الملف.
- **`dry_run`** في كل `upsert_*`: نفس الفحوص ومن غير أي كتابة (ولا مسار جديد).
- **`patch_content`:** `fields` و`edits` و`append`، والناتج بيعدّي على `publishing.upsert` نفسه. المحتوى القديم اللي ناقص «ليه» لازم يتكمّل وقت التعديل.
- **`set_status`/`set_tier`:** `ids` (لحد 100)، ولو id واحد غلط مفيش حاجة بتتغيّر.
- **`get_next_id`:** أكبر رقم في المسار + 1، للدروس والمقالات والتطبيقات بس (القواعد ليها أسماء).

## الرجوع
tag `stable-2026-12-28-mcp` على `fd1e9b1`.

## الجولة التانية: تقرير Gemini على الموقع الحي
- `patch_content`: `remove` (كل المواقع بتتحدد قبل أول حذف)، و`edits[].find` لجزء من نص.
- `list_tracks`: أعداد بس، و`detail:true` للشكل القديم.
- التشابه: الأيام والأوقات وكلمات الحكي العامة مابتتحسبش.
- الرجوع: tag `stable-2026-12-28-mcp2` على `5d151b1`.
