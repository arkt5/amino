# حزمة البرومتات المتبقية — بالترتيب

*17 أكتوبر 2026 — 14 برومتاً أساسياً + 2 اختياريان + خطوات يدوية. برومت واحد في كل مرة. مصدر الأولويات: «تقرير الفحص الشامل لمشروع Amino» (رموز H وM وL فيه).*

## 1. كيف تستعملها

- أرسل برومتاً واحداً فقط في كل مرة، واقرأ تقريره كاملاً قبل أن تثبّت وتنتقل إلى التالي.
- بعد كل برومت: `npx tsc --noEmit` من الجذر (للواجهة) و`npm run lint` داخل `backend`، ثم `node tests/api-smoke.mjs` على خادم بـ`RATE_LIMIT_DISABLED=true`. فإن مرّت كلها فثبّت بتثبيت (commit) مستقل.
- كل برومت ينتهي بالسطر `[ألصق كتلة القواعد هنا]`: استبدله بكتلة القواعد التالية (تُلصق في آخر كل برومت).
- المسارات في البرومتات نسبةً إلى جذر المشروع.

**كتلة القواعد:**

```
قواعد إلزامية: نفّذ المطلوب وحده، ولا تحسّن ولا تعِد هيكلة ولا تضف ما لم يُطلب. لا تلمس ملفاً خارج المسموح. ما تلاحظه خارج النطاق اذكره ولا تصلحه. إن تعارض الطلب مع الواقع أو غمض فتوقف واسأل ولا تخمّن. لا تكتب في الشيفرة أو التوثيق أي ادعاء لم تتحقق منه. ممنوع git add وgit commit وgit push وnpm install. لا تدّعِ نجاحاً بلا ناتج أمر ملصوق حرفياً، وما لم تنفّذه اكتب «لم يُنفَّذ» مع السبب. لا تطبع backend/.env. أنهِ بتقرير: الملفات المعدَّلة، الأوامر ونتائجها، ما لم يُنفَّذ، الملاحظات خارج النطاق.
```

## 2. الترتيب والعدد

| # | البرومت | الجهة | يعالج |
| --- | --- | --- | --- |
| A1 | الجلسة والتجديد وإعادة اتصال البث | واجهة | H-01، M-03 |
| A2 | تجديد الجلسة ذرّياً | باكند | M-04 |
| A3 | الزر المتداخل في صف العضو | واجهة | تحذير React |
| A4 | عضوية التفاعل وحماية الاستطلاع | باكند | M-09، M-10 |
| A5 | نزاهة الدردشة | باكند | M-05، M-06، M-07 |
| A6 | تحديث CLAUDE.md (مرحلتان) | توثيق | المرجع الحاكم للوكلاء |
| B1 | تقوية البث الحي | باكند | M-01، M-02 |
| B2 | إعادة التعيين والبريد | باكند | M-12، L-03 |
| B3 | تحقق روابط الوسائط | باكند | M-13 |
| B4 | تزامن العدّادات | باكند | L-07 وL-09 وL-10 وL-11 |
| B5 | حزم غير مستعملة | واجهة | I-02 |
| C1 | تحديث API.md وREADME بعد الإصلاحات | توثيق | — |
| C2 | ملفات docs/ | توثيق | — |
| C3 | تحديث الوكلاء (مرحلتان) | توثيق | — |
| D1 | تنظيف دوري (اختياري) | باكند | L-13 |
| D2 | تقوية متفرقة للمصادقة (اختياري) | باكند | L-04، L-06 |

**البوابات**

- **قبل بدء بناء الميزات الجديدة:** المجموعة أ كلها (A1 إلى A6).
- **قبل أول مستخدمين حقيقيين:** المجموعة ب كلها.
- **ختامي:** المجموعة ج، ثم `graft build` وتثبيت.

## 3. الخطوات اليدوية (بيدك)

1. **قبل A1:** `npm install -D @playwright/test` ثم ثبّت `package.json` و`package-lock.json`.
2. **بالتوازي مع B3:** قيّد الـpreset في لوحة Cloudinary: الصيغ المسموحة والحجم الأقصى ومجلد ثابت وتعطيل الكتابة فوق الملفات، وفعّل الإشراف إن توفر.
3. **بعد B5:** `npm audit` في الجذر وفي `backend`، وأرسل لي الناتج إن ظهرت ثغرات عالية.
4. **بعد B2 وعند النشر:** اضبط SMTP حقيقياً (`SMTP_HOST` و`SMTP_PORT` و`SMTP_USER` و`SMTP_PASS` و`SMTP_SECURE`).
5. **بعد المجموعتين أ وب:** شغّل اختبار API كاملاً واختبار الواجهة كاملاً (`npx playwright test`) وراجع اللوقين.
6. **دخول Google الحي:** ضع `GOOGLE_CLIENT_ID` و`GOOGLE_CLIENT_SECRET` و`GOOGLE_REDIRECT_URI` وجرّبه من الواجهة.
7. **بعد المجموعة ج:** `graft build` ثم ثبّت.
8. إن لم تفعل بعد: قيّد مفتاح Firebase القديم (`AIzaSy...`) أو احذفه من Google Cloud Console.

## 4. المجموعة أ — ضرورية قبل البناء

### A1 — الجلسة والتجديد وإعادة اتصال البث (واجهة)

**يعالج:** H-01 وM-03.

```
الدور: مهندس فرونتند محترف يصلح عطلاً منطقياً محدداً في إدارة الجلسة بأقل تعديل ممكن.
السياق: مشروع React + Vite (الجذر) وباكند Fastify على http://localhost:8080. الباكند يضبط كوكي الوصول بـexpires (backend/src/modules/auth/routes.ts:44) فيحذفه المتصفح بعد انتهاء الصلاحية (60 دقيقة افتراضياً)، فيرد الباكند على الطلب التالي بـ401 وبرمز auth/missing-access-token (backend/src/modules/auth/middleware.ts:24). لكن src/core/config/api.ts:72 يجدّد الجلسة فقط عند auth/invalid-access-token، وsrc/core/services/authService.ts:27 يعدّ missing-access-token جلسة منتهية، فلا يُستعمل رمز التجديد (30 يوماً) في المسار العادي ويُخرَج كل مستخدم بعد ساعة. وبالمثل src/core/config/sse.ts:30-32 يمرّر onerror فقط ولا يعيد الاتصال بعد 401 (EventSource يتوقف نهائياً حينها).
المطلوب:
1) api.ts: اجعل التجديد يعمل عند الرمزين auth/invalid-access-token وauth/missing-access-token معاً، بالآلية الحالية نفسها (single-flight ثم إعادة الطلب مرة واحدة). وصدّر دالة refreshSession(): Promise<boolean> تستعمل tryRefresh نفسها.
2) authService.ts: تحقق أن الفحص الأولي لحالة الدخول (/auth/me) يمر عبر apiFetch بلا skipRefresh ليجرّب التجديد قبل الحكم بأن المستخدم غير مسجَّل، وعدّل فقط ما يلزم لذلك. لا تغيّر سلوك login وregister وlogout.
3) sse.ts: عند onerror وكانت source.readyState === EventSource.CLOSED استدعِ refreshSession()؛ فإن نجح فأعد إنشاء EventSource وأعد ربط المستمعين نفسها بتأخير متصاعد (1 ثم 2 ثم 4 ثم 8 ثم 16 ثانية، بحد أقصى 5 محاولات متتالية فاشلة)، وإن فشل التجديد أو استُنفدت المحاولات فاستدعِ onError مرة واحدة وتوقف. وعند readyState === CONNECTING اترك المتصفح يعيد الاتصال ولا تتدخل. حافظ على توقيع subscribeSSE(path, events, onEvent, onError) ودالة الإلغاء، وتأكد أن دالة الإلغاء تلغي المؤقتات وتغلق الاتصال الحالي ولا تترك محاولة إعادة اتصال معلّقة.
الملفات المسموحة: src/core/config/api.ts وsrc/core/config/sse.ts وsrc/core/services/authService.ts فقط. ممنوع تعديل المكوّنات والـhooks وأي ملف في backend/.
التحقق (ألصق الناتج): (1) npx tsc --noEmit بصفر أخطاء. (2) npm run build ينجح. (3) git diff. (4) اكتب في تقريرك خطوات التحقق اليدوي التالية ولا تنفّذها إن لم تتوفر بيئة تشغيل: باكند بـSESSION_ACCESS_TTL_MINUTES=1 وRATE_LIMIT_DISABLED=true؛ سجّل الدخول وانتظر 70 ثانية ثم نفّذ أي إجراء: يجب أن تبقى الجلسة ويظهر POST /auth/refresh بحالة 200 في تبويب الشبكة، وأن تستمر رسائل الدردشة الحية بعد الانتظار نفسه.
[ألصق كتلة القواعد هنا]
```

### A2 — تجديد الجلسة ذرّياً (باكند)

**يعالج:** M-04.

```
الدور: مهندس باكند محترف يصلح سباقاً محدداً في تجديد الجلسات بأقل تعديل ممكن.
السياق: backend/ (Fastify 5 + Drizzle + PostgreSQL). في backend/src/modules/auth/service.ts الدالة refreshSession (من السطر 161) تقرأ صف الجلسة ثم تحدّثه ثم تنشئ جلسة جديدة بخطوات منفصلة، وإن وجدت الرمز مُلغى سابقاً ألغت كل جلسات المستخدم (السطور 174-177، رمز auth/session-reuse-detected). فطلبا تجديد متزامنان بالرمز نفسه (تبويبان ينتهي وصولهما معاً، وسيصير هذا أرجح بعد إصلاح الواجهة في A1) قد يخرجان المستخدم من كل أجهزته.
المطلوب:
1) اجعل تدوير الرمز ذرّياً داخل معاملة: UPDATE على جدول الجلسات يضع revoked_at = الآن حيث refresh_token_hash يطابق ورمز الإلغاء فارغ والتجديد لم ينتهِ، مع RETURNING (بأسماء الأعمدة الفعلية في backend/src/db/schema)، ثم أنشئ الجلسة الفرعية (بالحقل الذي يربطها بأصلها إن وُجد، وإلا استنتج الربط الموجود في المخطط).
2) إن لم يُعدَّل أي صف: اجلب الصف. إن لم يوجد أو انتهى فأعد الخطأ الحالي. وإن كان مُلغى بسبب تدوير سابق (يوجد صف فرعي مربوط به) وكان الإلغاء قبل أقل من REFRESH_REUSE_GRACE_SECONDS (متغير env جديد، افتراضي 10، من 0 إلى 60) فأصدر جلسة فرعية جديدة أخرى لنفس المستخدم دون إلغاء أي جلسة. وفيما عدا ذلك (إلغاء بتسجيل الخروج أو تغيير كلمة المرور، أو بعد انتهاء المهلة) أبقِ السلوك الحالي: إلغاء كل جلسات المستخدم برمز auth/session-reuse-detected.
3) أضف المتغير إلى backend/src/lib/env.ts وbackend/.env.example.
4) أضف إلى tests/api-smoke.mjs حالات: (أ) 5 طلبات POST /auth/refresh متزامنة بالرمز نفسه (Promise.all): كلها 200، وبعدها GET /auth/me بالكوكيز الجديدة 200. (ب) على خادم اختبار مؤقت بـREFRESH_REUSE_GRACE_SECONDS=1: إعادة استعمال رمز مُدوَّر بعد انقضاء المهلة تعطي 401 برمز auth/session-reuse-detected وتُلغي كل الجلسات. (ج) رمز مُلغى بتسجيل الخروج لا يستفيد من المهلة.
الملفات المسموحة: backend/src/modules/auth/service.ts وbackend/src/lib/env.ts وbackend/.env.example وtests/api-smoke.mjs وTEST-LOG.md فقط. ممنوع تعديل الواجهة.
التحقق (ألصق الناتج): npm run lint داخل backend؛ خادم اختبار مؤقت على 8085 بـRATE_LIMIT_DISABLED=true وREFRESH_REUSE_GRACE_SECONDS=1 دون إيقاف خادمي على 8080؛ node tests/api-smoke.mjs عليه بلا إخفاقات؛ git diff --stat.
[ألصق كتلة القواعد هنا]
```

### A3 — الزر المتداخل في صف العضو (واجهة)

**يعالج:** تحذير React في شاشتي أعضاء المنتدى وبدء الدردشة الخاصة.

```
الدور: مهندس فرونتند محترف يصلح عطلاً محدداً في الترميز بأقل تعديل ممكن.
السياق: مشروع React + Vite (الجذر). اختبار الواجهة الآلي سجّل تحذير React «<button> cannot be a descendant of <button>» في شاشتي أعضاء المنتدى وبدء الدردشة الخاصة. السبب: src/features/communities/components/CommunityMemberRow.tsx يلفّ الصف كله بعنصر <button> يستدعي navigate(ROUTES.COMMUNITY_MEMBER(communityId, member.uid))، وفي داخله المكوّن MemberFollowButton (src/features/communities/components/MemberFollowButton.tsx) وهو <button> أيضاً (ويستعمل e.stopPropagation()). المكوّن مستعمل في CommunityMembersPage.tsx وOnlineActivitySheet.tsx.
المطلوب (ملف واحد فقط: CommunityMemberRow.tsx):
1) استبدل العنصر الخارجي <button> بـ<div> يحمل أصناف الصف الشكلية: w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors.
2) ضع الصورة الرمزية وكتلة الاسم والمستوى داخل <button type=button> واحد مستقل يحمل onClick الخاص بالتنقل نفسه وأصنافاً تحافظ على المظهر: flex flex-1 min-w-0 items-center gap-3 cursor-pointer text-start.
3) أبقِ <MemberFollowButton ... /> أخاً (sibling) لهذا الزر داخل الـ<div> بالشرط نفسه !isCurrentUser دون تغيير خصائصه.
4) لا تغيّر أي شيء آخر في الملف: لا الأصناف الداخلية للصورة والنصوص، ولا الواجهة العامة (props)، ولا التسميات.
الملفات المسموحة: src/features/communities/components/CommunityMemberRow.tsx فقط. ممنوع تعديل MemberFollowButton.tsx أو الصفحتين المستعمِلتين أو أي ملف آخر.
تحقق وأبلغ دون تعديل: ابحث بـgrep في src عن مواضع أخرى يوضع فيها <button> داخل <button> أو داخل عنصر بدور button، وأبلغني بها (ملف وسطر) ولا تصلحها.
التحقق (ألصق الناتج حرفياً): (1) npx tsc --noEmit بلا أخطاء. (2) npm run build ينجح. (3) git diff للملف.
[ألصق كتلة القواعد هنا]
```

بعده افتح شاشة الأعضاء بنفسك: الصف يبدو كما كان، والنقر على الاسم يفتح الملف، وعلى «متابعة» يتابع فقط.

### A4 — عضوية التفاعل وحماية الاستطلاع (باكند)

**يعالج:** M-09 وM-10.

```
الدور: مهندس باكند محترف يصلح تعارضين محددين بأقل تعديل ممكن.
السياق: backend/ (Fastify 5 + zod + Drizzle). (1) في backend/src/modules/posts/interactions.ts: likePost (السطر 16) وsavePost (58) وvotePoll (114) لا تشترط عضوية المنتدى، بينما المواصفة docs/security-spec.md (السطران 404 و406) تشترطها للإعجاب والتصويت، وcreatePost وaddComment يفحصانها. (2) votePoll يتحقق من الخيار بـ(optionId in post.optionVotes) (السطر 129)، والعامل in يطابق خصائص سلسلة النموذج الأولي (constructor وtoString و__proto__) فيُحفظ عدّاد تالف نصي ويتضخم votesTotal. ومعرّفات خيارات الاستطلاع تأتي من العميل بلا فحص فرادة في backend/src/modules/posts/schema.ts.
المطلوب:
1) أعد استعمال فحص العضوية الموجود (assertCommunityMember أو ما يقابله في posts/service.ts، وصدّره فقط إن لزم) واستدعِه في likePost وsavePost وvotePoll بعد جلب المنشور (communityId من صف المنشور)، بالخطأ نفسه الذي يرميه createPost لغير الأعضاء. unlikePost وunsavePost لا يحتاجان الفحص.
2) في votePoll: استبدل فحص الخيار بـObject.hasOwn(post.optionVotes, optionId) مع التحقق أيضاً أن المعرّف موجود في مصفوفة post.options، وإلا أعد الخطأ الحالي للخيار غير الصالح.
3) في مخطط إنشاء الاستطلاع: ارفض معرّفات الخيارات المكرَّرة، وارفض الأسماء المحجوزة (__proto__ وconstructor وprototype) برسالة واضحة.
4) اذكر في تقريرك مواضع الواجهة التي تنادي مسارات like وsave وvote (grep) دون تعديلها، لأن غير الأعضاء سيتلقون الآن رفضاً.
5) أضف إلى tests/api-smoke.mjs: غير عضو: like وsave وvote تُرفض؛ عضو: تعمل كما قبل؛ vote بـoptionId=constructor تُرفض بـ400 ولا يتغير votesTotal؛ استطلاع بمعرّفي خيار متطابقين يُرفض بـ400.
الملفات المسموحة: backend/src/modules/posts/interactions.ts وbackend/src/modules/posts/schema.ts وbackend/src/modules/posts/service.ts (لتصدير فحص العضوية فقط إن لزم) وtests/api-smoke.mjs وTEST-LOG.md. ممنوع تعديل الواجهة.
التحقق (ألصق الناتج): npm run lint داخل backend؛ خادم اختبار مؤقت على 8085 بـRATE_LIMIT_DISABLED=true دون إيقاف خادمي على 8080؛ node tests/api-smoke.mjs عليه بلا إخفاقات؛ git diff --stat.
[ألصق كتلة القواعد هنا]
```

### A5 — نزاهة الدردشة (باكند)

**يعالج:** M-05 وM-06 وM-07 (وبند الحالة 401 بدل 403).

```
الدور: مهندس باكند محترف يغلق ثغرات نزاهة محددة في الدردشة بأقل تعديل ممكن.
السياق: backend/ (Fastify 5 + Drizzle). في وحدة backend/src/modules/chat أربع مشاكل مؤكدة: (1) POST /chats/:chatId/leave-with-notice (routes.ts:193-199) يستدعي leavePrivateChatWithNotice (privateChat.ts:161) التي ترسل نص النظام الحر القادم من العميل عبر sendSystemMessage دون فحص نوع الدردشة، فيستطيع أي عضو في دردشة عامة بث رسالة بتنسيق «نظام» لكل الأعضاء. (2) replyTo.senderName وreplyTo.text تُخزَّن كما يرسلها العميل (messages.ts:131 و170) دون التحقق من أن replyTo.id رسالة موجودة في الدردشة نفسها. (3) في createPrivateChat يُضاف الهدف عضواً فور الإنشاء بحالة pending (privateChat.ts:116-123) فيرسل الطالب رسائل بلا حد قبل القبول لأن sendMessage يفحص العضوية فقط؛ ولا يُتحقق أن الهدف عضو في المنتدى (يُفحص الطالب وحده)؛ وفرع «الدردشة موجودة» (privateChat.ts:71-74) لا يعيد فحص chatRequestPolicy. (4) acceptChatRequest يرجع unauthorized (401) لغير الطرف بدل forbidden (403).
المطلوب:
1) leave-with-notice: ارفض بـ400 وبرمز chat/not-private إن كانت الدردشة ليست خاصة، قبل إرسال أي شيء. أبقِ نص systemText كما يرسله العميل (تقييده بقالب ثابت يتطلب تغييراً في الواجهة وهو خارج النطاق).
2) replyTo: في كل دالة إرسال تقبل replyTo (النص والصورة والصوت) اجلب الرسالة المرجعية بمعرّفها داخل الدردشة نفسها؛ إن لم توجد فأعد 400 برمز chat/reply-target-not-found؛ واشتق senderName (من username المرسل الأصلي، أو سلسلة فارغة إن لم يتوفر) وtext (أول 200 حرف من نصها، أو العلامة نفسها التي تستعملها الواجهة لرسائل الصورة والصوت إن وُجدت في الشيفرة) من القاعدة، وتجاهل القيمتين المرسلتين. لا تغيّر شكل الاستجابة.
3) createPrivateChat: (أ) تحقق أن الهدف عضو في المنتدى نفسه وإلا أعد 403 برمز chat/target-not-in-community. (ب) في فرع «موجودة»: إن كانت الحالة pending فأعد فحص isChatRequestAllowed للطالب غير القائد قبل إرسال أي رسالة.
4) sendMessage في الدردشات الخاصة: ما دامت الحالة pending يُسمح لمُنشئ الطلب (createdBy) برسالة واحدة على الأكثر (تُحسب الرسالة الأولى المرسلة عند الإنشاء)، والزائد يُرفض بـ403 وبرمز chat/request-pending. بعد accepted لا قيد، والطرف الآخر غير مقيَّد.
5) acceptChatRequest: استعمل forbidden بدل unauthorized لغير الطرف.
6) اختبارات في tests/api-smoke.mjs لكل بند (بالحسابات والبيانات التي ينشئها الملف نفسه).
الملفات المسموحة: backend/src/modules/chat/*.ts وtests/api-smoke.mjs وTEST-LOG.md فقط. ممنوع تعديل الواجهة؛ واذكر في تقريرك أي موضع فيها يعتمد على السلوك القديم (grep عن replyTo وleave-with-notice وrequest-pending).
التحقق (ألصق الناتج): npm run lint داخل backend؛ خادم اختبار مؤقت على 8085 بـRATE_LIMIT_DISABLED=true؛ node tests/api-smoke.mjs عليه بلا إخفاقات؛ git diff --stat.
[ألصق كتلة القواعد هنا]
```

### A6 — تحديث CLAUDE.md (مرحلتان)

أرسل لي تقرير المرحلة أ لأراجعه قبل أن تكتب «نفّذ». بعد هذا البرومت تصير الأرضية سليمة لبدء البناء، لأن الوكلاء يقرؤون هذا الملف قبل أي عمل.

```
الدور: مهندس برمجيات محترف يحدّث التوثيق الحاكم للمشروع بدقة، دون المساس بما هو صحيح.
السياق: ملف CLAUDE.md مرجع يقرؤه كل وكيل قبل أي عمل، وهو الآن مضلِّل لأنه كُتب حين كانت البيانات على Firebase: يقول إن التقنيات Firebase (Auth + Firestore) وإن الشات والمنشورات «لم تُبنَ بعد»، ويذكر مشروع Firebase وقاعدة Firestore في «البيئة»، ويحوي قسم «قرار استراتيجي حاكم: الباكند مؤقت» بثماني قواعد عن عزل Firebase (onSnapshot وserverTimestamp وfirestore.rules وrunTransaction وdocs/backend-migration.md)، والقاعدة ٤ في القسم ١ تذكر firebase.ts وfirestore.rules، وبند «٣. الوثائق» في القسم ٨ يشترط توثيق قواعد firestore.rules وأنماط Firestore، وفيه إشارة إلى core/i18n/translations.ts بينما الترجمات صارت في core/i18n/translations/*.ts. الواقع الآن: تحوّلت كل الخدمات إلى باكند خاص في backend/ (Fastify 5 وPostgreSQL وDrizzle وzod) عبر apiFetch وsubscribeSSE من src/core/config، وأُزيلت بقايا Firebase من الواجهة، والمصادقة بكوكيات httpOnly، والزمن الحقيقي بـSSE، والوسائط على Cloudinary (unsigned) عبر mediaService، ويوجد اختبار API (tests/api-smoke.mjs ولوقه TEST-LOG.md) واختبار واجهة بـPlaywright (tests/ui ولوقه UI-TEST-LOG.md)، وتوثيقان: backend/README.md وbackend/API.md.
المرحلة أ (قراءة فقط، لا تعدّل أي ملف):
1) اقرأ CLAUDE.md كاملاً وتحقق من كل ادعاء في الأقسام التالية مقابل الشيفرة الفعلية: نظرة عامة والتقنيات والبيئة، قرار «الباكند مؤقت» وقواعده الثمان، القسم ١ (القاعدة ٤ تحديداً)، القسم ٢، القسم ٨ (بند «٣. الوثائق» ومحفّزاته)، وخريطة الملفات.
2) اعرض جدولاً: الموضع (القسم والسطر) | النص الحالي (اقتباس حرفي قصير) | الحالة (صحيح / مضلِّل / قديم) | ما يصح الآن مع مرجعه (ملف:سطر في الشيفرة) | النص المقترح كاملاً. يحفظ المقترح ترقيم الأقسام وعناوينها كما هي. ويعيد صياغة «قرار الباكند المؤقت» إلى قواعد تعكس الواقع، وأقترح أن تشمل: (أ) الاتصال بالباكند عبر الخدمات وapiFetch وsubscribeSSE حصراً. (ب) الزمن رقم epoch. (ج) أقل عدد ممكن من اتصالات SSE. (د) كل مسار جديد أو تغيير عقد يتطلب مخطط zod وحالة في tests/api-smoke.mjs وبنداً في backend/API.md. (هـ) كل تغيير في القاعدة بهجرة Drizzle جديدة لا بتعديل هجرة قديمة. (و) قاعدة «عقد الطلب»: أي حمولة ترسلها الواجهة تُقارَن بمخطط zod لنقطتها (الحدود الدنيا والعليا وenum والحقول الاختيارية) وتُغطّى بحالة في اختبار API بالحمولة الفعلية التي ترسلها الواجهة، لأن عطلين سابقين (وصف فارغ للمنتدى، وكلمة مرور 6 مقابل 8) مرّا دون اكتشاف لهذا السبب. (ز) كل مسار تفاعل (إعجاب أو حفظ أو تصويت أو تعليق أو رسالة) يفحص العضوية حسب docs/security-spec.md، ولا يُخزَّن نص حر من العميل بتنسيق «نظام»، ولا يُقبل من العميل ما يمكن اشتقاقه من القاعدة (مثل اسم المرسل في الاقتباس). ويحدّث محفّزات القسم ٨ بما يقابل الباكند: مسار جديد ← backend/API.md وحالة اختبار؛ قاعدة صلاحيات جديدة ← docs/security-spec.md؛ هجرة ← backend/README.md إن لزم.
3) اذكر الأقسام التي ستبقى حرفياً بلا أي تغيير بعد تحققك أنها صحيحة، ولا تقترح تغيير قواعد اللون أو الواجهة أو أسلوب العمل أو فحص الألوان.
ثم توقف وانتظر كلمة «نفّذ»، ولا تعدّل شيئاً قبلها.
المرحلة ب (بعد «نفّذ» فقط): طبّق المتفق عليه حرفياً في CLAUDE.md وحده، ولا تضف ما لم يُتفَق عليه.
التحقق (ألصق الناتج): grep -nEi 'firebase|firestore|onSnapshot|serverTimestamp' CLAUDE.md (لا يبقى إلا ما هو تاريخي ومقصود، واذكره)، وأن عناوين الأقسام وترقيمها لم تتغير، وgit diff --stat.
الملفات المسموحة: CLAUDE.md فقط.
[ألصق كتلة القواعد هنا]
```

## 5. المجموعة ب — قبل أول مستخدمين حقيقيين

### B1 — تقوية البث الحي (باكند)

**يعالج:** M-01 وM-02.

```
الدور: مهندس باكند محترف يقوّي بثّ SSE بأقل تعديل ممكن.
السياق: backend/ (Fastify 5). ملف backend/src/realtime/stream.ts يفتح بثّ SSE (نبض دوري ومعالج close)، ومساره في backend/src/modules/chat/routes.ts:162-174 (بث الرسائل) وbackend/src/modules/communities/routes.ts:177-183 (بث منتدياتي). المشاكل: (1) تسجيل معالج close والاشتراك في القناة يحدثان بعد await (جلب الحالة الابتدائية)، فإن أُغلق الاتصال أثناء الانتظار بقي المستمع في القناة بلا إزالة، وتضيع الرسائل المنشورة بين جلب الحالة والاشتراك. (2) لا سقف لاتصالات البث لكل مستخدم، ومسارات /stream مستثناة من حدّ المعدل (backend/src/server.ts:33). (3) الفحص (assertCanReadMessages وعضوية الدردشة) يتم مرة واحدة عند الاتصال، فالمُسجَّل خروجه أو المطرود أو المحظور يستمر بتلقي الأحداث.
المطلوب:
1) في المسارين: سجّل معالج close قبل أي await، واشترك في القناة أولاً مع تخزين مؤقت للأحداث الواردة، ثم اجلب الحالة الابتدائية وأرسلها، ثم أفرغ المخزَّن مع إسقاط الرسائل المكررة بمعرّفها (للدردشة)، ثم أرسل الأحداث مباشرة. اجعل ذلك في دالة مساعدة مشتركة داخل stream.ts بدل التكرار.
2) سقف اتصالات متزامنة لكل مستخدم (SSE_MAX_STREAMS_PER_USER، افتراضي 20) يُفحص قبل hijack برمز 429 وsse/too-many-streams، وينقص العدّاد عند الإغلاق دائماً (حتى عند الخطأ).
3) إعادة فحص دورية كل SSE_REVALIDATE_SECONDS (افتراضي 60، أدنى 1) تتحقق أن الجلسة صالحة (لم تُلغَ ولم تنتهِ) وأن المستخدم ما زال يملك الصلاحية نفسها (للدردشة: assertCanReadMessages؛ لبث المنتديات: وجود المستخدم)، وعند الفشل أرسل حدثاً باسم revoked ثم أنهِ الاتصال وأزل المستمع والمؤقتات.
4) أضف المتغيرين إلى env.ts وbackend/.env.example.
5) اختبارات في tests/api-smoke.mjs على خادم مؤقت بـSSE_MAX_STREAMS_PER_USER=3 وSSE_REVALIDATE_SECONDS=2: الاتصال الرابع يعطي 429؛ بعد تسجيل خروج المستخدم (أو طرده من المنتدى) ينتهي بثّه خلال 5 ثوانٍ ويصله حدث revoked؛ ورسالة تُنشر أثناء جلب الحالة الابتدائية لا تضيع (إن أمكن اختبارها بتأخير مصطنع في الاختبار، وإلا اكتب لم يُنفَّذ مع السبب).
الملفات المسموحة: backend/src/realtime/stream.ts وbackend/src/modules/chat/routes.ts وbackend/src/modules/communities/routes.ts وbackend/src/lib/env.ts وbackend/.env.example وtests/api-smoke.mjs وTEST-LOG.md. ممنوع تعديل الواجهة. حافظ على أسماء الأحداث وشكل بياناتها وتوقيع openSseStream إن أمكن، واذكر أي تغيير فيه.
التحقق (ألصق الناتج): npm run lint داخل backend؛ خادم اختبار مؤقت على 8085 بالمتغيرين المذكورين؛ node tests/api-smoke.mjs عليه بلا إخفاقات؛ git diff --stat.
[ألصق كتلة القواعد هنا]
```

### B2 — إعادة التعيين والبريد (باكند)

**يعالج:** M-12 وL-03.

```
الدور: مهندس باكند محترف يقوّي تدفق إعادة تعيين كلمة المرور بأقل تعديل ممكن.
السياق: backend/ (Fastify 5 + Drizzle + nodemailer). المشاكل المؤكدة: (1) backend/src/modules/auth/passwordReset.ts:40 ينتظر sendMail داخل فرع «الحساب موجود» دون try/catch، والتأخير الأدنى MIN_RESPONSE_MS=300 (السطر 14) لا يحجب فارق زمن بريد أطول، فإخفاق أو بطء SMTP يجعل الحسابات الموجودة وحدها ترجع 500 أو تتأخر (تعداد حسابات) ويُعطّل الطلب. (2) confirmPasswordReset يقرأ الرمز ثم يحدّث كلمة المرور ثم يعلّم الرمز مستعملاً بثلاث خطوات منفصلة (السطور 53-61) دون معاملة ولا شرط ذرّي، فطلبان متزامنان بالرمز نفسه ينجحان معاً؛ والرموز الأخرى غير المستعملة للمستخدم تبقى صالحة بعد النجاح وبعد تغيير كلمة المرور. (3) backend/src/lib/mailer.ts:4-8 ينشئ النقل بلا مصادقة ولا خيارات TLS ولا متغيرات SMTP_USER وSMTP_PASS في env.ts، فلا يعمل مع مزود بريد حقيقي.
المطلوب:
1) requestPasswordReset: لا تنتظر الإرسال؛ نفّذه بلا await مع .catch يسجّل الخطأ (رمزه ورسالته فقط، دون رمز إعادة التعيين ولا نص البريد) ويُبقي الاستجابة والزمن واحدين في الحالتين. أبقِ الحد الأدنى للزمن أو احذفه إن لم يعد لازماً وبيّن قرارك.
2) confirmPasswordReset: نفّذه كله داخل db.transaction: UPDATE على جدول رموز إعادة التعيين يضع used_at = الآن حيث token_hash يطابق وused_at فارغ والصلاحية لم تنتهِ، مع RETURNING لمعرّف المستخدم (بأسماء الأعمدة الفعلية في db/schema)؛ إن لم يُرجع صفاً فأعد الخطأ الحالي auth/invalid-reset-token؛ ثم حدّث كلمة المرور وألغِ كل جلسات المستخدم وعلّم رموز إعادة التعيين الأخرى غير المستعملة للمستخدم نفسه مستعملة.
3) changePassword في backend/src/modules/auth/service.ts: علّم كل رموز إعادة التعيين غير المستعملة للمستخدم مستعملة داخل المعاملة نفسها، ولا تغيّر غير ذلك.
4) mailer.ts وenv.ts وbackend/.env.example: أضف SMTP_USER وSMTP_PASS (اختياريين؛ تُفعَّل المصادقة فقط إن وُجدا معاً) وSMTP_SECURE (true أو false، افتراضي false) وSMTP_REQUIRE_TLS (افتراضي false)، واستعملها في createTransport. القيم الافتراضية تُبقي سلوك التطوير مع Mailpit كما هو.
5) اختبارات في tests/api-smoke.mjs: (أ) 5 طلبات confirm متزامنة بالرمز نفسه: نجاح واحد بالضبط والباقي 401 برمز auth/invalid-reset-token (احصل على الرمز من Mailpit API على http://localhost:8025 إن كان متاحاً، وإلا فاكتب لم يُنفَّذ مع السبب). (ب) على خادم مؤقت بـSMTP_PORT=1: طلب إعادة تعيين لبريد موجود وآخر غير موجود يعطيان 200 وجسماً متطابقاً وبفارق زمني صغير. (ج) بعد تغيير كلمة المرور يصبح رمز إعادة تعيين سابق غير صالح.
الملفات المسموحة: backend/src/modules/auth/passwordReset.ts وbackend/src/modules/auth/service.ts (دالة changePassword فقط) وbackend/src/lib/mailer.ts وbackend/src/lib/env.ts وbackend/.env.example وtests/api-smoke.mjs وTEST-LOG.md فقط. ممنوع تعديل الواجهة.
التحقق (ألصق الناتج): npm run lint داخل backend؛ خادم اختبار على 8085 (وخادم آخر بـSMTP_PORT=1 للبند ب)؛ node tests/api-smoke.mjs بلا إخفاقات؛ git diff --stat.
[ألصق كتلة القواعد هنا]
```

### B3 — تحقق روابط الوسائط (باكند)

**يعالج:** M-13. وبالتوازي قيّد الـpreset في Cloudinary (الخطوة اليدوية 2) لمعالجة M-11.

```
الدور: مهندس باكند محترف يضيف تحقق مضيف موحّداً لروابط الوسائط بأقل تعديل ممكن.
السياق: backend/ (Fastify 5 + zod). كل حقول روابط الوسائط في المخططات تقبل أي سلسلة حتى 2000 حرف بلا فحص بروتوكول أو مضيف: profile/schema.ts (avatarUrl وbannerUrl)، communities/schema.ts (iconUrl وcoverUrl وصور ملف العضو)، posts/schema.ts (imageUrls وcoverUrl وروابط كتل المدونة وصور خيارات الاستطلاع)، chat/schema.ts (رابط رسائل الصورة والصوت وcoverUrl وiconUrl وbackgroundUrl). والواجهة ترفع الوسائط فقط إلى Cloudinary (src/core/services/mediaService.ts، السحابة ysde6y4z). الأثر: رابط خارجي يكشف IP المشاهدين للمهاجم (بكسل تتبع) وتُخزَّن نصوص مثل javascript: وdata:.
المطلوب:
1) أنشئ backend/src/lib/mediaUrl.ts يصدّر مخطط zod مشتركاً mediaUrlSchema: سلسلة بـtrim، تُحلَّل بـnew URL، بروتوكولها https حصراً، ومضيفها ضمن MEDIA_ALLOWED_HOSTS (قائمة مفصولة بفواصل، افتراضي res.cloudinary.com)، ومسارها يبدأ بـ/ ثم CLOUDINARY_CLOUD_NAME ثم / (متغير env افتراضي ysde6y4z)، وبلا بيانات اعتماد في الرابط (user:pass@)، وطولها 2000 كحد أقصى. وأضف نسخة تقبل أيضاً السلسلة الفارغة للحقول التي تقبلها اليوم لمسح القيمة.
2) طبّقه على كل حقول روابط الوسائط المذكورة مع الحفاظ على اختيارية كل حقل وحدّه الأقصى وقيمه الافتراضية الحالية.
3) أضف المتغيرات إلى env.ts وbackend/.env.example.
4) حدّث tests/api-smoke.mjs: روابط الاختبار الحالية (مثل https://example.invalid/icon.png) تُستبدل برابط مسموح (مثل https://res.cloudinary.com/ysde6y4z/image/upload/smoke.png)؛ وأضف حالات: مضيف غير مسموح، وhttp بدل https، وjavascript:، وData URL، ورابط ببيانات اعتماد: كلها 400 على حقل واحد على الأقل من كل وحدة (profile وcommunities وposts وchat).
الملفات المسموحة: backend/src/lib/mediaUrl.ts (جديد) وbackend/src/modules/{profile,communities,posts,chat}/schema.ts وbackend/src/lib/env.ts وbackend/.env.example وtests/api-smoke.mjs وTEST-LOG.md. ممنوع تعديل الواجهة؛ تحقق من شكل secure_url الذي ترجعه Cloudinary في mediaService.ts واذكر أنه يطابق الشرط.
التحقق (ألصق الناتج): npm run lint داخل backend؛ خادم اختبار على 8085؛ node tests/api-smoke.mjs بلا إخفاقات؛ git diff --stat.
[ألصق كتلة القواعد هنا]
```

### B4 — تزامن العدّادات (باكند)

**يعالج:** L-07 وL-09 وL-10 وL-11.

```
الدور: مهندس باكند محترف يصلح سباقات تزامن محددة بأقل تعديل ممكن.
السياق: backend/ (Fastify 5 + Drizzle + PostgreSQL). عدة دوال تقرأ ثم تكتب بخطوات منفصلة فتفسد العدّادات أو تعيد 500 عند التزامن: (1) backend/src/modules/chat/ownership.ts:200 يكتب membersCount من قيمة chat.membersCount المقروءة قبل المعاملة بدل SQL ذرّي عند الحظر. (2) joinCommunity (communities/membership.ts) وjoinChat (chat/membership.ts) وfollowUser (profile/service.ts) وfollowCommunityMember (communities/follow.ts) وlikePost (posts/interactions.ts:16) تفحص الوجود ثم تُدرج، فيعيد النقر المزدوج أو الطلبان المتزامنان 500 بسبب انتهاك المفتاح الأساسي بدل السلوك المتساوي القوة. (3) claimDailyLoginXp (profile/service.ts) قراءة ثم كتابة مطلقة تضيع معها تحديثات XP الأخرى. (4) دوال قوائم المتابعين والمتابَعين في profile/service.ts تجلب 50 صفاً بلا ترتيب.
المطلوب:
1) الحظر: احذف صف العضوية بـRETURNING وأنقص members_count بـGREATEST(members_count - 1, 0) فقط إن حُذف صف فعلاً، داخل المعاملة نفسها.
2) الانضمام والمتابعة والإعجاب: استبدل الفحص ثم الإدراج بـINSERT ... ON CONFLICT DO NOTHING RETURNING، وزد العدّادات فقط إن أُدرج صف جديد داخل المعاملة، وأبقِ الرد الحالي في الحالتين.
3) claimDailyLoginXp: UPDATE شرطي ذرّي يزيد xp ويضع last_daily_xp_date حيث التاريخ المخزَّن يختلف عن تاريخ اليوم، مع RETURNING؛ ثم احسب المستوى من xp المُرجَع وحدّثه في المعاملة نفسها؛ وعدم إرجاع صف يعني أنه مُنح اليوم. حافظ على شكل الاستجابة الحالي.
4) القوائم: أضف ORDER BY بتاريخ المتابعة تنازلياً دون تغيير الحد أو شكل الاستجابة.
5) اختبارات في tests/api-smoke.mjs: (أ) 10 طلبات انضمام متزامنة لمنتدى بالمستخدم نفسه: كلها ناجحة، وعضوية واحدة، وmembersCount زاد 1 فقط. (ب) 10 متابعات متزامنة لمستخدم: كلها ناجحة وfollowersCount زاد 1. (ج) 10 مطالبات XP يومية متزامنة: منحة واحدة فقط. (د) 10 إعجابات متزامنة بالمستخدم نفسه: likesCount = 1.
الملفات المسموحة: الملفات المذكورة أعلاه داخل backend/src/modules/{chat,communities,profile,posts} وtests/api-smoke.mjs وTEST-LOG.md فقط. ممنوع تعديل الواجهة وأي سلوك آخر.
التحقق (ألصق الناتج): npm run lint داخل backend؛ خادم اختبار على 8085؛ node tests/api-smoke.mjs بلا إخفاقات؛ git diff --stat.
[ألصق كتلة القواعد هنا]
```

### B5 — حزم غير مستعملة (واجهة)

**يعالج:** I-02.

```
الدور: مهندس فرونتند محترف يزيل اعتماديات غير مستعملة بحذر.
السياق: package.json في الجذر (الواجهة) يحوي express وdotenv و@google/genai (وربما zod و@types/express) من قالب AI Studio، ولم أجد استيراداً لها في src أو vite.config.ts أو tests. و.env.example في الجذر يذكر GEMINI_API_KEY وAPP_URL. تقليل السطح مفيد لأن @google/genai وprotobufjs لهما سكربت تثبيت.
المطلوب:
1) لكل حزمة من express وdotenv و@google/genai وzod و@types/express وأي حزمة أخرى تظن أنها غير مستعملة في dependencies وdevDependencies: تحقق بـgrep على src وvite.config.ts وtests وplaywright.config.ts وindex.html، وألصق الناتج.
2) أزل من package.json فقط ما ثبت أنه غير مستعمل. لا تشغّل npm install ولا تعدّل package-lock.json؛ أنا أتولى ذلك.
3) في .env.example الجذر: أزل GEMINI_API_KEY إن لم يستعمله أي ملف، وأبقِ ما هو مستعمل (تحقق من APP_URL).
الملفات المسموحة: package.json و.env.example (الجذر) فقط.
التحقق (ألصق الناتج): npx tsc --noEmit وnpm run build، وgit diff. وأخبرني إن لزم تشغيل npm install قبلهما.
[ألصق كتلة القواعد هنا]
```

بعد B5: نفّذ `npm install` لتحديث `package-lock.json`، ثم `npm audit` في الجذر وفي `backend`.

## 6. المجموعة ج — ختامية (توثيق ووكلاء)

### C1 — تحديث API.md وREADME بعد الإصلاحات

```
الدور: مهندس باكند محترف يحدّث توثيقاً قائماً بدقة بعد تغييرات سلوك.
السياق: بعد سلسلة إصلاحات على الباكند تغيّر سلوك مسارات ورموز أخطاء في backend/API.md وbackend/README.md، وكلها تُتحقق من الشيفرة الحالية قبل الكتابة (وما لم يُنفَّذ منها بعد فلا يُوثَّق): تجديد الجلسة ذرّي مع مهلة سماح (REFRESH_REUSE_GRACE_SECONDS)؛ بثّ SSE بسقف اتصالات وإعادة فحص دورية (SSE_MAX_STREAMS_PER_USER وSSE_REVALIDATE_SECONDS، رمز 429 وsse/too-many-streams، حدث revoked)؛ عضوية المنتدى شرط للإعجاب والحفظ والتصويت؛ نزاهة الدردشة (chat/not-private وchat/reply-target-not-found وchat/target-not-in-community وchat/request-pending، وقصر leave-with-notice على الخاصة)؛ روابط الوسائط (MEDIA_ALLOWED_HOSTS وCLOUDINARY_CLOUD_NAME)؛ إعادة التعيين (SMTP_USER وSMTP_PASS وSMTP_SECURE وSMTP_REQUIRE_TLS)؛ وحدّ username حتى 50.
المطلوب: حدّث API.md (المسارات المتأثرة ورموز الأخطاء والأحداث) وREADME.md (متغيرات env الجديدة من .env.example، وقسم ملاحظات النشر: SMTP بمصادقة، وtrustProxy، وHTTPS، ونطاقات الكوكيز) بما في الشيفرة الحالية فقط. تحقق من كل ادعاء بقراءة الشيفرة. لا تغيّر ما هو صحيح.
الملفات المسموحة: backend/API.md وbackend/README.md فقط.
التحقق (ألصق الناتج): عدد المسارات في API.md يساوي عدد تسجيلات app.get/post/patch/put/delete في الشيفرة (مع الأمر)، وقائمة متغيرات .env.example مقابل README، وgit diff --stat.
[ألصق كتلة القواعد هنا]
```

### C2 — ملفات docs/ والملفان التاريخيان

```
الدور: مهندس برمجيات محترف يحدّث وثائق قائمة بدقة ودون إعادة كتابة الصحيح.
السياق: ملفات docs/ كُتبت حين كانت البيانات على Firebase، وتحوّل المشروع إلى باكند خاص (backend/: Fastify 5 وPostgreSQL وDrizzle وzod) تتصل به الواجهة عبر apiFetch وsubscribeSSE في src/core/config. أُزيلت بقايا Firebase من الشيفرة، وحُدِّث CLAUDE.md، ويوجد backend/README.md وbackend/API.md. الملفات المعنية: docs/architecture.md (شجرة البنية)، docs/decisions.md، docs/security-and-data.md، docs/agent-system.md، docs/backend-migration.md، docs/security-spec.md، docs/ui-rules.md، docs/deferred.md، وفي جذر المشروع الملفان التاريخيان agent-system-prompt-final.md وbackend-and-android-migration-prompt.md.
المطلوب:
1) لكل ملف في docs/ ابحث عن الأسطر التي تصف Firebase أو Firestore أو firestore.rules أو onSnapshot على أنه الواقع الحالي، وقارنها بالشيفرة.
2) docs/architecture.md: صحّح شجرة البنية والأوصاف لتطابق الشيفرة الحالية (احذف ما أُزيل مثل firebase.ts، وأضف الجديد مثل src/core/config/api.ts وsse.ts وtests/ui وplaywright.config.ts)، وأضف قسماً مختصراً لبنية backend/ (الوحدات في src/modules وlib وrealtime وdb) بعد التحقق من الشجرة الفعلية.
3) docs/decisions.md وdocs/security-and-data.md وdocs/agent-system.md: عدّل الأسطر المضلِّلة فقط بأقل صياغة صحيحة، ولا تحذف أي قرار معماري مقصود.
4) docs/backend-migration.md: لا تعدّل جسمه. أضف في أعلاه فقط فقرة «الحالة» توضح أن الهجرة اكتملت (الدفعات التسع للباكند والدفعة العاشرة لربط الواجهة)، وأن المرجع الحالي هو backend/README.md وbackend/API.md، وأن بقية الملف سجل تاريخي. تحقق من كل ادعاء بالشيفرة وبـgit log.
5) docs/security-spec.md: لا تعدّل جسمه. أضف في أعلاه فقط ملاحظة أن القواعد تُنفَّذ الآن في وحدات backend/src/modules وليس في firestore.rules.
6) docs/ui-rules.md وdocs/deferred.md: لا تعدّلهما إلا إن وجدت فيهما ادعاءً خاطئاً مؤكداً. وإن لم تتأكد فاذكره في التقرير بدل التعديل.
7) agent-system-prompt-final.md وbackend-and-android-migration-prompt.md في الجذر: أضف في أعلى كل منهما سطراً واحداً فقط: «مؤرشف: سجل تاريخي لمهمة منتهية، لا يُنفَّذ ولا يُعتمد عليه كمرجع حالي». ولا تعدّل بقية الملف.
8) CLAUDE.md: أضف في قسم قواعد الباكند فقط سطراً لكل إصلاح من المجموعة ب موجود فعلاً في الشيفرة (مساعد البث المشترك بسقف الاتصالات وإعادة الفحص إن وُجد، وmediaUrlSchema لكل حقل رابط وسائط إن وُجد، وعضوية التفاعل، وSMTP بمصادقة)، ولا تغيّر غيره.
الملفات المسموحة: ملفات docs/ المذكورة والملفان التاريخيان في الجذر وقسم قواعد الباكند في CLAUDE.md فقط.
التحقق (ألصق الناتج): لكل ملف عُدِّل: قائمة بالأسطر قبل/بعد، وgrep -rniE 'firebase|firestore|onSnapshot' docs ويبقى منه ما هو تاريخي متعمد مع ذكر مواضعه، وgit diff --stat.
[ألصق كتلة القواعد هنا]
```

### C3 — تحديث الوكلاء (مرحلتان)

أرسل لي تقرير المرحلة أ لأراجعه قبل أن تكتب «نفّذ». هذه الملفات يقرؤها Claude Code فقط، أما Copilot وGemini فيقرؤون `AGENTS.md` و`GEMINI.md`.

```
الدور: مهندس برمجيات محترف يحدّث تعريفات وكلاء فرعيين بدقة، دون المساس بصلاحياتهم ولا بما هو صحيح.
السياق: المشروع (React + Vite في الجذر، وباكند Fastify 5 + PostgreSQL + Drizzle + zod في backend/) تحوّل من Firebase إلى باكند خاص، والواجهة تتصل به عبر apiFetch وsubscribeSSE من src/core/config. أُزيلت بقايا Firebase من الشيفرة وحُدِّث CLAUDE.md وdocs/. لكن تعريفات الوكلاء في .claude/agents ما زالت بتعليمات عصر Firebase في سبعة ملفات: builder وcode-reviewer وdoc-reporter وintake وsecurity-reviewer وstate-verifier وui-designer (visual-qa سليم). أخطر ما فيها: security-reviewer لا يُستدعى إلا عند تعديل firestore.rules أو مجموعة Firestore فلن يراجع أي مسار باكند؛ وcode-reviewer يفحص تسريب Firebase ولا يفحص عقد الباكند؛ ومحفّزات doc-reporter كلها Firestore؛ وملفا AGENTS.md وGEMINI.md يحويان كتلة graft فقط بلا إحالة إلى قواعد المشروع.
المرحلة أ (قراءة فقط، لا تعدّل أي ملف):
1) اقرأ الملفات السبعة كاملة وCLAUDE.md الحالي، واقرأ من الشيفرة ما يلزم للتحقق من كل ادعاء ستقترحه.
2) اعرض جدولاً لكل وكيل: السطر | النص الحالي (اقتباس حرفي قصير) | لماذا هو قديم | النص المقترح كاملاً. وتتضمن المقترحات: (أ) security-reviewer: يُستدعى عند أي تغيير في backend/src/modules/*/routes.ts أو schema.ts، أو في منطق الصلاحيات (الملكية والأدوار)، أو في الكوكيز والجلسات وكلمات المرور وإعادة التعيين وOAuth، أو في إعداد CORS وحدّ المحاولات وترويسات الأمان، أو في هجرة تمس القيود والمفاتيح الأجنبية؛ وتُستبدل نقاط فحصه بما يقابل الباكند (IDOR، وفحص العضوية والدور، والحقول التي يكتبها العميل والإسناد الجماعي، وتسريب الحقول في الاستجابات، والحدود). (ب) code-reviewer: استبدال فحص تسريب Firebase بفحص أن لا استيراد لـfirebase وأن كل اتصال بالباكند عبر الخدمات وapiFetch وsubscribeSSE فقط، وفحص عقد الطلب (حمولات الواجهة مقابل مخططات zod) ووجود حالة في tests/api-smoke.mjs لكل مسار جديد، مع إبقاء بقية فحوصه (الألوان وany وisMountedRef وغيرها). (ج) doc-reporter: مسار جديد ← backend/API.md وحالة اختبار؛ قاعدة صلاحيات جديدة ← docs/security-spec.md؛ هجرة أو متغير env ← backend/README.md؛ فيتشر أو هوك أو خدمة ← CLAUDE.md وdocs/architecture.md. (د) builder وintake وstate-verifier وui-designer: استبدال الإحالات إلى firestore.rules وأنماط Firestore وfirebase deploy بما يقابلها (نمط وحدة الباكند routes.ts وschema.ts وservice.ts، وحظر أي أمر يعدّل مخطط قاعدة غير محلية أو يحذف بياناتها). (هـ) AGENTS.md وGEMINI.md: فقرة قصيرة خارج كتلة graft تُلزم بقراءة CLAUDE.md أولاً وتحيل إلى backend/API.md وbackend/README.md.
3) اذكر ما لن يتغير: حقول frontmatter (name وmodel وtools وأي صلاحيات)، وvisual-qa، وكتلة graft.
ثم توقف وانتظر كلمة «نفّذ»؛ لا تعدّل شيئاً قبلها.
المرحلة ب (بعد «نفّذ» فقط): طبّق المتفق عليه حرفياً.
الملفات المسموحة: .claude/agents/{builder,code-reviewer,doc-reporter,intake,security-reviewer,state-verifier,ui-designer}.md وAGENTS.md وGEMINI.md فقط. ممنوع تغيير name وmodel وtools وأي حقل صلاحيات؛ ويُسمح بتعديل description لإزالة العبارات القديمة فقط. ممنوع المساس بكتلة graft (من graft:start إلى علامة نهايتها).
التحقق (ألصق الناتج): (1) grep -ciE 'firebase|firestore|onSnapshot|serverTimestamp' لكل ملف وكيل، والمتوقع 0 إلا ما هو تاريخي متعمد وبيّنه. (2) git diff يثبت أن حقول name وmodel وtools لم تتغير. (3) git diff --stat.
[ألصق كتلة القواعد هنا]
```

بعد C3: نفّذ `graft build` ثم ثبّت.

## 7. المجموعة د — اختيارية

### D1 — تنظيف دوري (باكند)

**يعالج:** L-13.

```
الدور: مهندس باكند محترف يضيف مهمة صيانة دورية بأقل تعديل ممكن.
السياق: backend/ (Fastify 5 + Drizzle) بلا أي مهام مجدولة، فتنمو جداول الجلسات (صف جديد لكل دخول وتجديد) ورموز إعادة التعيين والحظر المنتهي وصفوف الحضور بلا حد.
المطلوب: أنشئ backend/src/lib/cleanup.ts بدالة runCleanup تحذف: جلسات منتهية التجديد أو مُلغاة منذ أكثر من 7 أيام، ورموز إعادة تعيين مستعملة أو منتهية منذ أكثر من يوم، وحظر دردشة منتهياً منذ أكثر من 7 أيام، وصفوف حضور أقدم من 24 ساعة (بأسماء الجداول والأعمدة الفعلية في db/schema). تُشغَّل مرة عند الإقلاع ثم كل ساعة بـsetInterval(...).unref() في backend/src/server.ts، وتُعطَّل بالمتغير CLEANUP_ENABLED=false (افتراضي true)، وتسجّل أعداد المحذوف فقط دون بيانات شخصية، وتلتقط أخطاءها فلا تُسقط الخادم. أضف المتغير إلى env.ts وbackend/.env.example.
الملفات المسموحة: backend/src/lib/cleanup.ts (جديد) وbackend/src/server.ts وbackend/src/lib/env.ts وbackend/.env.example فقط.
التحقق (ألصق الناتج): npm run lint داخل backend؛ ونفّذ runCleanup يدوياً بنص tsx صغير على قاعدة اختبار فيها صفوف قديمة أدخلتها لهذا الغرض، وألصق أعداد الصفوف قبل وبعد؛ ثم node tests/api-smoke.mjs على خادم 8085 بلا إخفاقات؛ git diff --stat.
[ألصق كتلة القواعد هنا]
```

### D2 — تقوية متفرقة للمصادقة (باكند)

**يعالج:** L-04 وL-06 جزئياً، وتشدد إعداد الإنتاج.

```
الدور: مهندس باكند محترف ينفّذ تقوية صغيرة ومحددة في وحدة المصادقة.
السياق: backend/src/modules/auth. (1) POST /auth/verify-password (routes.ts) خارج strictRateLimitOptions بينما change-password وحذف الحساب داخله. (2) حقول كلمة المرور في loginSchema وverifyPasswordSchema وdeleteAccountSchema (auth/schema.ts) بلا max. (3) auth/google.ts: البريد القادم من Google يُقارَن ويُخزَّن دون toLowerCase، والاسم يُدرَج بلا حد طول (الحد 50). (4) backend/src/lib/env.ts: لا يفرض شيئاً على الروابط في production غير رفض RATE_LIMIT_DISABLED.
المطلوب:
1) طبّق strictRateLimitOptions على /auth/verify-password.
2) أضف .max(200) لحقول كلمة المرور الثلاثة المذكورة.
3) في google.ts: صغِّر البريد بـtoLowerCase() قبل المقارنة والتخزين، واقتطع الاسم إلى 50 حرفاً (مع الاحتفاظ بقيمة افتراضية إن كان فارغاً كما هو اليوم).
4) في env.ts: إن كان NODE_ENV يساوي production فارفض الإقلاع إن لم تكن CORS_ORIGIN وPASSWORD_RESET_BASE_URL وGOOGLE_REDIRECT_URI (حين تُعطى) روابط https، أو كانت تشير إلى localhost؛ برسالة خطأ واضحة.
5) اختبارات في tests/api-smoke.mjs للبنود 1 و2 و3 حيث يمكن اختبارها، واذكر ما لم يُنفَّذ.
الملفات المسموحة: backend/src/modules/auth/routes.ts وbackend/src/modules/auth/schema.ts وbackend/src/modules/auth/google.ts وbackend/src/lib/env.ts وtests/api-smoke.mjs وTEST-LOG.md فقط.
التحقق (ألصق الناتج): npm run lint داخل backend؛ خادم اختبار على 8085؛ node tests/api-smoke.mjs بلا إخفاقات؛ وإقلاع مؤقت بـNODE_ENV=production وCORS_ORIGIN=http://localhost:3000 يُرفض برسالة واضحة؛ git diff --stat.
[ألصق كتلة القواعد هنا]
```
