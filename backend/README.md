# amino-backend

باكند التطبيق الخاص بـFastify وPostgreSQL؛ اكتمل تحويل خدمات الواجهة من Firebase/Firestore إليه. تفاصيل القرارات والمواصفات في `CLAUDE.md` (جذر المشروع) و`docs/backend-migration.md` و`docs/security-spec.md`.

> **الحالة**: اكتمل تحويل خدمات الواجهة إلى هذا الباكند، وتوجد ثماني هجرات SQL من `0000` إلى `0007`، بينها الهجرة `0007_community_wall_comments.sql`. تشمل الحماية الحالية حد الطلبات وترويسات Helmet، وحماية قراءة الدردشات الخاصة، ومعالجة أخطاء الطلب، ونظام تعليقات حائط بروفايل العضو، وسلوك حذف الحساب المحدّث. ملخص آخر سجل API (`TEST-LOG.md`، 2026-10-16): 401 فحصاً، 399 نجح، 0 فشل، و2 لم يُنفَّذا؛ غير المنفذ هما تأكيد إعادة تعيين بكلمة مرور باستخدام token صالح، وتدفق Google OAuth الناجح. سجل آخر اختبار واجهة (`UI-TEST-LOG.md`): 10 تدفقات، 10 نجحت، 0 فشلت، و0 لم تُنفَّذ. يسجل التقرير أيضاً أخطاء console، منها تحذيرات تداخل أزرار وطلباً أعاد 404، إضافة إلى ضجيج الاختبار المذكور فيه؛ لا تُحتسب هذه كتدفقات فاشلة في ملخصه. إعداد Google OAuth الخارجي ما زال يتطلب بيانات اعتماد. تفاصيل كل المسارات في [`API.md`](./API.md).

## التقنية

Node 22 + TypeScript (strict) + Fastify + PostgreSQL (عبر Drizzle ORM) + SSE للزمن الحقيقي. التبرير الكامل بتقرير القرارات التقني (القسم ١-٠ من `docs/archive/backend-and-android-migration-prompt.md`).

## المتطلبات

- Node.js 22+
- PostgreSQL 16+ يعمل محلياً (أو عبر Docker)
- خادم SMTP محلي لمعاينة بريد إعادة تعيين كلمة المرور — [Mailpit](https://github.com/axllent/mailpit)
  (`mailpit` ثم افتح `http://localhost:8025`) أو أي بديل يستمع على `SMTP_PORT`
- بيانات اعتماد Google OAuth (اختيارية) — `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` من
  [Google Cloud Console](https://console.cloud.google.com/apis/credentials)؛ بلا تهيئتها،
  مسارا `/auth/google/*` يعيدان خطأً واضحاً (`auth/google-not-configured`) بدل كسر باقي الخادم

## الإعداد من الصفر

شغّل PostgreSQL وأنشئ قاعدة بيانات للمشروع، ثم جهّز عنوان اتصالها في `backend/.env`:

```bash
createdb amino
```

من جذر المستودع، ثبّت اعتماديات الباكند والواجهة، وانسخ ملف البيئة النموذجي ثم عدّل `DATABASE_URL` ليتصل بقاعدة البيانات التي أنشأتها:

```bash
cd backend
npm install
cp .env.example .env
# عدّل DATABASE_URL داخل backend/.env ليتضمن مستخدم PostgreSQL وكلمة مروره واسم قاعدة amino.
npm run db:migrate
npm run dev
```

يبدأ الباكند على `http://localhost:8080` افتراضياً. في نافذة طرفية أخرى، من جذر المستودع:

```bash
npm install
npm run dev
```

تبدأ الواجهة على `http://localhost:3000`. تتطلب إعادة تعيين كلمة المرور خادم SMTP؛ للتطوير المحلي شغّل Mailpit بالأمر `mailpit` (SMTP على `localhost:1025` وواجهة الرسائل على `http://localhost:8025`).

## الاختبارات

شغّل الخادمين وقاعدة البيانات أولاً. اختبار API يستخدم `API_BASE_URL` اختيارياً، وافتراضه `http://localhost:8080`، ويكتب نتائجه إلى `TEST-LOG.md` في جذر المستودع:

```bash
cd backend
RATE_LIMIT_DISABLED=true npm run dev
```

وفي نافذة أخرى من جذر المستودع:

```bash
node tests/api-smoke.mjs
```

`RATE_LIMIT_DISABLED=true` للاختبار المحلي فقط؛ لا تستخدمه في النشر، والخادم يرفض هذا الإعداد عندما يكون `NODE_ENV=production`.

لتثبيت مشغّل اختبار الواجهة ومتصفح Chromium من جذر المستودع:

```bash
npm install --save-dev @playwright/test
npx playwright install chromium
npx playwright test
```

يستخدم Playwright الواجهة على `http://localhost:3000` والباكند على `http://localhost:8080` وفق `playwright.config.ts`. لإعادة اختبار البريد الحقيقي، شغّل Mailpit قبل التدفق وتأكد أن الباكند يستخدم `SMTP_HOST=localhost` و`SMTP_PORT=1025`؛ تعرض واجهة Mailpit الرسائل على المنفذ `8025`.

## متغيرات البيئة

المتغيرات التالية هي كل ما يورده `backend/.env.example`؛ القيم الافتراضية المذكورة هي القيم الموجودة فيه أو الافتراضات المعرفة في مخطط البيئة:

| المتغير | الوصف |
|---|---|
| `DATABASE_URL` | مطلوب؛ عنوان اتصال PostgreSQL الذي يستخدمه التطبيق والهجرات. |
| `PORT` | منفذ استماع الباكند؛ الافتراضي `8080`. |
| `RATE_LIMIT_MAX` | الحد العام للطلبات لكل عنوان IP خلال دقيقة؛ الافتراضي `300`. |
| `AUTH_RATE_LIMIT_MAX` | حد أشد لمسارات المصادقة المحددة لكل عنوان IP خلال دقيقة؛ الافتراضي `10`. |
| `RATE_LIMIT_DISABLED` | تعطيل حد الطلبات عند ضبطه على `true`؛ الافتراضي `false`، ومخصص للاختبار فقط. |
| `SESSION_COOKIE_NAME` | بادئة اسمي كويكي الجلسة؛ الافتراضي `amino_session`. |
| `SESSION_ACCESS_TTL_MINUTES` | مدة صلاحية access cookie بالدقائق؛ الافتراضي `60`. |
| `SESSION_REFRESH_TTL_DAYS` | مدة صلاحية refresh cookie بالأيام؛ الافتراضي `30`. |
| `CORS_ORIGIN` | أصل الواجهة المسموح به مع بيانات الاعتماد؛ الافتراضي `http://localhost:3000`. |
| `GOOGLE_CLIENT_ID` | معرّف عميل Google OAuth؛ فارغ افتراضياً، ويلزم لتفعيل تدفق Google. |
| `GOOGLE_CLIENT_SECRET` | سر عميل Google OAuth؛ فارغ افتراضياً، ويلزم لتفعيل تدفق Google. |
| `GOOGLE_REDIRECT_URI` | عنوان callback المسجل لدى Google؛ فارغ افتراضياً. |
| `SMTP_HOST` | مضيف SMTP لإرسال رسائل إعادة تعيين كلمة المرور؛ الافتراضي `localhost`. |
| `SMTP_PORT` | منفذ SMTP؛ الافتراضي `1025`. |
| `SMTP_FROM` | عنوان المرسل في البريد؛ الافتراضي `no-reply@amino.local`. |
| `PASSWORD_RESET_BASE_URL` | عنوان صفحة الواجهة التي يستهدفها رابط إعادة التعيين؛ الافتراضي `http://localhost:3000/reset-password`. |

`NODE_ENV` متغير اختياري يقرأه التطبيق وليس ضمن `.env.example`؛ قيمه المقبولة `development` و`production` و`test`، والافتراضي `development`.

## حذف الحساب

يحذف `DELETE /auth/account` داخل معاملة واحدة المنتدى أو المنتديات التي يملكها مع محتواها، والدردشات العامة التي يستضيفها، والدردشات الخاصة التي يكون طرفاً فيها. كما تُحذف منشوراته وتعليقاته في المنتديات الأخرى، وتُحدَّث العدادات ومعاينات آخر رسالة المتأثرة لإعادة احتساب القيم المتبقية. الحذف لا يزيل ملفات الوسائط من Cloudinary؛ تبقى الملفات البعيدة هناك.

## ملاحظات النشر

- `trustProxy` غير مفعّل في إعداد Fastify الحالي. عند التشغيل خلف أي وسيط عكسي، يجب ضبط خيار Fastify على عناوين الوسيط الموثوق بها؛ وإلا سيرى التطبيق عنوان الوسيط لجميع الطلبات، فتشترك طلبات المستخدمين في حدّ IP واحد.
- عند `NODE_ENV=production` تصبح كوكيات الجلسة `Secure`، ولذلك لا تُرسل إلا عبر HTTPS؛ وفّر HTTPS للواجهة والباكند في بيئة الإنتاج.
- اضبط `CORS_ORIGIN` على أصل الواجهة الفعلي، و`PASSWORD_RESET_BASE_URL` على صفحة إعادة التعيين المنشورة.
- اضبط `GOOGLE_CLIENT_ID` و`GOOGLE_CLIENT_SECRET` و`GOOGLE_REDIRECT_URI` معاً إذا فُعّل Google OAuth؛ عنوان callback يجب أن يطابق المسجل في إعدادات Google.
- اضبط `SMTP_HOST` و`SMTP_PORT` و`SMTP_FROM` على خدمة البريد الفعلية لتسليم رسائل إعادة تعيين كلمة المرور.
- لا يمكن تشغيل التطبيق مع `RATE_LIMIT_DISABLED=true` و`NODE_ENV=production`؛ يتحقق مخطط البيئة من هذا التعارض ويرفض الإعداد.

## نقاط النهاية المبنية حالياً

### المصادقة

| المسار | الطريقة | الوصف |
|---|---|---|
| `/health` | GET | فحص حياة بلا مصادقة |
| `/auth/register` | POST | `{email, password, username}` — ينشئ حساباً وجلسة |
| `/auth/login` | POST | `{email, password}` |
| `/auth/refresh` | POST | يدوّر رمزي الجلسة عبر كوكي الرفرش (محصورة بهذا المسار) |
| `/auth/logout` | POST | يُبطل الجلسة الحالية |
| `/auth/me` | GET | محمي — يعيد المستخدم الحالي من كوكي الوصول |
| `/auth/google/start` | GET | يُحوِّل لصفحة موافقة Google (تدفّق Authorization Code) |
| `/auth/google/callback` | GET | استرداد Google — يُنشئ/يسجّل الدخول ثم يُحوِّل لـ`CORS_ORIGIN` |
| `/auth/password-reset/request` | POST | `{email}` — رد موحَّد `{ok:true}` دائماً بغض النظر عن وجود الحساب |
| `/auth/password-reset/confirm` | POST | `{token, newPassword}` — رمز استخدام مرة واحدة بساعة صلاحية |

الجلسات: رمزان معتمان (opaque، لا JWT) بكوكي `httpOnly Secure(prod) SameSite=Strict`،
تجزئتهما فقط تُخزَّن بجدول `sessions`. كل تجديد يُدوِّر الرمزين ويُبطل الجلسة
القديمة فوراً؛ إعادة استخدام رمز رفرش مُدوَّر بالفعل تُبطل كل جلسات المستخدم
النشطة (كشف سرقة). تغيير كلمة المرور (عبر إعادة التعيين) يُبطل كل الجلسات
النشطة أيضاً. حساب Google لا يُربَط تلقائياً بحساب كلمة مرور موجود بنفس
البريد — خطأ واضح بدل ربط صامت (قرار مبسَّط، راجع تعليق `google.ts`).

### المنتديات

| المسار | الطريقة | الوصف |
|---|---|---|
| `/communities` | POST/GET | إنشاء (بمعاملة واحدة: منتدى+عضوية+دور) / أحدث ١٠٠ |
| `/communities/search?q=` | GET | بحث بادئة حقيقي على `nameLower` |
| `/communities/:id` | GET | — |
| `/communities/:id/membership` | GET | محمي — عضوية المستخدم الحالي بهذا المنتدى |
| `/communities/:id/join` `/leave` | POST | محمي، idempotent — المالك يُمنع من المغادرة فعلياً |
| `/communities/:id/members/:userId/kick` | POST | محمي، owner/curator فقط — **قدرة جديدة، مستحيلة سابقاً بفيرستور** |
| `/communities/:id/profile` | PATCH | محمي — بروفايل محلي بالمنتدى (nickname/avatarUrl/bannerUrl/bio) |
| `/communities/:id/members/leaders` `/new` `?cursor&pageSize` | GET | قادة / أحدث انضماماً / قائمة مرقّمة |
| `/communities/:id/members/:userId/follow` `/unfollow` `/is-following` | POST/GET | متابعة محلية بمنتدى واحد |
| `/me/communities` | GET | محمي — منتدياتي مع دوري بكل واحد (JOIN واحد) |
| `/me/communities/stream` | GET (SSE) | محمي — حالة كاملة عند الاتصال، ثم `communities:changed` بعد كل تغيير |

### الدردشة

| المسار | الطريقة | الوصف |
|---|---|---|
| `/communities/:id/chats` | POST/GET | إنشاء دردشة عامة (يشترط عضوية المنتدى) / قائمة مرقّمة بمؤشر lastMessageAt |
| `/chats/:id` | GET/PATCH/DELETE | تعديل/حذف للمضيف الحالي فقط — حذف حقيقي بـcascade (لا يتائم يتيمة كفيرستور) |
| `/chats/:id/join` `/leave` | POST | محمي، idempotent — يشترط عضوية المنتدى + عدم وجود حظر نشط |
| `/chats/:id/messages` `/messages/image` `/messages/audio` | POST | نص/صورة/صوت — يشترط عضوية الدردشة |
| `/chats/:id/messages/:msgId` | DELETE | صاحب الرسالة فقط، يحدّث معاينة الدردشة أفضل-جهد |
| `/chats/:id/messages/older` `/messages/stream` | GET / GET(SSE) | ترقيم تاريخي / غرفة حية (حالة ابتدائية فعلية + message:new/deleted) |
| `/communities/:id/private-chats` | POST | `{targetId, firstMessageText?}` — يعيد استخدام دردشة قائمة أو ينشئ `status:'pending'`، مقيَّد بـ`chatRequestPolicy` إلا لقادة المنتدى |
| `/chats/:id/accept-request` `/leave-with-notice` | POST | قبول طلب دردشة خاصة / مغادرة برسالة نظام مع تراجع عند الفشل |
| `/chats/:id/membership` | GET/PATCH | pinned/backgroundUrl الشخصيين |
| `/chats/:id/members/preview` `/members` | GET | معاينة ٨ / ترقيم بمؤشر joinedAt |
| `/communities/:id/my-chats` | GET | محمي — كل دردشاتي بمنتدى، مثبَّتة أولاً |
| `/chats/:id/host` `/claim-ownership` | POST | نقل ملكية طوعي (المضيف الحالي + قائد) / استحواذ جبري (أي قائد لنفسه) |
| `/chats/:id/co-hosts/*` | POST/DELETE | دعوة/قبول/رفض/إزالة مضيف مشارك |
| `/chats/:id/members/:userId/kick` `/ban` | POST | المضيف يستهدف أي أحد عدا نفسه؛ المضيف المشارك عضواً عادياً فقط — كلتاهما مقصورة على الدردشات العامة |
| `/communities/:id/presence/heartbeat` `/online` | POST/GET | حضور محصور بمنتدى واحد، يشترط عضوية |

### المنشورات

| المسار | الطريقة | الوصف |
|---|---|---|
| `/communities/:id/posts` | POST/GET | إنشاء (٤ أنواع: image/question/poll/blog، يشترط عضوية) / قائمة latest\|featured بمؤشر مركّب |
| `/posts/:id` | GET/DELETE | حذف لصاحب المنشورة أو قائد المنتدى |
| `/posts/:id/like` `/unlike` `/likers` | POST/GET | إعجاب idempotent + عدّاد ذري |
| `/posts/:id/save` `/unsave` | POST | خاص بصاحبه |
| `/me/post-states?postIds=&pollPostIds=` | GET | حالة إعجاب/حفظ/تصويت المستخدم لعدة منشورات دفعة واحدة |
| `/posts/:id/vote` | POST | `{optionId}` — صوت واحد فقط، يرفض استطلاعاً مغلقاً |
| `/communities/:id/saved-posts` | GET | محفوظاتي محصورة بمنتدى واحد |
| `/posts/:id/comments` | GET/POST/DELETE `/comments/:commentId` | إضافة تشترط عضوية، حذف لصاحب التعليق أو قائد |

### البحث

| المسار | الطريقة | الوصف |
|---|---|---|
| `/search?tab=communities\|users\|chats\|others&q=` | GET | `chats`/`others` تعيدان `[]` (غير مبنيتين بالنظام الأصلي أيضاً) |

## البنية

```
backend/
  src/
    db/          مخطّط Drizzle + الهجرات + عميل الاتصال
    modules/     كل مجال أعمال (auth, communities, chat, posts, search) بمجلد مستقل:
                 routes.ts + service.ts + schema (Zod) — لا استيراد مباشر بين الوحدات
                 إلا عبر واجهة صريحة
    realtime/    بنية بث SSE المشتركة (اتصال، تسجيل مستمعين، بث حدث)
    server.ts    نقطة الدخول — تركيب Fastify والوحدات فقط
  API.md         مرجع نقاط النهاية الكامل — المصدر الوحيد لتطبيق أندرويد بالمرحلة ٢
```
