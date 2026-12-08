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
