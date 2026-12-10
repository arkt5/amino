# docs/archive/ — فهرس

| الملف/المجلد | ما هو | لماذا هنا |
|---|---|---|
| `firestore-security-and-data-historical.md` | نسخة `docs/security-and-data.md` الأصلية كاملة | وُثِّق الباكند الفعلي بملف جديد (P1.5) |
| `firestore-security-spec-historical.md` | نسخة `docs/security-spec.md` الأصلية كاملة | نفس السبب أعلاه |
| `aistudio-assets-review.md` | سجل قرار نقل ملفات `.aistudio`/`public/assets/aistudio` | P1.2 |
| `firebase-era-configs/` | `firebase-blueprint.json`، `firestore.indexes.json`، `firestore.rules`، `metadata.json` | نُقلوا من جذر المشروع (P5.6) — **تحقَّق فعلياً عبر grep شامل بكل `src/`/`backend/src/`/أدوات البناء أنه لا كود فعلي يحمّلها أو يستوردها** (المراجع الوحيدة الموجودة كانت تعليقات توثيقية تذكر `firestore.rules` كمصدر تاريخي لمنطق أعمال معيَّن، لا تحميل فعلي للملف). تُركوا موجودين بالكامل، لم يُحذفوا — راجعهم قبل أي حذف نهائي. |
| `agent-system-prompt-final.md` | برومبت بناء نظام الوكلاء الأصلي | نُقل من الجذر (P5.6) — قيمة تاريخية لفهم «لماذا» بنية `.claude/agents/` هكذا |
| `backend-and-android-migration-prompt.md` | برومبت الهجرة من Firebase للباكند الحالي | نُقل من الجذر (P5.6) — مرجع تاريخي لـ`docs/backend-migration.md` |
| `historical-prompt-pack-2026-10.md` | حزمة برومتات تنفيذ خام (أكتوبر ٢٠٢٦، كانت `kkk.md` بالجذر) | أُعيدت تسميتها ونُقلت (P5.6) — لا تُنشر باسم خام بجذر عام |
| `REVIEW-LOG.md` / `TASK-LOG.md` | سجلات عمل نموذجَي AI (Copilot مراجعاً / AI Studio منفّذاً) | نُقلا من الجذر (P5.6) — محفوظان بشفافية داخل الأرشيف لا بالواجهة |
| `TEST-LOG.before.md` / `UI-TEST-LOG.before.md` | لقطات سجلّي الاختبار قبل آخر جولة | نُقلتا (P5.6)؛ السجلان الحيّان `TEST-LOG.md`/`UI-TEST-LOG.md` بقيا بالجذر لأن سكربتات الاختبار تكتب فيهما وتُستشهد بهما كأدلة |
