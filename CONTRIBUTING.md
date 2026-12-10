# المساهمة بمشروع Amino

شكراً لاهتمامك بالمساهمة. هذا دليل مختصر لحالة المشروع الحالية — **لا تزال
بعض قرارات الحوكمة (الترخيص، سياسة القبول النهائية) معلَّقة** (انظر
[`OPEN_SOURCE_READINESS_STATUS.md`](./OPEN_SOURCE_READINESS_STATUS.md))، فتوقّع
أن تتطور هذه الوثيقة.

## قبل البدء

1. اقرأ [`README.md`](./README.md) وأعدّ البيئة محلياً كما هو موصوف.
2. لأي تغيير يمسّ الأمان أو الصلاحيات (`backend/src/modules/**/routes.ts` أو
   `schema.ts` أو `service.ts`، منطق ملكية/عضوية/دور، auth/session/OAuth/CORS/
   rate-limit، أو أي migration) — راجع
   [`docs/security-spec.md`](./docs/security-spec.md) أولاً، وأضف/حدّث سطراً
   بنفس الجدول يوثّق مراجعتك قبل فتح الـPR.

## سير العمل

```bash
npm ci && npm --prefix backend ci
npm run check:fast          # فحوص سريعة بلا خدمات حية — شغّلها دوماً قبل الدفع
npm run test:unit           # اختبارات وحدة سريعة بلا قاعدة بيانات
```

للتغييرات الأكبر، شغّل أيضاً `npm run test:api`/`npm run test:ui` ببيئة اختبار
معزولة (`backend/.env.test.example`، **لا** `.env` العادي) — راجع
[`docs/testing.md`](./docs/testing.md).

## رسائل الـcommit والـPR

- عنوان واضح ومختصر يصف التغيير الفعلي، لا "fix" أو "update" وحدها.
- اربط أي issue ذي صلة.
- لأي تغيير صلاحيات: اذكر صراحةً بوصف الـPR أنك راجعت
  `docs/security-spec.md` وحدّثته.
- لا تُدرج أسراراً أو بيانات اختبار حقيقية (بريد/هاتف فعلي) بأي commit.

## الإبلاغ عن المشاكل

- خلل وظيفي/اقتراح ميزة: افتح issue عادي (قالب بالأسفل يوجّهك).
- ثغرة أمنية: **لا** تفتح issue عاماً — راجع [`SECURITY.md`](./SECURITY.md).

## قواعد الكود (ملخص — التفصيل بـ`CLAUDE.md`)

- الطبقات: مكوّن واجهة ← hook ← خدمة (`src/core/services/`) ← `apiFetch`/
  `apiStream` (`src/core/config/api.ts`) فقط للاتصال بالباكند. لا استدعاء
  مباشر لمسار API من مكوّن أو hook.
- الباكند: مسار (`routes.ts`) ← خدمة (`service.ts`) تنفّذ منطق الصلاحيات —
  لا منطق صلاحيات داخل `routes.ts` نفسه.
- أي حقل حساس (دور، `xp`، عدّادات) يُحدَّث عبر دالة خدمة مخصصة، لا تحديث كامل
  للكائن من مدخلات العميل مباشرة (mass assignment).
