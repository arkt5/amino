# تدقيق التبعيات غير المستخدمة (P5.1، مكتمل)

> **لم تُحذف أي تبعية من `package.json` بهذه الجولة.** الخطة تطلب تشغيل `npm ci`
> وبناء كامل كتحقق بعد كل دفعة حذف — غير ممكن ببيئة بلا اتصال شبكة. الأدلة
> أدناه قوية (بحث شامل بـ`grep` عبر كامل `src/`، مع تحقق من سلامة أداة البحث
> نفسها)، لكن التنفيذ الفعلي للحذف يحتاج جلسة بشبكة لتأكيد البناء يبقى سليماً.

## جذر المشروع (`package.json`) — 7 تبعيات بلا أي مرجع فعلي

| الحزمة | النوع | الدليل |
|---|---|---|
| `express` | dependency | لا استيراد بأي ملف `.ts`/`.js`/`.mjs`؛ لا ملف `server.js` فعلي بجذر المشروع (الباكند الفعلي بـ`backend/`، Fastify لا Express) |
| `dotenv` | dependency | لا استيراد بـ`src/`؛ القيم تُقرأ عبر `import.meta.env` (Vite) حصراً بالواجهة |
| `@google/genai` | dependency | لا استيراد بأي مكان — بقية الأرجح من أداة بناء سابقة (AI Studio، انظر `metadata.json` المؤرشف) |
| `@types/express` | devDependency | يطابق غياب `express` نفسه |
| `autoprefixer` | devDependency | لا ملف `postcss.config.*` بجذر المشروع — Tailwind v4 عبر `@tailwindcss/vite` يتعامل مع هذا داخلياً |
| `lucide-react` | dependency | **صفر استيراد بكامل `src/`** (بحث بعدة صيغ) — المشروع يستخدم SVG مضمَّن مباشرة بدلاً منه (56 ملفاً يحوي `<svg`) |
| `motion` | dependency | **صفر استيراد بكامل `src/`** (بحث بعدة صيغ) |

تحقَّق من سلامة أداة البحث نفسها: `grep` نفسها وجدت 51 ملفاً يستورد
`react-router-dom` فعلياً (تبعية معروفة الاستخدام) — فالنتيجة "صفر" للسبعة أعلاه
ليست خللاً بأداة البحث.

## جذر المشروع — تكرار مُصلَح بالفعل

- `vite` كان مكرراً بـ`dependencies` و`devDependencies` معاً — أُزيل من
  `devDependencies` (أُصلح بجولة سابقة، P5.1 الأولى).

## الباكند (`backend/package.json`) — لا شيء غير مستخدم

كل التبعيات (`fastify`, `@fastify/*`, `@node-rs/argon2`, `drizzle-orm`,
`postgres`, `zod`, `nodemailer`, `dotenv`) مُستخدَمة فعلياً — تحقَّق من كل منها
أثناء قراءة الكود بـP1.5/P2.9 (مثال: `dotenv` فعلياً مُستوردة بـ
`backend/src/lib/env.ts` و`backend/src/db/migrate.ts`، على عكس الجذر).

## خطوات التنفيذ الفعلي (لك، بجلسة بشبكة)

```bash
npm uninstall express dotenv @google/genai @types/express autoprefixer lucide-react motion
npm ci && npm run check:all   # تأكد من عدم كسر شيء قبل الدفع
```

احذف دفعة واحدة أو اثنتين كحد أقصى بكل مرة (لا السبعة معاً دفعة واحدة)، وشغّل
`npm run build` بعد كل دفعة — إن ظهر خطأ "Cannot find module"، كان أحد هذه
الأسماء مستخدَماً فعلياً بطريقة لم يكشفها هذا البحث النصي (مثل استيراد ديناميكي
بمتغيّر محسوب)، فأعده فوراً.

## التنفيذ الفعلي (٢٠٢٦-١٢-١٠) — VERIFIED

- **حُذفت التبعيات السبع** (`express`، `dotenv`، `@google/genai`، `lucide-react`،
  `motion` كتبعيات؛ `@types/express`، `autoprefixer` كتطوير) بعد إعادة التحقق
  من صفر استيراد بكلٍّ منها عبر `src/scripts/tests` وملفات الإعداد.
- **اكتُشف عيب إضافي أثناء التنفيذ**: `package-lock.json` كان **غير متزامن** مع
  `package.json` أصلاً — `npm ci` كان يفشل من clone نظيف (`Missing: ... from lock
  file`)، أي إن خطوات README نفسها ووظيفة CI كانتا ستفشلان. أُعيد توليد القفل
  (`npm install`) قبل الحذف، ثم تحقق `npm ci` نظيف بعد كل خطوة.
- التحقق الكامل بعد الحذف وإعادة التثبيت من الصفر: `npm ci` (135 حزمة بدل 301) +
  `npm run check` + ‏`npm run build:backend` — كلها ناجحة.
- **ترقيات أمنية مصاحبة** (من `npm audit`): الواجهة أُصلحت كل ثغراتها ضمن النطاق
  (`npm audit fix` → **0 ثغرات**)؛ الباكند رُقّي كسراً للتوافق مع تحقق كامل:
  `drizzle-orm 0.36→0.45.4` (SQL injection بـGHSA-gpj5-g38j-94v9)،
  `zod 3→4.6.7`، ‏`nodemailer 6→10.6.6`، ‏`drizzle-kit 0.28→0.31.11` — بعدها
  `tsc` + هجرات على قاعدة فارغة جديدة + `test:api` ‏453 ناجحة. المتبقي بالباكند:
  4 ثغرات **متوسطة** بسلسلة `esbuild` عبر `drizzle-kit` (أداة تطوير CLI فقط،
  لا تصل كود الإنتاج المنشور) — موثّقة كخطر متبقٍّ منخفض، تُراجع عند أي ترقية
  قادمة لـ`drizzle-kit`.
