# مواصفة الأمان — منطق الأعمال (الباكند الحالي)

> **محدَّث آخر مرة ٢٠٢٦-١٢-٠٦ (الجولة الثانية، P1.5/P2.9 إكمال).** النسخة الأولى
> من هذا الملف (Firestore التاريخية) محفوظة بـ
> `docs/archive/firestore-security-spec-historical.md`. هذه الجولة أغلقت كل بند
> كان مُعلَّماً `NOT YET AUDITED` بالجولة السابقة، بقراءة كود فعلية — وكشفت
> **عِلّتين حقيقيتين (سباق عدّاد) أُصلحتا بهذه الجولة نفسها**، موثَّقتين أدناه.
>
> **ما زال هذا سجلاً تراكمياً، لا ادعاء اكتمال مطلق.** كل صف `VERIFIED` مرجعه
> ملف:سطر حقيقي قُرئ بهذه الجولة أو السابقة. أي تغيير لاحق بهذه الملفات يُبطل
> الصف المقابل ضمنياً — حدِّثه عند أي تعديل مستقبلي.

## كيفية القراءة

| المورد | من يملك الصلاحية | الشرط بالضبط | السبب | الحالة | الدليل |
|---|---|---|---|---|---|

## الجولة الأولى (٢٠٢٦-١٢-٠٦، الصباح)

| المورد | من يملك الصلاحية | الشرط بالضبط | السبب | الحالة | الدليل |
|---|---|---|---|---|---|
| `communities` — دور العضو | محدَّد بجدول `community_roles` فقط | `getUserRole()` يستعلم القاعدة بكل استدعاء | منع انتحال دور owner/curator | VERIFIED | `communities/membership.ts:37-47` |
| مغادرة منتدى | أي عضو غير owner | owner يُمنع قبل نقل الملكية | منع ترك منتدى بلا مالك | VERIFIED | `communities/membership.ts:117-119` |
| إزالة عضو منتدى (kick) | owner/curator فقط | يُمنع كيك owner أو الذات | حماية المالك | VERIFIED | `communities/membership.ts:153-163` |
| حذف منشور | صاحب المنشورة أو owner/curator | `authorId !== userId` بلا قيادة ⇒ forbidden | منع حذف منشورات الآخرين | VERIFIED | `posts/service.ts:177-186` |
| إنشاء منشور | عضو فعلي بالمنتدى | فحص عضوية قبل الكتابة | منع نشر خارجي | VERIFIED | `posts/service.ts:63` |
| إدارة دردشة (نقل استضافة) | المضيف الحالي فقط | `hostId !== userId` ⇒ `chat/not-host` | منع انتحال إدارة | VERIFIED | `chat/service.ts:144-146` |
| عمليات `/me/*` | صاحب الجلسة فقط | `request.user!.uid` حصراً | منع IDOR | VERIFIED | `profile/routes.ts`, `settings/routes.ts`, `presence/routes.ts` |

## الجولة الثانية (٢٠٢٦-١٢-٠٦، إكمال — كل بند كان NOT YET AUDITED)

| المورد | من يملك الصلاحية | الشرط بالضبط | السبب | الحالة | الدليل |
|---|---|---|---|---|---|
| قراءة دردشة (`assertCanReadChat`) | عام: الجميع. خاص/معلَّق: مشارك مُعلَن أو عضو فعلي فقط | `chat.participants?.includes(userId) \|\| getMembership(...)` وإلا 404 (لا 403 — لا يكشف حتى وجود الدردشة) | منع تسريب محتوى دردشة خاصة | VERIFIED | `chat/readAccess.ts:5-14` |
| `GET /chats/:chatId/members(/preview)` | نفس شرط قراءة الدردشة أعلاه، يُستدعى قبل القراءة بكلا المسارين | `assertCanReadChat` يُستدعى بالسطر مباشرة قبل `getMembersPage/Preview` | منع تعداد أعضاء دردشة لا تخصّك | VERIFIED | `chat/routes.ts:225,236` |
| حقول استجابة أعضاء الدردشة | لا تسريب تفضيلات شخصية (`pinned`/`backgroundUrl`) لغير صاحبها | `getMembersPreview`/`getMembersPage` يختاران فقط `{uid, joinedAt, isCoHost, coHostInvitePending}` — لا `pinned`/`backgroundUrl` | خصوصية تفضيلات العرض الشخصية | VERIFIED | `chat/chatMembers.ts` (تعليق صريح بالكود: "بلا تفضيلات شخصية لغير المالك") |
| إنشاء دردشة خاصة (`createPrivateChat`) | الطالب عضو بالمنتدى، والهدف يقبل حسب `chatRequestPolicy` (all/off/following) إلا لقادة المنتدى | يتحقق من عضوية الطالب صراحة (الفرع الجديد لا يمر بـ`joinChat`)، ويتحقق من سياسة الهدف عبر `isChatRequestAllowed` | منع إنشاء دردشات غير مرغوبة | VERIFIED — **بملاحظة**: لا يتحقق الكود أن **الهدف نفسه** عضو بنفس المنتدى (فقط الطالب). قد يكون هذا سلوكاً مقصوداً (مراسلة عابرة لمنتدى) أو ثغرة تصميم — **يحتاج تأكيدك**: هل يُسمح بمراسلة مستخدم خارج المنتدى عبر مسار دردشة مرتبط بمنتدى؟ | `chat/privateChat.ts:67-99` |
| قبول طلب دردشة (`acceptChatRequest`) | المستلِم فقط (غير `createdBy`)، ويجب أن يكون مشاركاً فعلياً | `chat/cannot-accept-own-request` و`auth/not-a-participant` | منع قبول طلب نيابة عن غيرك | VERIFIED | `chat/privateChat.ts` (دالة `acceptChatRequest`) |
| `GET /search` | عام تماماً، بلا مصادقة | تبويبا `chats`/`others` **يُعادان `[]` دائماً، بلا أي استعلام** — لا مسار تقني لتسريب دردشة خاصة عبر البحث | تصميم آمن ببساطة البنية، لا بفحص صريح | VERIFIED CLEAN | `search/service.ts` (`performSearch`، switch صريح) |
| بحث المنتديات/المستخدمين | عام (لا مفهوم "منتدى خاص" بالمخطط أصلاً) | لا عمود `private`/`visibility` بجدول `communities` | لا تسريب لأنه لا يوجد تصنيف خصوصية ليُنتهك | VERIFIED CLEAN | غياب أي عمود كهذا بـ`db/schema/communities.ts` (بحث شامل) |
| استجابات الملف الشخصي العام | لا تسريب بريد/hash كلمة مرور لغير صاحب الحساب | كل استدعاء يمرّ عبر `toPublicProfile()` يختزل الحقول قبل العودة، رغم أن القراءة من القاعدة `select()` كاملة | الاختزال بطبقة الخدمة قبل الإرجاع، نمط متّسق بكل الوحدات (`toChatResponse`/`toCommunityResponse` بنفس الاتفاقية) | VERIFIED | `profile/service.ts:8-36` |
| أعضاء منتدى — حقول الاستجابة | `{uid, role}` أو `{uid, joinedAt}` فقط، لا حقول إضافية | كل استعلامات `communities/members.ts` تستخدم `.select({...})` ضيقاً، لا `select()` كامل | لا تسريب حقول | VERIFIED | `communities/members.ts:26-37` |
| إعادة تدوير refresh token | CAS ذري بشرط WHERE واحد، لا قراءة-ثم-كتابة | `UPDATE sessions SET revokedAt=now WHERE hash=X AND revokedAt IS NULL AND NOT expired RETURNING` — طلب واحد فقط يفوز لو تزامن طلبان | منع تكرار استخدام refresh token بسباق | VERIFIED | `auth/service.ts:171-187` |
| اكتشاف إعادة استخدام refresh token (سرقة) | عند استخدام token مُبطَل خارج نافذة السماح | يُبطل **كل** جلسات المستخدم (`revokedAt IS NULL AND userId=X`) ويرمي `auth/session-reuse-detected` | استجابة قياسية صحيحة لاحتمال سرقة token | VERIFIED | `auth/service.ts:208-231` |
| مخططات `schema.ts` — قبول حقول حساسة | **لا وجود إطلاقاً** لأي من `role`/`xp`/`level`/`membersCount`/`followersCount`/`isAdmin`/`isBanned` بأي مخطط Zod | فحص شامل: **7 ملفات `schema.ts` فعلياً** (لا 8 كما ادُّعي سابقاً بخطأ عدّ — وحدة `presence` لا تملك `schema.ts` أصلاً، تحقَّق بـ`find`) — الحقول الحساسة غير معرَّفة كمدخل عميل بأي من السبعة | لا mass assignment ممكن أصلاً لهذه الفئة من الحقول | VERIFIED CLEAN | `backend/src/modules/{auth,chat,communities,posts,profile,search,settings}/schema.ts` (فحص شامل، `communityProfileUpdateSchema`/`updateProfileSchema` مُراجعان حرفياً) |
| عمليات ذرية — انضمام/مغادرة منتدى (`membersCount`) | عدّاد SQL ذري (`+1`/`GREATEST(-1,0)`) داخل `db.transaction` | `sql\`${communities.membersCount} + 1\`` — ليس قراءة-ثم-كتابة جافاسكريبت | يمنع سباق تزامن حقيقي | VERIFIED CLEAN | `communities/membership.ts:100,135` |
| عمليات ذرية — انضمام/مغادرة دردشة (`membersCount`) | نفس النمط الذري | `sql\`${chats.membersCount} + 1\``/`GREATEST(...,0)` | يمنع سباق | VERIFIED CLEAN | `chat/membership.ts:51,68` |

## عِلّتان حقيقيتان وُجدتا وأُصلحتا بهذه الجولة (لا مجرد توثيق — كود مُعدَّل فعلياً)

| # | المشكلة | الخطورة الفعلية | الإصلاح |
|---|---|---|---|
| 1 | `claimDailyLoginXp`: قراءة `row.xp`/`row.lastDailyXpDate` ثم كتابة بلا شرط WHERE يمنع إعادة الكتابة إن تزامن طلبان بنفس اللحظة قبل أن يكتب أيٌّ منهما | **منخفضة** — أثره الأقصى تكرار/فقد منح xp يومي بسيط، لا تصعيد صلاحيات ولا تسريب بيانات | CAS: `WHERE id=X AND lastDailyXpDate != today` + فحص `returning().length` — نفس مبدأ `refreshSession` | `profile/service.ts` (دالة `claimDailyLoginXp`) |
| 2 | `banMember`: `membersCount: chat.membersCount - 1` بقيمة قُرئت **قبل** بدء المعاملة (بـ`loadPublicChat` خارج `db.transaction`) — حظران متزامنان لنفس الدردشة يُفقدان تناقصاً واحداً | **منخفضة** — انحراف عدّاد عرض فقط، لا صلاحيات | استبدال بنفس تعبير `sql\`GREATEST(${chats.membersCount} - 1, 0)\`` المستخدم فعلاً بـ`membership.ts` لنفس الحقل | `chat/ownership.ts` (دالة `banMember`) |

## ما يبقى مفتوحاً فعلياً (صريح، لا يُسقَط من القائمة بلا دليل)

- [ ] **سؤال تصميم لك**: هل `createPrivateChat` يجب أن يتحقق أن الهدف (`targetId`) أيضاً عضو بنفس المنتدى، لا الطالب فقط؟ (الصف أعلاه بعلامة "بملاحظة").
- [ ] لم تُراجع تفاصيل Google OAuth state/PKCE flow (`auth/google.ts`، 93 سطراً) بأي من الجولتين.
- [ ] لم يُراجَع منطق حظر المستخدمين العام (`unblockUser`) خارج سياق الدردشة.
- [ ] لم تُشغَّل أي من هذه النتائج ضد قاعدة بيانات حية فعلياً بأي من الجولتين — تحليل كود ثابت فقط. اختبار حي (مصفوفة P2.9 التنفيذية) لا يزال الخطوة التالية قبل اعتماد نهائي.

لا تُضف صفاً جديداً بوصف "آمن" دون قراءة الكود فعلياً — انسخ تنسيق الجدول، واملأ
"الدليل" بملف:سطر حقيقي.
