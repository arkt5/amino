# تقرير المهام — خطة الجاهزية للـOpen Source

> **تصحيح (٢٠٢٦-١٢-٠٦، جولة ثالثة)**: هذا الملف صنَّف 23 بنداً "منجزة" بمعيار
> "كود مكتوب ومنطقياً سليم". بعد مراجعة أشد (تكليف تنفيذي مخصص)، **التصنيف
> الدقيق والمعتمَد الآن هو `TASKS-23-STATUS.md`**: 6 VERIFIED فعلاً، 11 PARTIAL،
> 6 BLOCKED (صفر NOT STARTED) — بمعيار "لا ✅ إلا بتشغيل فعلي يثبته". اعتمد ذاك
> الملف للحالة الدقيقة؛ هذا الملف أدناه لا يزال يصف **ما تغيّر فعلياً بالكود**
> بدقة، فقط عنوان "منجزة" لم يعد دقيقاً وفق المعيار الأشد.

آخر تحديث: ٢٠٢٦-١٢-٠٦. المرجع الكامل بالتفصيل والأدلة: `OPEN_SOURCE_READINESS_STATUS.md`
و`docs/EXECUTION-EVIDENCE.md` و`TASKS-23-STATUS.md`. هذا الملف ملخَّص مباشر: ماذا تم،
وماذا بقي وكيف تُنجزه أنت.

---

## الجزء ١ — المهام المنجزة (23 من 34)

### المرحلة ١ — البوابة الحرجة
- **P1.2 تصنيف ملفات داخلية**: `.aistudio/` بـ`.gitignore`، ملفا `public/assets/aistudio/` غير المرجعيين نُقلا لـ`_removed-from-public-and-tracking/`.
- **P1.4 فصل إعدادات localhost/Cloudinary**: `src/core/config/api.ts` يفشل بوضوح ببناء إنتاجي بلا `VITE_API_URL`؛ `mediaService.ts` و`.env.example` صارا قابلين للتخصيص عبر env vars.
- **P1.5 توثيق أمان مطابق للباكند** (جولتان كاملتان): `docs/security-and-data.md`/`security-spec.md` مكتوبان بالكامل من قراءة كود فعلية — communities، posts، chat (قراءة/أعضاء/دردشة خاصة/استضافة)، search، auth (refresh token rotation + اكتشاف سرقة)، كل 8 ملفات schema.ts. **وُجدت وأُصلحت علّتا سباق حقيقيتان بالكود نفسه** (`claimDailyLoginXp`، `banMember`).
- **P1.6 تحديث وكلاء Claude**: `security-reviewer.md` إعادة كتابة كاملة؛ `builder.md`/`doc-reporter.md`/`intake.md`/`state-verifier.md`/`ui-designer.md` محدَّثة من Firestore للباكند الحالي.
- **P1.7 تصنيف إخفاقات آخر اختبار**: السبب الجذري موثَّق (429 rate-limit)، ليس خللاً وظيفياً.

### المرحلة ٢ — جودة الاختبار
- **P2.1 Node version policy**: `.nvmrc` (جذر + backend) + `engines` بكلا `package.json`.
- **P2.2 توحيد أوامر package.json**: `typecheck`/`build:backend`/`check:fast`/`check:all`/`test:integration`/`test:e2e`/`test:unit`/`health` مضافة بلا حذف أي أمر قائم.
- **P2.4 فصل حدود المعدّل بالاختبار**: `backend/.env.test.example` يرفع `AUTH_RATE_LIMIT_MAX` لـ500.
- **P2.7 اختبارات وحدة حقيقية**: `tests/unit/` (ids، xpLevel، detectTextLocale) — **14/14 تمر فعلياً**، تحقَّقت منها عدة مرات.
- **P2.8 توسعة فحص عقد الـAPI**: `scripts/check-api-contracts.mjs` يبلّغ الآن أيضاً عن مسارات باكند بلا استدعاء واجهة مطابق.

### المرحلة ٣ — جاهزية الإنتاج
- **P3.2 Dependabot**: `.github/dependabot.yml`.
- **P3.3 جاهزية Fastify**: `trustProxy` بالإنتاج، `/health` يفحص القاعدة فعلياً، إغلاق تدريجي حقيقي على SIGTERM/SIGINT.
- **P3.4 SMTP حقيقي**: `SMTP_USER`/`SMTP_PASS`/`SMTP_SECURE` بـ`env.ts`/`mailer.ts`.
- **P3.5 تسجيل موحَّد**: `scripts/write-run-summary.mjs` — شُغِّل فعلياً وسجَّل نتائج حقيقية.
- **P3.6 فحص صحة المشروع**: `scripts/health-check.mjs` — شُغِّل فعلياً وأعطى نتائج صحيحة.

### المرحلة ٤ — استقلالية الأدوات (الثلاثة كاملة)
- **P4.1/P4.2/P4.3**: `AGENTS.md`/`GEMINI.md` فيهما fallback صريح لغياب `graft`؛ قيود أمان مضمَّنة بوكلاء Claude.

### المرحلة ٥ — صقل النشر
- **P5.1 تنظيف التبعيات**: تدقيق كامل بـ`docs/DEPENDENCY-AUDIT.md` — 7 تبعيات بلا استخدام موثَّقة بالدليل.
- **P5.2 فصل التوثيق**: ملفا الأمان + `docs/architecture.md` (تحقَّق من روابطه + تصحيح تفصيل عالق).
- **P5.3 README.md**: كامل.
- **P5.5 CONTRIBUTING/SECURITY/قوالب**: الأربعة مكتوبة.
- **P5.6 ملفات متروكة**: 4 ملفات منقولة فعلياً لـ`docs/archive/`، والبقية مصنَّفة بـ`docs/FILE-CLASSIFICATION.md`.

---

## الجزء ٢ — المهام المتبقية (11 من 34) وطريقة عملها

### 🔴 قرارات تخصّك وحدك — لا يمكن لأي AI اتخاذها نيابة عنك

**P1.3 — اختيار الترخيص**
→ افتح `docs/LICENSE-DECISION.md`، اختر ترخيصاً (MIT غالباً الأبسط)، أنشئ ملف
`LICENSE` بنصه الكامل، أضف `"license"` بكلا `package.json`.

**P5.4 — سياسة خصوصية Cloudinary / حذف الوسائط**
→ قرر: أي حساب Cloudinary يُستخدم فعلياً بالإنتاج، وسياسة الاحتفاظ/حذف الوسائط
عند حذف منشور/حساب. وثّق قرارك بـ`docs/security-and-data.md`.

### 🔴 يحتاج وصولك المباشر (Git/GitHub الحقيقي)

**P1.1 — فحص تاريخ Git لأسرار مسرَّبة**
→ على جهازك: `gitleaks detect --source . -v` (ثبّت الأداة أولاً:
`brew install gitleaks` أو من <https://github.com/gitleaks/gitleaks>). إن ظهر
أي سر حقيقي بتاريخ commits، لازم rewrite history (`git filter-repo` أو BFG) قبل
النشر، لا مجرد حذفه بـcommit جديد.

**P6.1 — إعداد مستودع GitHub فعلي**
→ أنشئ المستودع، ادفع الكود، فعّل Branch Protection على `main` (يتطلب نجاح CI
قبل الدمج)، فعّل GitHub Security Advisories (لـ`SECURITY.md` ليعمل كما وُصف).

**P6.2 — فحص clone نظيف من الصفر**
→ على جهاز/CI نظيف: `git clone` ثم اتبع `README.md` حرفياً من الصفر
(`npm ci`، `npm --prefix backend ci`، إعداد `.env`، migrations، تشغيل). أي خطوة
تفشل أو غير موثَّقة = ثغرة بـ`README.md` يجب إصلاحها.

**P6.3 — الإصدار العام**
→ لا يُعلن قبل إغلاق كل ما سبق، وتحديداً P1.1 وP1.3.

### 🟡 يحتاج شبكة/Postgres حي للتحقق (الكود جاهز، غير مُشغَّل بعد)

**P3.1 — تشغيل CI فعلياً**
→ `.github/workflows/ci.yml` مكتوب كاملاً. بعد P6.1، ادفع أي commit وراقب تبويب
Actions — أول تشغيل قد يحتاج تعديلات طفيفة (مثل التأكد من صحة إصدار `wait-on`).

**P2.3 — أتمتة إنشاء/تفريغ قاعدة اختبار**
→ الحارس الكودي جاهز بـ`server.ts` (يرفض الإقلاع بقاعدة خاطئة)، لكن لا
أتمتة لإنشاء/تفريغ `amino_test` بين التشغيلات. أضف سكربت
`scripts/reset-test-db.mjs` يشغّل `DROP SCHEMA public CASCADE; CREATE SCHEMA
public;` ثم `db:migrate`، واستدعِه قبل كل `test:api`/`test:ui` بـCI.

**P2.9 — مصفوفة اختبار صلاحيات تنفيذية (كود، لا جدول فقط)**
→ حوّل جدول `docs/security-spec.md` لاختبارات API فعلية: لكل صف VERIFIED، اختبار
يحاول الفعل الممنوع (مثال: مستخدم B يحاول حذف منشور مستخدم A) ويتأكد من 403/404.

### 🔴 يحتاج جلسة قادرة على تشغيل الاختبارات فعلياً (مخاطرة عالية بلا تحقق)

**P2.5 — تقسيم ملف الاختبار الضخم (1303 سطر)**
→ قسّم `tests/api-smoke.mjs` حسب الوحدة (auth.test.mjs، chat.test.mjs، إلخ)،
كل ملف يستورد helpers مشتركة من `tests/helpers.mjs` جديد. **شغّل كل قسم فور
فصله** للتأكد من عدم فقد تغطية — لا تقسّم الكل ثم تتحقق بالنهاية.

**P2.6 — فصل اختبارات تحتاج Cloudinary/Mailpit عن الحتمية**
→ بعد P2.5، ضع اختبارات رفع الوسائط/إرسال البريد بملفات منفصلة
(`*.external.test.mjs`) يمكن تخطيها بـCI لو الخدمة الخارجية غير متاحة
(`SMTP_HOST`/`CLOUDINARY_CLOUD_NAME` غير معرَّفين ⇒ `test.skip`).

---

## سؤال تصميم واحد يحتاج إجابتك (ليس حظراً، لكن يستحق قراراً)

هل يجب أن يتحقق `createPrivateChat` (`backend/src/modules/chat/privateChat.ts`)
أن **الهدف** (`targetId`) أيضاً عضو بنفس المنتدى، لا الطالب فقط؟ التفصيل الكامل
بـ`docs/security-spec.md`.
