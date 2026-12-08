# Amino

تطبيق مجتمعات/منتديات اجتماعي (شبيه بتجربة Amino/Kyodo) — واجهة React تتواصل مع
باكند Fastify مستقل عبر REST API، وتخزين وسائط عبر Cloudinary.

> **ملاحظة حالة المشروع:** هذا المستودع قيد تجهيزه للنشر كمفتوح المصدر — راجع
> [`OPEN_SOURCE_READINESS_PLAN.md`](./OPEN_SOURCE_READINESS_PLAN.md) للحالة
> الكاملة قبل الاعتماد عليه بالإنتاج. **لا ترخيص مُختار بعد** (انظر قسم الترخيص
> أدناه) — لا تستخدم الكود تجارياً أو تُعيد توزيعه قبل إضافة ملف `LICENSE`.

## البنية التقنية

| الطبقة | التقنية |
|---|---|
| الواجهة | React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + react-router-dom |
| الباكند | Fastify + TypeScript + Zod (تحقق المدخلات) |
| قاعدة البيانات | PostgreSQL + Drizzle ORM (migrations بـ`backend/drizzle`) |
| المصادقة | جلسة بكوكيز (access/refresh) + تسجيل دخول Google OAuth اختياري |
| الوسائط | Cloudinary (رفع مباشر غير موقَّع من المتصفح) |
| البريد | SMTP (افتراضياً Mailpit محلياً بالتطوير) |

التفاصيل الكاملة بـ[`docs/architecture.md`](./docs/architecture.md) و
[`backend/API.md`](./backend/API.md).

## المتطلبات

- Node.js 22 أو أحدث (مثبَّت بـ[`.nvmrc`](./.nvmrc) — `nvm use`)
- PostgreSQL 16 أو أحدث يعمل محلياً (أو بحاوية Docker)
- حساب Cloudinary (لرفع الوسائط فعلياً أثناء التطوير — التطبيق يعمل بدونه لكل
  شيء ما عدا رفع ملفات)

## الإعداد

```bash
# 1) التبعيات
npm ci
npm --prefix backend ci

# 2) بيئة الباكند
cp backend/.env.example backend/.env
# عدّل DATABASE_URL على الأقل ليطابق قاعدتك المحلية

# 3) إنشاء القاعدة وتطبيق الـmigrations
createdb amino   # أو المكافئ بأداتك
npm --prefix backend run db:migrate

# 4) بيئة الواجهة (اختيارية بالتطوير المحلي — localhost:8080 افتراضي كافٍ)
cp .env.example .env

# 5) تشغيل الباكند والواجهة (نافذتا طرفية منفصلتان)
npm --prefix backend run dev    # http://localhost:8080
npm run dev                     # http://localhost:3000
```

## الأوامر الأساسية

| الأمر | الوصف |
|---|---|
| `npm run dev` | تشغيل خادم تطوير الواجهة |
| `npm run build` | بناء إنتاجي للواجهة |
| `npm run check:fast` | فحوص سريعة بلا خدمات حية (typecheck، ترجمات، توثيق API، اختبارات وحدة) |
| `npm run check` | الفحص الأشمل بلا اختبارات حية (يشمل بناء الواجهة) |
| `npm run check:all` | كل شيء، بما فيه اختبارات API وUI الحية (يحتاج خادماً يعمل) |
| `npm run test:unit` | اختبارات وحدة (`node:test`) لمنطق نقي بالباكند — بلا قاعدة بيانات |
| `npm run test:api` | اختبار API حي (`tests/api-smoke.mjs`) — يحتاج باكند يعمل فعلياً |
| `npm run test:ui` | اختبارات Playwright حية — تحتاج الواجهة والباكند يعملان معاً |
| `npm --prefix backend run db:migrate` | تطبيق migrations قاعدة البيانات |
| `npm --prefix backend run db:studio` | واجهة Drizzle Studio لاستعراض القاعدة |

**مهم قبل `test:api`/`test:ui`:** شغّل الباكند ببيئة اختبار معزولة
(`backend/.env.test.example`)، لا `.env` العادي — راجع
[`docs/testing.md`](./docs/testing.md#عزل-بيئة-الاختبار-عن-التطويرالإنتاج-p23p24-٢٠٢٦-١٢-٠٦).

## التوثيق

- [`docs/architecture.md`](./docs/architecture.md) — المعمارية العامة
- [`docs/security-and-data.md`](./docs/security-and-data.md) و
  [`docs/security-spec.md`](./docs/security-spec.md) — الصلاحيات والأمان
  (سجل تراكمي ناقص عمداً — راجع حالة كل بند قبل الاعتماد عليه)
- [`docs/testing.md`](./docs/testing.md) — دليل الاختبار الكامل
- [`backend/API.md`](./backend/API.md) — مرجع نقاط الـAPI

## الترخيص

**لم يُختر ترخيص بعد.** هذا قرار يخص مالك المشروع حصراً (تبعات قانونية حقيقية
على كيفية استخدام/إعادة توزيع الكود). راجع
[`OPEN_SOURCE_READINESS_PLAN.md`](./OPEN_SOURCE_READINESS_PLAN.md) لملخص
الخيارات الشائعة (MIT، Apache-2.0، GPL-3.0 وغيرها) قبل اتخاذ القرار.

## المساهمة

راجع [`CONTRIBUTING.md`](./CONTRIBUTING.md). للإبلاغ عن ثغرة أمنية، راجع
[`SECURITY.md`](./SECURITY.md) بدل فتح issue عام.
