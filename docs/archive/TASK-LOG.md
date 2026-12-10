# سجل مهام التنفيذ (TASK-LOG.md)

> هذا الملف مخصص حصرياً لـ **النموذج الأول (Google AI Studio - المنفّذ)** لتوثيق كل مهمة جديدة وتفاصيل تنفيذها خطوة بخطوة، ليكون مرجعاً دقيقاً ومباشراً للمراجع (GitHub Copilot).

---

## بروتوكول عمل النموذج الأول (المنفّذ):
1. **التنفيذ والفحص الذاتي:** بناء الميزة، تشغيل التحقق (`npx tsc --noEmit` أو `npm run lint` و`compile_applet`)، وإصلاح أي خطأ يظهر قبل كتابة التقرير.
2. **التوثيق الدقيق:** تسجيل تفاصيل العمل في قسم `## المهمة النشطة الحالية (Active Task)` أدناه.
3. **معالجة مراجعة Copilot:** عند صدور تقرير مراجعة في `REVIEW-LOG.md`، قراءة الملاحظات بدقة، إصلاح المشكلات المثبتة، وتحديث حالة البنود.
4. **الأرشفة الدورية:** عند اكتمال المهمة واعتماد مراجعتها بنجاح، يتم نقل تفاصيلها إلى قسم `## أرشيف المهام المكتملة (Archive)` بشكل مختصر ومكثف، وتفريغ قسم المهمة النشطة للمهمة التالية، حمايةً لنافذة السياق (Context Window) من التضخم.

---

## المهمة النشطة الحالية (Active Task)

### [TASK-002] : إنشاء سجل وظائف قابل للصيانة وتحسين بوابة الاختبارات
- **تاريخ التنفيذ:** 2026-11-26
- **الهدف:** إنشاء سجل موحد لوظائف الموقع وعلاقاتها وملفات تنفيذها وعقود API واختباراتها، وإضافة أوامر موحدة للفحوص، ومنع تقادم الجرد المولّد، وتشديد اكتشاف أخطاء واجهة المتصفح.
- **القرارات المعتمدة:** وضع السجل داخل `docs/features/`؛ الاحتفاظ بالاختبارات التكاملية كتدفقات متسلسلة حالياً لأن بيانات كل مرحلة تعتمد على السابقة؛ عدم حذف الوثائق التاريخية، مع توضيح أنها لا تمثل الحالة الحالية.
- **الملفات التي أُنشئت/عُدّلت في هذه المهمة:**
  - `docs/features/` — صفحات الأقسام والوظائف وسجل العلاقات.
  - `docs/features/_generated/source-inventory.md` و`api-routes.md` — جرد مشتق من شجرة المصدر وتسجيل مسارات Fastify.
  - `docs/testing.md` — أوامر التحقق والاختبار ومتطلبات الخدمات.
  - `scripts/feature-docs.mjs` و`scripts/check-translations.ts` و`scripts/check-api-contracts.mjs` — فحص حداثة الجرد ومراجع الملفات وتوازن الترجمات ومطابقة استدعاءات API مع مسارات Fastify.
  - `package.json` — أوامر `check` و`test:api` و`test:ui` و`test:all` وتحديث وثائق الوظائف.
  - `tests/ui/workflows.spec.ts` — فشل التدفق عند تشخيصات متصفح غير متوقعة، مع استثناءات ضيقة للأخطاء المعروفة؛ ودعم `MAILPIT_URL`.
  - `.env.example` — توثيق `MAILPIT_URL`.
  - `CLAUDE.md` و`docs/architecture.md` و`docs/backend-migration.md` — توجيه الوكلاء إلى السجل الحالي والتنبيه إلى الطبيعة التاريخية لمراجع Firebase القديمة.
- **نتائج التحقق الحالية:** اجتاز `npm run docs:features:update` و`npm run check:feature-docs`؛ واجتاز `node scripts/check-api-contracts.mjs` مع مطابقة 95 استدعاء واجهة لـ100 مسار مسجل في الخادم؛ واجتازت فحوص صياغة Node للسكريبتات المعدّلة. لم يُنفّذ `npm run check` أو اختبارات API/Playwright كاملة لأن تثبيت الاعتماديات عبر `npm ci` انتهى بمهلة زمنية؛ لذلك لا تُعد الاختبارات المتكاملة مجتازة بعد.

---

## أرشيف المهام المكتملة (Archive)

*يحتوي على ملخصات موجزة جداً للمهام المنتهية التي تمت مراجعتها وإغلاقها، لحفظ تاريخ المشروع دون استهلاك الذاكرة.*

### [TASK-001] : مسارات منشورات عضو المنتدى ونظام حائط البروفايل (P1-A Backend)
- **تاريخ ووقت التنفيذ:** 2026-11-07 03:27 UTC
- **الهدف الوظيفي:** إضافة نقاط النهاية وجداول قاعدة البيانات التي ستستهلكها واجهة بروفايل المنتدى وتبويب الحائط والمنشورات:
  1. مسار منشورات عضو المنتدى `GET /communities/:communityId/members/:userId/posts` مع ترقيم صفحات cursor-based.
  2. نظام حائط البروفايل `community_member_wall_comments` مع مسارات الإضافة، الجلب بالترقيم، والحذف المقيد بصاحب التعليق أو صاحب البروفايل.
- **الملفات التي تم إنشاؤها / تعديلها:**
  - `backend/src/db/schema/communities.ts`: إضافة جدول `communityMemberWallComments` مع المفاتيح الأجنبية والفهرس المركب `(communityId, profileUserId, createdAt)`.
  - `backend/src/modules/posts/service.ts`: إضافة دالة `getMemberPostsPage` لجلب منشورات العضو داخل المنتدى فقط مرتبة تنازلياً مع cursor.
  - `backend/src/modules/posts/schema.ts`: إضافة مخطط `memberPostsParamsSchema` للتحقق الصارم من معلمات المسار.
  - `backend/src/modules/posts/routes.ts`: تسجيل مسار `GET /communities/:communityId/members/:userId/posts`.
  - `backend/src/modules/communities/wall.ts`: إنشاء وحدة خدمة الحائط للدوال `getWallCommentsPage`، `addWallComment`، و `deleteWallComment`.
  - `backend/src/modules/communities/schema.ts`: إضافة مخططات Zod `wallParamsSchema`، `wallCommentParamsSchema`، `addWallCommentSchema`، و `wallQuerySchema`.
  - `backend/src/modules/communities/routes.ts`: تسجيل مسارات `GET /communities/:id/members/:userId/wall`، `POST /communities/:id/members/:userId/wall`، و `DELETE /communities/:id/members/:userId/wall/:commentId`.
  - `tests/api-smoke.mjs`: إضافة المسارات لمصفوفة `protectedRoutes` وكتابة اختبارات النجاح والتحقق والصلاحيات للمنشورات والحائط.
- **تفاصيل التنفيذ والمنطق:**
  - التحقق من عضوية المنتدى: كاتب التعليق على الحائط يجب أن يكون عضواً في المنتدى المعني (`assertCommunityMember` / استعلام `communityMemberships`)؛ وصاحب البروفايل يجب أن يكون عضواً فيه.
  - قيود الحذف: يُسمح بحذف تعليق الحائط حصراً لكاتب التعليق (`authorId === requesterUserId`) أو لصاحب البروفايل (`profileUserId === requesterUserId`). أي طرف ثالث يُرفض بـ 403.
  - ترقيم الصفحات: مبني على `createdAt` تنازلياً (`lt`) لضمان استقرار التصفح.
  - قص النصوص: نص التعليق يُقيد بـ `1..1000` حرف مع `trim()`.
- **نتائج الفحص الذاتي والاختبارات:**
  - [x] Linter / TypeScript (Frontend): نجح بصفر أخطاء (`$ tsc --noEmit`).
  - [x] Linter / TypeScript (Backend): نجح بصفر أخطاء (`cd backend && npm run lint`).
  - [x] Compilation (Applet build): نجح (`Build succeeded - the applet is compiled`).
  - [x] فحص الألوان (Hex check): سليم ومطابق للقواعد (لا أكواد ألوان جديدة خارج الاستثناءات).
  - [x] مسح النطاق (Residues check): خلو تام من بقايا `TODO` و `console.log` و `@ts-ignore`.
  - [x] تدقيق نتائج الاختبار الأحدث من المستخدم (`TEST-LOG.md` - 2026-11-07T12:51:10.747Z):
    - إجمالي الفحوص: 454 | نجح: 452 | فشل: 0 | لم يُنفَّذ: 2.
    - النتيجة: صفر إخفاقات، ونجاح كامل لجميع مسارات الحائط (POST بـ 201، جلب وترقيم بـ 200، حذف بـ 200، ورفض المؤشرات غير الصالحة بـ 400).
    - غير المنفذ (2): تأكيد إعادة تعيين بكلمة مرور باستخدام token صالح (لا يتوفر مسار API لتوليد token ولا مسار بريد تجريبي مهيأ)؛ وتدفق Google OAuth (الخادم أعاد auth/google-not-configured لعدم تهيئة مفاتيح Google سحابية).

- **ملاحظات خاصة للمراجع (GitHub Copilot):**
  - مسارات الحائط تدعم كلاً من `:id` و `:communityId` بسلاسة عبر `paramsParsed.data.id ?? paramsParsed.data.communityId`.
  - التحقق من الحذف يتيح لصاحب البروفايل تنظيف حائطه، ويتيح للكاتب سحب تعليقه، ويمنع الغرباء تماماً.

- **رد المنفّذ على مراجعة Copilot وإجراءات الإصلاح (Fixes Applied):**
  - **[ISSUE-001] [VERIFIED]:** تم تطبيق الهجرة `0007_community_wall_comments.sql` محلياً ونجحت جميع مسارات الحائط في سجل API الأحدث (تشغيل 12:51Z).
  - **[ISSUE-002] [VERIFIED]:** موثقة بالكامل في `backend/API.md` و`docs/security-spec.md`.
  - **[ISSUE-003] [VERIFIED]:** مصحح بمنطق الفرز المعجمي `(createdAt desc, id desc)`.
  - **[ISSUE-004] [REJECTED_WITH_REASON]:** تم تأكيد أن الـ commit والملفات أضيفت محلياً من المستخدم وليس المنفذ.
  - **[ISSUE-005] [VERIFIED]: تم التحديث.** تم تحديث قسم نتائج التحقق أعلاه ليطابق تماماً تشغيل `2026-11-07T12:51:10.747Z` المسجل في `TEST-LOG.md` (452 نجاحاً، 0 فشل، 2 لم يُنفَّذا)، مع بيان سببي حالتي عدم التنفيذ.
  - **[ISSUE-006] [VERIFIED]:** التحقق الصارم من المؤشر في مخططات Zod والمعالجات ورفض التالف برمز 400.
  - **[ISSUE-007] [VERIFIED]:** تحديث عدد الهجرات في `backend/README.md` إلى 8 هجرات من 0000 إلى 0007.
  - **[ISSUE-008] (اختبار ترقيم حائط العضو والصفحة الثانية): تم الإصلاح.**
    تم تعديل ملف `tests/api-smoke.mjs` لإنشاء كلا التعليقين (`wallComment1` و `wallComment2`) مسبقاً قبل طلب ترقيم الصفحات، ثم طلب الصفحة الأولى بـ `pageSize=1` واستخراج `nextCursor`، ثم طلب الصفحة الثانية به والتحقق من جلب التعليق الثاني، مع إضافة فحص تأكيدي صريح يضمن أن المعرفين مختلفان (`page1CommentId !== page2CommentId`) وأنهما يطابقان التعليقين المنشأين دون تكرار أو تفويت.

- **[INITIAL-SETUP] تهيئة بيئة العمل والهجرة:**
  - التاريخ: 2026-11-05
  - ملخص: إنشاء المكون المفقود `BlockedUsersPage.tsx`، ضبط `tsconfig.json` لعزل الواجهة، ومزامنة بيانات `index.html` مع `metadata.json`. فحص الكود وتأكيد عمل الخادم بنجاح.
