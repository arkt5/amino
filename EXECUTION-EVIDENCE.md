# سجل أدلة التنفيذ

> يفصل هذا السجل بوضوح بين **CODE REVIEWED** (قُرئ الكود وحُلِّل منطقياً، بلا
> تشغيل حي) و**TESTED** (أمر فعلي شُغِّل وأعطى نتيجة قابلة لإعادة الإنتاج).
> لا تخلط الاثنين. كل أمر أدناه حقيقي، نُفِّذ بالفعل بهذه الجلسات — لا نتائج
> مُلفَّقة ولا نسخ أرقام من سجل سابق.

## بيئة التنفيذ (ثابتة عبر كل الجلسات)

- Node: `v22.23.5` (مطابق لـ`.nvmrc`: `22`)
- npm: `10.9.9`
- نظام: حاوية Linux (Ubuntu 24)، **بلا اتصال إنترنت** (network disabled)،
  **بلا PostgreSQL حي**، **بلا وصول GitHub**. هذه القيود الثلاثة ثابتة عبر كل
  الجلسات ولم تتغيّر — هي السبب الوحيد لكل بند BLOCKED بهذا المستند، لا قرار
  تجاهل.
- `git status`: غير متاح — الأرشيف zip بلا مجلد `.git`. لا يمكن تأكيد حالة
  tracking من ZIP (كما طلب التكليف صراحة) — هذا قيد مُصرَّح به، لا استنتاج.

## TESTED فعلياً (أوامر حقيقية، exit codes ونتائج حقيقية)

```
$ npm run test:unit
# tests 25
# pass 25
# fail 0
# cancelled 0
```
يشمل: `ids.test.mjs` (3)، `xpLevel.test.mjs` (7)، `detectTextLocale.test.mjs`
(5)، `testDatabaseGuard.test.mjs` (6 — جديد، regression لثغرة DATABASE_URL
المُصلَحة)، `mediaService.test.mjs` (5 — جديد، regression لثغرة Cloudinary
fallback المُصلَحة). **ملاحظة قيد حقيقي**: شُغِّل عبر `node --test
tests/unit/*.test.mjs` مباشرة من البيئة المتاحة، بإصدار Node المطابق لـ.nvmrc
فعلاً (22) — لكن **لم يُشغَّل من clone نظيف بعد `npm ci`** (غير ممكن بلا
شبكة)، فلا إثبات بعد أن الأمر `npm run test:unit` يعمل بذاته من بيئة مستخدم
جديدة لم تُثبَّت فيها التبعيات مسبقاً بطريقة أخرى.

```
$ node scripts/health-check.mjs ; echo $?
✅ Node v22.23.5 يطابق .nvmrc (22+)
❌ backend/.env موجود
ℹ️  .env بالجذر (الواجهة) — غير موجود — مقبول بالتطوير المحلي...
❌ node_modules بالجذر مثبَّتة (npm ci)
❌ backend/node_modules مثبَّتة (npm --prefix backend ci)
exit: 1
```
شُغِّل أيضاً بمسار إيجابي (إنشاء `backend/.env` مؤقت بـ`DATABASE_URL` صالح)
للتأكد أن الفحص الإيجابي يعمل: ظهر `✅ DATABASE_URL مضبوط فعلياً` كما متوقَّع،
ثم حُذف الملف المؤقت فوراً.

```
$ node scripts/write-run-summary.mjs test:unit pass "..."
$ cat test-results/run-log.jsonl   # سطر JSON صالح واحد لكل استدعاء
```

```
$ node --check scripts/check-api-contracts.mjs   # exit 0، صياغة سليمة فقط
$ node --experimental-strip-types -e "import('./backend/src/server.ts')..."
# ERR_MODULE_NOT_FOUND فقط (متوقَّع، لا تبعيات مثبَّتة) — لا خطأ صياغة
```
نفس الفحص (استيراد بـtype-stripping، لا تثبيت تبعيات) طُبِّق على: `db/client.ts`،
`lib/mailer.ts`، `lib/env.ts`، `modules/profile/service.ts`،
`modules/chat/ownership.ts` — **CODE REVIEWED + صياغة مُتحقَّقة، ليس TESTED
وظيفياً** (يحتاج تشغيلاً حياً بتبعيات مثبَّتة).

## CODE REVIEWED فقط (قراءة وتحليل منطقي، بلا تشغيل حي) — ثغرتان حقيقيتان أُصلحتا

1. **`backend/src/server.ts` — حارس `NODE_ENV=test`**: كان يفحص *كامل*
   `DATABASE_URL` بـ`/test/i`، فيقبل خطأً رابطاً إنتاجياً فيه "test" بالمستخدم/
   كلمة المرور فقط. أُصلح باستخراج اسم القاعدة فقط عبر `URL` (lib جديدة
   `testDatabaseGuard.ts`) — **مُختبر فعلياً بـ6 حالات وحدة (أعلاه)**، لكن لم
   يُختبر كجزء من إقلاع `server.ts` الفعلي ضد Postgres حي.
2. **`backend/src/modules/chat/ownership.ts` — `banMember`**: SELECT-ثم-DELETE
   منفصلان كانا يسمحان نظرياً بإنقاص `membersCount` مرتين لعضوية واحدة عند
   حظرين متزامنين لنفس الهدف. أُصلح باستخدام `DELETE ... RETURNING` كمصدر
   الحقيقة الوحيد للقرار. **CODE REVIEWED فقط — لم يُختبر بطلبين متزامنين
   فعليين ضد Postgres حي** (يحتاج harness تزامن حقيقي، BLOCKED هنا).
3. **`src/core/services/mediaService.ts` — Cloudinary**: كان يرجع لحساب/preset
   مشترك سابق بصمت عند غياب متغيرات البيئة. استُبدل بخطأ `CloudinaryNotConfiguredError`
   صريح وقت الاستدعاء (لا وقت تحميل الوحدة). **مُختبر فعلياً بـ5 حالات وحدة
   (أعلاه)** لمنطق القرار نفسه (دالة نقية `resolveCloudinaryConfig`)، لم يُختبر
   الطلب الشبكي الفعلي لـCloudinary (لا شبكة هنا).
4. **`backend/src/modules/profile/service.ts` — `claimDailyLoginXp`** (من
   الجولة السابقة): قراءة-ثم-كتابة بلا شرط حماية، أُصلحت بـCAS
   (`WHERE lastDailyXpDate != today`). **CODE REVIEWED فقط**، لم تُختبر
   بتزامن فعلي.

## نتائج أولية من التكليف — أُعيد التحقق منها فعلياً (لا اعتماد أعمى)

| # الملاحظة | التحقق الفعلي | النتيجة |
|---|---|---|
| 1 wait-on غائب عن lockfile | `grep wait-on package-lock.json` | **صحيح** — غائب فعلاً. BLOCKED (يحتاج `npm install`) |
| 2 اسم `react-example` بالـlockfile | `python3 -c "json.load(...)['packages']['']['name']"` | **صحيح** — `react-example` لا يزال بالـlockfile رغم تسمية `package.json` الجديدة. BLOCKED |
| 3 `vite` deps/devDeps متضارب مع lockfile | فحص مباشر | **صحيح** — نُقل `vite` الآن بالكامل لـ`devDependencies` بـ`package.json` (لا تكرار)؛ **lockfile لا يزال يحتاج `npm install` ليُزامَن** |
| 5 حارس DB يفحص الرابط كاملاً | قراءة الكود مباشرة | **صحيح** — **أُصلح** (أعلاه)، ومُختبر بـ6 حالات |
| 6 `banMember` إنقاص مزدوج محتمل | قراءة الكود مباشرة | **صحيح** — **أُصلح** (أعلاه)، CODE REVIEWED فقط |
| 7 Cloudinary fallback مشترك صامت | قراءة الكود مباشرة | **صحيح** — **أُصلح** (أعلاه)، مُختبر بـ5 حالات |
| 8 `health-check.mjs` تحقق دائماً الصحة (`\|\| true`) | قراءة الكود مباشرة | **صحيح** — **أُصلح**، مُختبر بمسارين (سلبي/إيجابي) |
| 9 تناقض 23/جزئي بين التقريرين | مراجعة الملفين | **صحيح** — يُحل بتحديث `TASKS-REPORT.md`/`STATUS.md` المرفقين بهذه الجولة (حالة لكل بند: VERIFIED/PARTIAL/BLOCKED) |
| 10 فرز 429 لكل الإخفاقات بلا تمييز | إعادة قراءة `TEST-LOG.md`/`UI-TEST-LOG.md` سطراً بسطر | **صحيح** — فُرز كل حالة فردياً بـ`docs/testing.md` (4 أساسي/429 + 1 تابع/401 بالـAPI؛ تمييز مماثل بالـUI) |
| 11 ادعاء "8 schema.ts" غير مُتحقَّق | `find backend/src/modules -name schema.ts \| wc -l` | **صحيح — خطأ عدّ فعلي**: **7** ملفات، لا 8 (`presence` بلا `schema.ts`). صُحِّح بالتوثيق |
| 4 اختبار الوحدة عبر flag يدوي لا عبر npm script موثق | فحص `package.json`/`tests/unit/*.mjs` | **جزئي** — الأمر `npm run test:unit` موجود ويعمل فعلياً هنا (مُختبر أعلاه)، **لكن** لم يُختبر من clone نظيف بعد `npm ci` (BLOCKED بلا شبكة)، فلا إثبات أنه يعمل من بيئة لم تُعِد هذه الجلسة إعدادها يدوياً مسبقاً |

## BLOCKED هيكلياً — لا يمكن تجاوزها بهذه البيئة مهما حاولت

- أي `npm ci`/`npm install` (الجذر أو backend) — **لا اتصال شبكة إطلاقاً**.
  هذا يمنع: تزامن lockfiles فعلياً، تثبيت `typescript` لتشغيل
  `check-api-contracts.mjs`/`tsc` حياً، تثبيت متصفحات Playwright، تثبيت
  `wait-on` فعلياً.
- أي اتصال PostgreSQL حي — يمنع: `npm run test:api`، `npm run test:ui`،
  `npm --prefix backend run db:migrate`، اختبار `/health` الحقيقي بقاعدة
  متصلة/منقطعة، اختبار الإغلاق التدريجي الفعلي، اختبار تزامن `banMember`/
  `claimDailyLoginXp` الحقيقي، تطبيق حارس `NODE_ENV=test` الجديد ضد قاعدة
  فعلية.
- أي وصول GitHub — يمنع: تشغيل `.github/workflows/ci.yml` فعلياً، تفعيل
  Dependabot والتحقق من أول PR، تفعيل Security Advisories، اختبار Branch
  Protection.
- SMTP/Cloudinary حقيقيين — يمنع اختبار إرسال بريد فعلي أو رفع وسائط فعلي
  (المنطق النقي لقرار الإعداد نفسه مُختبر، لا الطلب الشبكي).

## ملفات مُعدَّلة بهذه الجولة (موجزة — القائمة الكاملة بـ`TASKS-REPORT.md`)

`backend/src/server.ts`، `backend/src/lib/testDatabaseGuard.ts` (جديد)،
`backend/src/modules/chat/ownership.ts`، `src/core/services/mediaService.ts`،
`scripts/health-check.mjs`، `package.json` (تصنيف `vite`)،
`tests/unit/testDatabaseGuard.test.mjs` (جديد)، `tests/unit/mediaService.test.mjs`
(جديد)، `docs/testing.md`، `docs/security-spec.md`، `docs/security-and-data.md`.

لم يُعدَّل: `package-lock.json` (يحتاج `npm install` حقيقياً، لا تحرير يدوي —
تحرير يدوي لملف قفل بلا تشغيل الأداة نفسها قد يُنتج integrity hashes خاطئة،
وهذا أخطر من ترك التناقض موثَّقاً بوضوح).

---

## جولة ٢٠٢٦-١٢-١٠ — بيئة مختلفة كلياً: شبكة + PostgreSQL حي متاحان

القيود البنيوية أعلاه **انتهت لهذه الجولة**: npm registry وGitHub releases
وصلا فعلياً، وقاعدة PostgreSQL محلية مؤقتة (عنقود بـ`/tmp/opencode` على
المنفذ 5433، بيانات وهمية فقط) أُنشئت للاختبار — Docker Hub بقي غير متاح
(TLS handshake timeout متكرر)، فاستُعيض عنه بعنقود محلي وبغاطس بريد محلي.
Node ‏`v22.23.2`، مستودع git حقيقي بـcommit واحد (`ab7d8fc`).

### TESTED فعلياً بهذه الجولة (أوامر حقيقية)

- `npm ci` نظيف بعد حذف `node_modules` — **فشل أولاً** كاشفاً lockfile غير
  متزامن (انظر `docs/DEPENDENCY-AUDIT.md`)، ثم نجح للجذر (135 حزمة) والباكند
  (89 حزمة) بعد إصلاح التزامن وحذف 7 تبعيات.
- `npm run check:fast` — ناجح (`test:unit` ‏25/25) بعد إصلاح فاحص الترجمات
  (`scripts/check-translations.ts`: كائنات متداخلة + مفاتيح بادئة فارغة
  مقصودة بتصميم ترتيب الكلمات) — كان يفشل بـ8 أخطاء كاذبة.
- `npm run check` + `npm run build` + `npm --prefix backend run build` — ناجحة:
  عقود API ‏95 استدعاء واجهة ↔ 100 تسجيل باكند (9 بلا مستدعٍ، إعلامي).
- `db:migrate` على قاعدة فارغة جديدة + `test:api` — **453 ناجحة، 0 فاشلة،
  2 لم تُنفَّذ** (Google بلا اعتماد؛ reset-confirm عبر API وحده).
- `test:ui` — **10/10 تدفقات ناجحة منفَّذة** (8ب بإعادة تعيين حقيقية عبر بريد
  ملتقط: `scripts/mailpit-stub.mjs`) بعد إصلاحات بوابة تشخيص الاختبار
  وتجاوز Cloudinary باعتراض الشبكة — لا تغيير بسلوك التطبيق.
- حارس قاعدة الاختبار سلبياً: إقلاع بـ`NODE_ENV=test` وقاعدة بلا `test` بالاسم
  **رُفض فعلياً** برسالة الحارس.
- `/health` بقاعدة حية ‏`{ok:true,db:"up"}`، وبعد إيقاف PostgreSQL ‏`503
  {ok:false,db:"down"}`، وتعافٍ فوري عند عودتها.
- إغلاق تدريجي: `SIGTERM` للخادم (بثلاثة builds مختلفة) — خروج خلال ثوانٍ
  برسالة `Shutting down gracefully` بالسجل وإغلاق المنفذ.
- `db:reset-test` — فرّغ 19 جدولاً، رفض قاعدة باسم إنتاجي، وأعاد نجاح
  `test:api` ‏453 من الصفر.
- فحص أسرار `gitleaks 8.30.1`: **no leaks found** — شجرة العمل (10.48MB) وتاريخ
  git (commit واحد، 3.18MB)؛ لم يُمسَّ فرع/تاريخ GitHub القديم التزاماً بالتعليمات.
- `npm audit`: واجهة **0 ثغرات**؛ باكند **0 عالية** بعد ترقيات موثّقة
  (`drizzle-orm/zod/nodemailer/drizzle-kit`)، متبقٍّ 4 متوسطة بسلسلة تطوير
  `esbuild` عبر `drizzle-kit` (غير مُطلقة بالإنتاج).
- `license-checker`: لا GPL/AGPL بأي شجرة (التفاصيل بـ`docs/LICENSE-DECISION.md`).
- إصلاح كود حقيقي ثالث: بناء الباكند كان **لا يعمل إطلاقاً** (`node
  dist/server.js` → `ERR_MODULE_NOT_FOUND`) لاستيرادات نسبية بلا امتداد `.js`
  تحت ESM — أُصلح 214 استيراداً بـ46 ملفاً، وبُني وشُغّل حياً. وعلّة سباق رابعة
  بـ`auth/google.ts` (فرع تعارض البريد بلا فحص مزوّد) أُصلحت.

### ما زال BLOCKED (بأسباب حقيقية لا بيئية عامة)

- تشغيل CI على GitHub وتفعيل Dependabot فعلياً: يحتاج دفعاً/صلاحيات مالك
  (ممنوعتان بهذه المهمة) — ملف CI جاهز ومُتحقق محلياً بمكافئات أوامره.
- قرار الترخيص (P1.3) وسياسة Cloudinary (P5.4) وسؤال عضوية هدف
  `createPrivateChat`: قرارات مالك صريحة، موثّقة كأسئلة لا كافتراضات.
- فحص clone نظيف كامل من GitHub (P6.2): تحقّق مكافئه محلياً (تثبيت نظيف +
  بناء + اختبارات حية)؛ النسخة الشبكية النهائية تبقى خطوة مالك عند النشر.
- Docker Hub غير متاح من هذه البيئة (TLS timeout) — لم يؤثر: PG محلي +
  غاطس بريد محلي غطّيا نفس المسارات.

---

## جولة إنهاء الجزئيات (٢٠٢٦-١٢-١٠ لاحقاً) — TESTED

بتفويض مالك صريح للاختيارات: الترخيص **MIT** (أُنشئ `LICENSE` وحُدّث
`package.json`×2 وقُفلاهما، وتحقق `npm ci --dry-run`)؛ شرط عضوية هدف الدردشة
الخاصة نُفّذ (`chat/target-not-a-community-member`)؛ تقسيم P2.5:
`workflows.spec.ts` ← `describe` بـ10 اختبارات + `tests/ui/helpers.ts`،
و`api-smoke.mjs` ← أدوات بـ`tests/api/harness.mjs` (تحقق: `playwright --list`
10 اختبارات ثم تشغيل كامل). مصفوفة P2.9 الجديدة `tests/permissions-matrix.mjs`
وجدت وأصلحت تجاوز فحص عضوية بجسم فارغ بـ`PATCH .../profile`
(`communities/profile.ts`) — النتيجة النهائية: permissions ‏28/28،
api ‏453/0، ui ‏10/10 (54s). محاكاة clone نظيف: شجرة بلا `node_modules` بـ
`/tmp/opencode/amino-clone` — `npm ci`×2 + `check:fast` ‏25/25 + بناء الطرفين
ناجحة. CI: أُضيفت وظيفة gitleaks وخطوة permissions (YAML سليم البنية) —
الأخضر الفعلي على GitHub ما زال أول push للمالك. P5.6 نُفّذت الأرشفة كاملة
بلا حذف (فحص روابط لاحق: 77 ملفاً، 0 مكسور).

---

## المراجعة النهائية قبل إعادة كتابة README (٢٠٢٦-١٢-١٠) — TESTED

أُعيد تشغيل البطارية كاملة من الصفر على الشجرة الحالية (بعد كل إصلاحات
الجولات): `check:fast` ناجح (وحدة 25/25، ترجمات 574 مفتاحاً، عقود 95↔100)،
بناء واجهة+باكند ناجحان، `test:api` ‏453/0، `test:permissions` ‏28/28،
`test:ui` ‏10/10 (34s)، `npm audit`: واجهة 0 وباكند 4 متوسطة بسلسلة تطوير
`esbuild` عبر `drizzle-kit` فقط، `gitleaks`: لا تسريبات (شجرة 10.6MB +
commit واحد). مسار تطوير المساهم (`tsx watch` بمنفذ 8090) تحقق حياً.
محاكاة clone نظيف ثانية (شجرة بلا قوالب `.env` المحلية): `npm ci`×2 +
`check:fast` + بناء الطرفين ناجحة. فحص ثغرات يدوي موجّه: لا `sql.unsafe`
بكود التطبيق، لا `dangerouslySetInnerHTML` مستخدم، الرموز SHA-256 مجزأة
والتخزين argon2id، واكتُشف نقص صغير أُصلح: `NODE_ENV` غائب عن
`backend/.env.example` (أُضيف، وأصبحت كل مفاتيح مخطط env مغطاة بالمثالين).
لا TODO/FIXME بكود التطبيق، ولا أدوات lint/format منفصلة (الفحص الحالي
`tsc` صارم وحده) ولا مرصد أخطاء خارجي (تسجيل Fastify/pino + معالج أخطاء
موحّد). لم تظهر مشكلات جديدة من الإصلاحات: كل الحزم بعد كل دفعة خضراء.
