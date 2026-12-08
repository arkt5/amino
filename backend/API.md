# مرجع API

هذا المرجع مستخرج من تسجيلات المسارات في `src/server.ts` و`src/modules/*/routes.ts`، ومخططات Zod والمعالجات والخدمات التي تستدعيها. المسارات النسبية أدناه تبدأ من جذر خادم Fastify. كل حقل مكتوب على أنه اختياري غير مطلوب؛ القيم الافتراضية مذكورة حيث يعيّنها المخطط أو المعالج. لا يوجد تحقق بمخطط Zod لمعاملات المسار إلا حيث ذُكر صراحة.

## السلوك العام

- معظم الردود بصيغة JSON. أخطاء التطبيق هي `{ "error": { "code": string, "message": string } }`.
- أخطاء الطلبات المعروفة: JSON غير صالح أو فارغ `400 request/invalid-json`، جسم أكبر من حد Fastify `413 request/body-too-large`، نوع محتوى غير مدعوم `415 request/unsupported-media-type`، وأي خطأ عميل Fastify آخر `4xx request/bad-request`. مسار غير مسجل يعيد `404 route/not-found`. أخطاء الخادم غير المعروفة تعيد `500 internal-error` برسالة عامة.
- المصادقة تستخدم Cookie وصول اسمه `${SESSION_COOKIE_NAME}_access` على `/`، وCookie تجديد `${SESSION_COOKIE_NAME}_refresh` على `/auth/refresh` فقط. كلاهما `HttpOnly` و`SameSite=Strict`، و`Secure` في الإنتاج. بدء OAuth يضيف `amino_oauth_state` على مسار `/auth/google/callback` لمدة 10 دقائق مع `SameSite=Lax`. قيمة `SESSION_COOKIE_NAME` مضبوطة في إعدادات التشغيل؛ لا تُفترض قيمة ثابتة هنا.
- عند تفعيل محدد المعدل، الحد العام هو `RATE_LIMIT_MAX` لكل IP خلال دقيقة واحدة. استثناءه `GET /health` وكل `GET` ينتهي مساره بـ`/stream`. تجاوز الحد يعيد `429 rate-limit/too-many-requests`. فوق الحد العام، مسارات المصادقة الموسومة **صارم** لها حد إضافي `AUTH_RATE_LIMIT_MAX` لكل IP خلال دقيقة: التسجيل، الدخول، طلب/تأكيد إعادة التعيين، تغيير كلمة المرور، وحذف الحساب. يمكن تعطيل المحدد العام كلياً بإعداد الخادم `RATE_LIMIT_DISABLED`.
- الحقول الزمنية في الردود أرقام epoch بالمللي ثانية ما لم يكن النوع الظاهر في المخطط مختلفاً. أخطاء المجال المذكورة لكل مسار هي الرموز الصريحة في مساره أو خدمته؛ ويمكن لأي مسار أن يعيد `500 internal-error` عند عطل غير متوقع.

## مخططات الطلبات

هذه قائمة صيغ الأجسام والاستعلامات المشار إليها في جدول المسارات. الأنواع والحدود بعد `trim()` إذا كان المخطط يستعمله.

### المصادقة

| المخطط | الشكل والقيود |
|---|---|
| `registerSchema` | `{ email: string email بعد trim وlowercase، password: string بطول 8..200، username: string بعد trim بطول 1..50 }` |
| `loginSchema` | `{ email: string email بعد trim وlowercase، password: string بطول 1 على الأقل }` |
| `passwordResetRequestSchema` | `{ email: string email بعد trim وlowercase }` |
| `passwordResetConfirmSchema` | `{ token: string بطول 1 على الأقل، newPassword: string بطول 8..200 }` |
| `changePasswordSchema` | `{ currentPassword: string بطول 1 على الأقل، newPassword: string بطول 8..200 }` |
| `deleteAccountSchema` | `{ currentPassword?: string بطول 1 على الأقل }`؛ الجسم كله اختياري عملياً، إذ يمرر المسار `{}` عند عدم وجود جسم. |
| `verifyPasswordSchema` | `{ password: string بطول 1 على الأقل }` |

### المنتديات والأعضاء

| المخطط | الشكل والقيود |
|---|---|
| `createCommunitySchema` | `{ name: string trim بطول 1..100، typeId: string trim بطول 1 على الأقل، iconUrl: string trim بطول 1 على الأقل، coverUrl?: string trim بطول 1 على الأقل، description?: string trim بحد أقصى 2000 (الافتراضي `''`)، rules?: string trim بحد أقصى 5000 }` |
| `searchCommunitiesSchema` | `?q=` مطلوب، string trim بطول 1..100. |
| `communityProfileUpdateSchema` | أي مجموعة من `{ nickname?: string أو null trim max 50، avatarUrl?: string أو null trim max 2000، bannerUrl?: string أو null trim max 2000، bio?: string أو null trim max 500 }`؛ `null` مقبول لمسح القيمة. |
| `membersPageQuerySchema` | `{ cursor?: string trim بطول 1 على الأقل، pageSize?: integer موجب max 100 }`؛ الافتراضي التشغيلي 20. |
| `newMembersQuerySchema` | `{ pageSize?: integer موجب max 50 }`؛ الافتراضي التشغيلي 8. |
| `followIdsQuerySchema` | `{ limit?: integer موجب max 100 }`؛ عند غيابه لا تضيف خدمة متابعة أعضاء المنتدى حداً، بينما مسارات متابعة المستخدم العامة تستخدم حداً افتراضياً 50 ولا تقرأ هذا المخطط. |
| `wallParamsSchema` | `{ id?: string trim، communityId?: string trim، userId: string trim بطول 1 على الأقل }` مع اشتراط وجود `id` أو `communityId`. |
| `wallCommentParamsSchema` | `{ id?: string trim، communityId?: string trim، userId: string trim بطول 1 على الأقل، commentId: string trim بطول 1 على الأقل }` مع اشتراط وجود معرف المنتدى. |
| `addWallCommentSchema` | `{ text: string trim بطول 1..1000 }`؛ لا يقبل نصاً فارغاً بعد القص. |
| `wallQuerySchema` | `{ cursor?: string trim، pageSize?: integer موجب max 100 }`؛ الافتراضي التشغيلي 20. يدعم المؤشر المركب `createdAt_id` أو الطابع الزمني الرقمي الموجب الصحيح؛ أي مؤشر غير صالح (نص تالف، عشري، لا نهائي، أو بصفر/سالب) يُرفض برمز 400 (`communities/invalid-input`). |


### الدردشة

| المخطط | الشكل والقيود |
|---|---|
| `createChatSchema` و`updateChatSchema` | `{ name: string trim بطول 1..100، bio?: string trim max 500، coverUrl?: string trim max 2000، iconUrl?: string trim max 2000 }`. |
| `publicChatsPageQuerySchema` و`chatMembersPageQuerySchema` | `{ cursor?: integer، pageSize?: integer موجب max 100 }`؛ الافتراضي 20 للدردشات العامة و30 للأعضاء. |
| `sendMessageSchema` | `{ text: string trim بطول 1..5000، replyTo?: { id: string trim بطول 1 على الأقل، senderName?: string trim max 100 (الافتراضي `''`)، text: string trim max 200 } }`. |
| `sendMediaMessageSchema` | `{ url: string trim بطول 1..2000، previewText: string trim بطول 1..200، replyTo?: كالمخطط السابق، durationSec?: integer غير سالب }`. `durationSec` اختياري بالمخطط حتى لمسار الصوت. |
| `olderMessagesQuerySchema` | `{ beforeCreatedAt: integer، pageSize?: integer موجب max 100 }`؛ الافتراضي 50. |
| `createPrivateChatSchema` | `{ targetId: string trim بطول 1 على الأقل، firstMessageText?: string trim max 5000 }`. |
| `leaveWithNoticeSchema` | `{ systemText: string trim بطول 1..500 }`. |
| `updateChatMembershipSchema` | `{ pinned?: boolean، backgroundUrl?: string trim max 2000 }`؛ كلاهما اختياري. |
| `setChatHostSchema` | `{ newHostId: string trim بطول 1 على الأقل }`. |
| `banMemberSchema` | `{ hours: integer موجب max 720 }`؛ يقبل التحويل العددي بـ`z.coerce.number()`. |

### المنشورات والبحث والإعدادات

| المخطط | الشكل والقيود |
|---|---|
| `createPostSchema` — `image` | `{ type:'image', title: string trim بطول 1..120، imageUrls: string[] بطول 1..10، كل URL trim بطول 1 على الأقل }`. |
| `createPostSchema` — `question` | `{ type:'question', title: string trim بطول 1..120، description: string trim max 2000، imageUrls: string[] max 10 وعناصر trim بطول 1 على الأقل، bgColorKey?: إحدى القيم 'accent' أو 'badge-blue' أو 'success' أو 'gold' أو 'warning' أو 'danger' أو 'elevated' }`. |
| `createPostSchema` — `poll` | `{ type:'poll', title: string trim بطول 1..120، description: string trim max 2000، options: 2..10 من { id: string trim بطول 1 على الأقل، text: string trim بطول 1..100، imageUrl?: string trim بطول 1..2000 }، durationDays: أحد 1,3,7,14,30 }`. |
| `createPostSchema` — `blog` | `{ type:'blog', title: string trim بطول 1..120، coverUrl?: string trim max 2000، blocks: 1..200 من { kind:'paragraph', align?: 'left' أو 'center' أو 'right', spans: { text: string max 5000، bold?: boolean، italic?: boolean }[] } أو { kind:'image', url: string trim بطول 1..2000 } }`. |
| `postsPageQuerySchema` | `mode?: 'latest' أو 'featured'` (الافتراضي `'latest'`)، `cursorCreatedAt?: integer`، `cursorLikesCount?: integer`، `pageSize?: integer موجب max 100` (الافتراضي التشغيلي 20). |
| `cursorQuerySchema` | `cursor?: integer`، `pageSize?: integer موجب max 100` (الافتراضي التشغيلي 20). |
| `postLikersQuerySchema` | `max?: integer موجب max 100` (الافتراضي 10). |
| `myPostStatesQuerySchema` | `postIds` مطلوب string trim بطول 1 على الأقل (معرفات مفصولة بفواصل)، `pollPostIds?: string trim` (معرفات مفصولة بفواصل). |
| `votePollSchema` | `{ optionId: string trim بطول 1 على الأقل }`. |
| `addCommentSchema` | `{ text: string trim بطول 1..1000 }`. |
| `memberPostsParamsSchema` | `{ communityId: string trim بطول 1 على الأقل، userId: string trim بطول 1 على الأقل }`. |
| `memberPostsQuerySchema` | `{ cursor?: string trim، pageSize?: integer موجب max 100 }`؛ الافتراضي التشغيلي 20. يدعم المؤشر المركب `createdAt_id` أو الطابع الزمني الرقمي الموجب الصحيح؛ أي مؤشر غير صالح (نص تالف، عشري، لا نهائي، أو بصفر/سالب) يُرفض برمز 400 (`posts/invalid-input`). |

| `updateProfileSchema` | أي مجموعة من `{ username?: string trim بطول 1..50، aminoId?: string trim بطول 1..30، avatarUrl?: string trim max 2000، bannerUrl?: string trim max 2000، bio?: string trim max 500 }`. |
| `userIdsQuerySchema` | `?ids=` مطلوب string trim بطول 1 على الأقل؛ قائمة معرفات مفصولة بفواصل. |
| `aminoIdAvailableQuerySchema` | `?aminoId=` مطلوب string trim بطول 1 على الأقل. |
| `searchQuerySchema` | `{ tab: 'communities' أو 'users' أو 'chats' أو 'others'، q: string trim بطول 1..100 }`. |
| `updateNotificationsSchema` | `{ enabled: boolean }`. |
| `updateChatPermissionSchema` | `{ policy: 'all' أو 'following' أو 'off' }`. |

## المسارات الفعلية

الردود ذات الأجسام المحددة أدناه تصف ما يعيده المعالج أو نوع الخدمة الذي يعيده مباشرة. إذا كان المسار يعيد نتيجة خدمة بلا مخطط استجابة مستقل، تُذكر بنية النوع المعروفة؛ وإذا لم يحدد الكود الشكل بدقة، يشار لذلك صراحة. الحالة الافتراضية لمعالج Fastify هي `200` ما لم يضبط المسار حالة أخرى أو يعيد تحويلاً.

### الصحة والمصادقة

| # | الطريقة والمسار | المصادقة | الطلب | النجاح | أخطاء المجال | حد صارم |
|---:|---|---|---|---|---|---|
| 1 | `GET /health` | لا | لا شيء | `200 { ok: true }` | — | لا؛ مستثنى من الحد العام |
| 2 | `POST /auth/register` | لا | `registerSchema` | `200 { user: AppUser }`؛ `AppUser={uid,email,displayName,photoURL,authProvider}` | `400 auth/invalid-input`، `409 auth/email-already-in-use`، `409 auth/amino-id-generation-failed` | نعم |
| 3 | `POST /auth/login` | لا | `loginSchema` | `200 { user: AppUser }`؛ يضبط كوكيي الجلسة | `400 auth/invalid-input`، `401 auth/invalid-credentials` | نعم |
| 4 | `POST /auth/refresh` | لا؛ يتطلب refresh cookie | لا جسم؛ يقرأ `${SESSION_COOKIE_NAME}_refresh` | `200 { ok:true }` ويصدر كوكيي جلسة جديدين | `400 auth/missing-refresh-token`، `401 auth/invalid-refresh-token`، `401 auth/session-reuse-detected`، `401 auth/refresh-expired` | لا |
| 5 | `POST /auth/logout` | لا؛ بلا access cookie يظل صالحاً | لا جسم مطلوب | `200 { ok:true }` ويمسح كوكيي الجلسة | لا رمز مجال مصرح به في المعالج | لا |
| 6 | `GET /auth/me` | مطلوبة | لا | `200 { user: AppUser }` | `401 auth/missing-access-token`، `401 auth/invalid-access-token` | لا |
| 7 | `GET /auth/google/start` | لا | لا | `302` تحويل إلى Google، ويصدر `amino_oauth_state` | `400 auth/google-not-configured` | لا |
| 8 | `GET /auth/google/callback` | OAuth state cookie؛ ليست جلسة تطبيق | Query: `code` و`state` مطلوبان عملياً | `302` إلى `CORS_ORIGIN` مع كوكيي الجلسة | `401 auth/google-invalid-state`، `401 auth/google-email-unverified`، `409 auth/google-email-taken`، `409 auth/amino-id-generation-failed` | لا |
| 9 | `POST /auth/password-reset/request` | لا | `passwordResetRequestSchema` | `200 { ok:true }`؛ الرد موحد ولا يكشف وجود الحساب | `400 auth/invalid-input` | نعم |
| 10 | `POST /auth/password-reset/confirm` | لا | `passwordResetConfirmSchema` | `200 { ok:true }` | `400 auth/invalid-input`، `401 auth/invalid-reset-token` | نعم |
| 11 | `POST /auth/change-password` | مطلوبة | `changePasswordSchema` | `200 { ok:true }` | `400 auth/invalid-input`، `400 auth/no-password-set`، `401 auth/wrong-password` | نعم |
| 12 | `DELETE /auth/account` | مطلوبة | `deleteAccountSchema`؛ الجسم غائب يعامل `{}` | `200 { ok:true }`، يمسح كوكيي الجلسة؛ الخدمة تحذف في معاملة المنتديات المملوكة، الدردشات العامة التي يستضيفها المستخدم، والدردشات الخاصة التي يكون طرفاً فيها قبل حذف الحساب | `400 auth/invalid-input`، `400 auth/password-required`، `401 auth/wrong-password`، `403 auth/user-not-found` عند غياب صف المستخدم | نعم |
| 13 | `POST /auth/verify-password` | مطلوبة | `verifyPasswordSchema` | `200 { ok:true }` | `400 auth/invalid-input`، `400 auth/no-password-set`، `401 auth/wrong-password` | لا |

### المنتديات والعضويات

| # | الطريقة والمسار | المصادقة | الطلب | النجاح | أخطاء المجال | حد صارم |
|---:|---|---|---|---|---|---|
| 14 | `POST /communities` | مطلوبة | `createCommunitySchema` | `201 { community: CommunityResponse }`؛ الحقول: `id,name,nameLower,typeId,iconUrl,coverUrl,description,rules,membersCount,createdBy,createdAt,updatedAt,language,locale` | `400 communities/invalid-input` | لا |
| 15 | `GET /communities` | لا | لا | `200 { communities: CommunityResponse[] }` | — | لا |
| 16 | `GET /communities/search` | لا | `searchCommunitiesSchema` | `200 { communities: CommunityResponse[] }` | `400 communities/invalid-input` | لا |
| 17 | `GET /communities/:id` | لا | Path `id` | `200 { community: CommunityResponse }` | `404 communities/not-found` | لا |
| 18 | `GET /communities/:id/membership` | مطلوبة | Path `id` | `200 { membership: MembershipResponse أو null }`؛ عند وجودها: `communityId,role,joinedAt,xp,level,nickname,avatarUrl,bannerUrl,bio,popularity,followersCount,followingCount` | `401 auth/*` | لا |
| 19 | `POST /communities/:id/join` | مطلوبة | Path `id` | `200 { ok:true }` | `404 communities/not-found` | لا |
| 20 | `POST /communities/:id/leave` | مطلوبة | Path `id` | `200 { ok:true }` | `400 communities/owner-cannot-leave`، `404 communities/not-a-member` | لا |
| 21 | `POST /communities/:id/members/:userId/kick` | مطلوبة | Path `id,userId` | `200 { ok:true }` | `400 communities/cannot-kick-self`، `400 communities/cannot-kick-owner`، `403 communities/not-authorized`، `404 communities/not-a-member` | لا |
| 22 | `PATCH /communities/:id/profile` | مطلوبة | `communityProfileUpdateSchema` | `200 { ok:true }` | `400 communities/invalid-input`، `404 communities/not-a-member` | لا |
| 23 | `GET /communities/:id/members/leaders` | لا | Path `id` | `200 { leaders: {uid,role:'owner' أو 'curator'}[] }` | لا يصرح المعالج برمز خطأ للمورد غير الموجود؛ خطأ خادم غير متوقع ممكن | لا |
| 24 | `GET /communities/:id/members/new` | لا | `newMembersQuerySchema` | `200 { members: {uid,joinedAt}[] }` | `400 communities/invalid-input` | لا |
| 25 | `GET /communities/:id/members` | لا | `membersPageQuerySchema` | `200 { members:{uid,joinedAt}[], nextCursor:string أو null }` | `400 communities/invalid-input` | لا |
| 26 | `POST /communities/:id/members/:userId/follow` | مطلوبة | Path `id,userId` | `200 { ok:true }` | `400 communities/cannot-follow-self`، `404 communities/not-a-member` | لا |
| 27 | `POST /communities/:id/members/:userId/unfollow` | مطلوبة | Path `id,userId` | `200 { ok:true }`؛ العملية idempotent | لا توجد أخطاء مجال صريحة في التنفيذ | لا |
| 28 | `GET /communities/:id/members/:userId/is-following` | مطلوبة | Path `id,userId` | `200 { isFollowing:boolean }` | `401 auth/*` | لا |
| 29 | `GET /communities/:id/members/:userId/membership` | لا | Path `id,userId` | `200 { membership: MembershipResponse أو null }`؛ نفس حقول مسار عضوية المستخدم | — | لا |
| 30 | `GET /communities/:id/members/:userId/following` | لا | `followIdsQuerySchema` | `200 { userIds:string[] }`; عند عدم إرسال `limit` لا يقيّد التنفيذ عدد النتائج | `400 communities/invalid-input` | لا |
| 31 | `GET /communities/:id/members/:userId/followers` | لا | `followIdsQuerySchema` | `200 { userIds:string[] }`; عند عدم إرسال `limit` لا يقيّد التنفيذ عدد النتائج | `400 communities/invalid-input` | لا |
| 31أ | `GET /communities/:id/members/:userId/wall` | لا | Path `id,userId` + `wallQuerySchema` | `200 { comments:WallCommentResponse[], nextCursor:string أو null }`؛ عنصر التعليق `{ id, communityId, profileUserId, authorId, text, createdAt }` | `400 communities/invalid-input` | لا |
| 31ب | `POST /communities/:id/members/:userId/wall` | مطلوبة وعضو بالمنتدى | Path `id,userId` + `addWallCommentSchema` | `201 { comment: WallCommentResponse }` | `400 communities/invalid-input`، `403 communities/not-a-community-member`، `404 communities/member-not-found` | لا |
| 31ج | `DELETE /communities/:id/members/:userId/wall/:commentId` | مطلوبة؛ كاتب التعليق أو صاحب البروفايل | Path `id,userId,commentId` | `200 { ok:true }` | `400 communities/invalid-input`، `404 communities/comment-not-found`، `403 communities/not-authorized` | لا |
| 32 | `GET /me/communities` | مطلوبة | لا | `200 { communities: MyCommunityEntry[] }`؛ حقول عنصر الخدمة: غير محددة بالكامل هنا، إذ يعيد المعالج مدخلات الخدمة مباشرة | `401 auth/*` | لا |

| 33 | `GET /me/communities/stream` | مطلوبة | SSE؛ لا جسم | `200 text/event-stream`؛ حدث `initial` وبياناته مصفوفة `MyCommunityEntry[]`؛ الحدث اللاحق `communities:changed` وبياناته `{}`. لا يوجد حدث SSE باسم `message` تلقائي | `401 auth/*` قبل بدء التدفق | لا؛ معفى كمسار stream |

### الدردشة

| # | الطريقة والمسار | المصادقة | الطلب | النجاح | أخطاء المجال | حد صارم |
|---:|---|---|---|---|---|---|
| 34 | `POST /communities/:communityId/chats` | مطلوبة | `createChatSchema` | `201 { chat: ChatResponse }` | `400 chat/invalid-input`، `403 chat/not-a-community-member` | لا |
| 35 | `GET /communities/:communityId/chats` | لا | `publicChatsPageQuerySchema` | `200 { chats:ChatResponse[], nextCursor:number أو null }` | `400 chat/invalid-input` | لا |
| 36 | `GET /chats/:chatId` | اختيارية؛ العامة تقرأ بلا جلسة، الخاصة تتطلب أن يكون القارئ طرفاً/عضواً | Path `chatId` | `200 { chat: ChatResponse }`؛ حقول `id,communityId,type,name,bio,coverUrl,iconUrl,createdBy,createdAt,lastMessageAt,lastMessageText,membersCount` وحقول اختيارية `participants,status,hostId` | `404 chat/not-found` للمورد الغائب أو غير المسموح له قراءة الخاص | لا |
| 37 | `PATCH /chats/:chatId` | مطلوبة | `updateChatSchema` | `200 { ok:true }` | `400 chat/invalid-input`، `404 chat/not-found`، `403 chat/not-host` | لا |
| 38 | `DELETE /chats/:chatId` | مطلوبة | Path `chatId` | `200 { ok:true }` | `404 chat/not-found`، `403 chat/not-host` | لا |
| 39 | `POST /chats/:chatId/join` | مطلوبة | Path `chatId` | `200 { ok:true }`؛ العملية idempotent | `404 chat/not-found`، `403 chat/not-a-community-member`، `403 chat/banned` | لا |
| 40 | `POST /chats/:chatId/leave` | مطلوبة | Path `chatId` | `200 { ok:true }`؛ العملية idempotent حتى لو لم يكن عضواً | لا يرمي خدمة المسار أخطاء مجال مصرحاً بها | لا |
| 41 | `POST /chats/:chatId/messages` | مطلوبة | `sendMessageSchema` | `201 { message: ChatMessageResponse }`؛ `id,type,kind,senderId,text,createdAt` وحقول وسائط/رد اختيارية | `400 chat/invalid-input`، `404 chat/not-found`، `403 chat/not-a-member` | لا |
| 42 | `POST /chats/:chatId/messages/image` | مطلوبة | `sendMediaMessageSchema`؛ `durationSec` مقبول اختيارياً لكن لا يلزم للصورة | `201 { message: ChatMessageResponse }` | `400 chat/invalid-input`، `404 chat/not-found`، `403 chat/not-a-member` | لا |
| 43 | `POST /chats/:chatId/messages/audio` | مطلوبة | `sendMediaMessageSchema`؛ `durationSec` اختياري بالمخطط، وليس إلزامياً للمسار | `201 { message: ChatMessageResponse }` | `400 chat/invalid-input`، `404 chat/not-found`، `403 chat/not-a-member` | لا |
| 44 | `DELETE /chats/:chatId/messages/:messageId` | مطلوبة | Path `chatId,messageId` | `200 { ok:true }` | `404 chat/message-not-found`، `403 chat/not-message-owner` | لا |
| 45 | `GET /chats/:chatId/messages/older` | مطلوبة | `olderMessagesQuerySchema` | `200 { messages: ChatMessageResponse[] }` | `400 chat/invalid-input`، `404 chat/not-found`، `403 chat/not-a-member` أو `chat/not-a-community-member` | لا |
| 46 | `GET /chats/:chatId/messages/stream` | مطلوبة، وعضوية/إذن القراءة يتحقق قبل بدء SSE | SSE؛ لا جسم | `200 text/event-stream`؛ `initial` بياناته مصفوفة آخر 50 `ChatMessageResponse`، `message:new` بياناته `ChatMessageResponse`، `message:deleted` بياناته `{ id:string }` | `401 auth/*`، `404 chat/not-found`، `403 chat/not-a-member` أو `chat/not-a-community-member` | لا؛ معفى كمسار stream |
| 47 | `POST /communities/:communityId/private-chats` | مطلوبة | `createPrivateChatSchema` | `201 { chat: ChatResponse }` | `400 chat/invalid-input`، `400 chat/cannot-message-self`، `403 chat/not-a-community-member` أو `chat/request-not-allowed` | لا |
| 48 | `POST /chats/:chatId/accept-request` | مطلوبة | Path `chatId` | `200 { ok:true }` | `404 chat/not-found`، `400 chat/not-pending`، `403 chat/cannot-accept-own-request`، `401 chat/not-a-participant` | لا |
| 49 | `POST /chats/:chatId/leave-with-notice` | مطلوبة | `leaveWithNoticeSchema` | `200 { ok:true }` | `400 chat/invalid-input`، `404 chat/not-found`، `403 chat/not-a-member` | لا |
| 50 | `GET /chats/:chatId/membership` | مطلوبة | Path `chatId` | `200 { membership: ChatMemberResponse أو null }`؛ `uid,joinedAt,pinned,backgroundUrl,isCoHost,coHostInvitePending` | لا يرمي المسار خطأ إذا لم توجد العضوية؛ يعيد `membership:null` | لا |
| 51 | `PATCH /chats/:chatId/membership` | مطلوبة | `updateChatMembershipSchema` | `200 { ok:true }` | `400 chat/invalid-input`، `404 chat/not-a-member` | لا |
| 52 | `GET /chats/:chatId/members/preview` | اختيارية؛ يلزم إذن القراءة للدردشة الخاصة | Path `chatId` | `200 { members: ChatMemberResponse[] }`؛ الحقول المعادة للمعاينة `uid,joinedAt,isCoHost` فقط؛ الحد الأقصى 8 | `404 chat/not-found` لغير الطرف في الخاص | لا |
| 53 | `GET /chats/:chatId/members` | اختيارية؛ يلزم إذن القراءة للدردشة الخاصة | `chatMembersPageQuerySchema` | `200 { members:ChatMemberResponse[], nextCursor:number أو null }`؛ حقول العضو `uid,joinedAt,isCoHost,coHostInvitePending` | `404 chat/not-found` لغير الطرف في الخاص، `400 chat/invalid-input` | لا |
| 54 | `GET /communities/:communityId/my-chats` | مطلوبة | Path `communityId` | `200 { chats:ChatResponse[], pinnedChatIds:string[] }` | `401 auth/*` | لا |
| 55 | `POST /chats/:chatId/host` | مطلوبة | `setChatHostSchema` | `200 { ok:true }` | `400 chat/not-public`، `404 chat/not-found`، `403 chat/not-authorized` | لا |
| 56 | `POST /chats/:chatId/claim-ownership` | مطلوبة | Path `chatId` | `200 { ok:true }` | `400 chat/not-public`، `404 chat/not-found`، `403 chat/not-a-community-member` أو `chat/not-authorized` | لا |
| 57 | `POST /chats/:chatId/co-hosts/:userId/invite` | مطلوبة | Path `chatId,userId` | `200 { ok:true }` | `400 chat/not-public`، `404 chat/not-found` أو `chat/target-not-a-member`، `403 chat/not-host` | لا |
| 58 | `POST /chats/:chatId/co-hosts/accept` | مطلوبة | Path `chatId` | `200 { ok:true }` | `404 chat/not-found` أو `chat/not-a-member`، `400 chat/no-pending-invite` | لا |
| 59 | `POST /chats/:chatId/co-hosts/decline` | مطلوبة | Path `chatId` | `200 { ok:true }` | `400 chat/not-public`، `404 chat/not-found` | لا |
| 60 | `DELETE /chats/:chatId/co-hosts/:userId` | مطلوبة | Path `chatId,userId` | `200 { ok:true }` | `400 chat/not-public`، `404 chat/not-found`، `403 chat/not-host` | لا |
| 61 | `POST /chats/:chatId/members/:userId/kick` | مطلوبة | Path `chatId,userId` | `200 { ok:true }` | `400 chat/not-public`، `404 chat/not-found`، `400 chat/cannot-moderate-self`، `403 chat/not-authorized`، `403 chat/cannot-target-host` أو `chat/cannot-target-cohost` | لا |
| 62 | `POST /chats/:chatId/members/:userId/ban` | مطلوبة | `banMemberSchema` | `200 { ok:true }` | `400 chat/invalid-input`، `400 chat/invalid-ban-duration`، `400 chat/not-public`، `404 chat/not-found`، `400 chat/cannot-moderate-self`، `403 chat/not-authorized`، `403 chat/cannot-target-host` أو `chat/cannot-target-cohost` | لا |
| 63 | `GET /chats/:chatId/members/:userId/ban` | مطلوبة | Path `chatId,userId` | `200 { ban: {uid,bannedBy,bannedAt,bannedUntil} أو null }` | لا يتحقق المسار من وجود الدردشة أو صلاحية المضيف؛ قد يعيد `ban:null` | لا |

### الحضور والمنشورات

| # | الطريقة والمسار | المصادقة | الطلب | النجاح | أخطاء المجال | حد صارم |
|---:|---|---|---|---|---|---|
| 64 | `POST /communities/:communityId/presence/heartbeat` | مطلوبة | Path `communityId`؛ لا جسم | `200 { ok:true }` | `403 presence/not-a-community-member` | لا |
| 65 | `DELETE /communities/:communityId/presence` | مطلوبة | Path `communityId`؛ لا جسم | `200 { ok:true }`؛ الحذف best-effort ولا يرمي خطأ خدمة | `401 auth/*` | لا |
| 66 | `GET /communities/:communityId/presence/online` | مطلوبة وعضو بالمنتدى | Path `communityId` | `200 { userIds:string[] }`؛ نشاط آخر دقيقتين | `403 presence/not-a-community-member` | لا |
| 67 | `POST /communities/:communityId/posts` | مطلوبة وعضو بالمنتدى | `createPostSchema`، إحدى صيغ `image/question/poll/blog` أعلاه | `201 { post: PostResponse }`؛ `id,communityId,type,authorId,createdAt,likesCount,commentsCount,title,description,imageUrls,options,optionVotes,votesTotal,blocks` مع `bgColorKey,endsAt,coverUrl` اختيارية | `400 posts/invalid-input`، `403 posts/not-a-community-member` | لا |
| 68 | `GET /communities/:communityId/posts` | لا | `postsPageQuerySchema` | `200 { posts:PostResponse[], nextCursor:{createdAt:number,likesCount?:number} أو null }`؛ `likesCount` موجود عند `mode='featured'` فقط | `400 posts/invalid-input` | لا |
| 68أ | `GET /communities/:communityId/members/:userId/posts` | لا | Path `communityId,userId` + `memberPostsQuerySchema` | `200 { posts:PostResponse[], nextCursor:string أو null }`؛ منشورات العضو مرتبة بـ `(createdAt, id)` | `400 posts/invalid-input` | لا |
| 69 | `GET /posts/:postId` | لا | Path `postId` | `200 { post: PostResponse }` | `404 posts/not-found` | لا |

| 70 | `DELETE /posts/:postId` | مطلوبة؛ المالك أو قائد المنتدى | Path `postId` | `200 { ok:true }` | `404 posts/not-found`، `403 posts/not-authorized` | لا |
| 71 | `POST /posts/:postId/like` | مطلوبة | Path `postId` | `200 { ok:true }` | `404 posts/not-found` | لا |
| 72 | `POST /posts/:postId/unlike` | مطلوبة | Path `postId` | `200 { ok:true }` | `404 posts/not-found` | لا |
| 73 | `GET /posts/:postId/likers` | لا | `postLikersQuerySchema` | `200 { userIds:string[] }` | `400 posts/invalid-input` | لا |
| 74 | `POST /posts/:postId/save` | مطلوبة | Path `postId` | `200 { ok:true }` | `404 posts/not-found` | لا |
| 75 | `POST /posts/:postId/unsave` | مطلوبة | Path `postId` | `200 { ok:true }` | `404 posts/not-found` | لا |
| 76 | `GET /me/post-states` | مطلوبة | `myPostStatesQuerySchema` | `200 { likedIds:string[], savedIds:string[], votes:Record<postId,optionId> }` | `400 posts/invalid-input` | لا |
| 77 | `POST /posts/:postId/vote` | مطلوبة | `votePollSchema` | `200 { ok:true }` | `400 posts/invalid-input`، `404 posts/not-found`، `400 posts/not-a-poll`، `400 posts/poll-closed`، `400 posts/invalid-option`، `400 posts/already-voted` | لا |
| 78 | `GET /communities/:communityId/saved-posts` | مطلوبة | `cursorQuerySchema` | `200 { posts:PostResponse[], nextCursor:number أو null }` | `400 posts/invalid-input` | لا |
| 79 | `GET /posts/:postId/comments` | لا | `cursorQuerySchema` | `200 { comments:CommentResponse[], nextCursor:number أو null }`؛ comment=`id,postId,authorId,text,createdAt` | `400 posts/invalid-input`؛ لا يتحقق التنفيذ من وجود المنشور، فيعيد صفحة فارغة للمعرف الذي لا يطابق منشوراً | لا |
| 80 | `POST /posts/:postId/comments` | مطلوبة | `addCommentSchema` | `201 { comment: CommentResponse }` | `400 posts/invalid-input`، `404 posts/not-found`، `403 posts/not-a-community-member` | لا |
| 81 | `DELETE /posts/:postId/comments/:commentId` | مطلوبة؛ المؤلف أو قائد المنتدى | Path `postId,commentId` | `200 { ok:true }` | `404 posts/not-found`، `404 posts/comment-not-found`، `403 posts/not-authorized` | لا |

### البحث والملف الشخصي والإعدادات

| # | الطريقة والمسار | المصادقة | الطلب | النجاح | أخطاء المجال | حد صارم |
|---:|---|---|---|---|---|---|
| 82 | `GET /search` | لا | `searchQuerySchema` | `200 { results: SearchResultItem[] }`؛ العنصر: `id,type,title,subtitle`، و`extraInfo,description,photoURL,bgColor,badgeColor,badgeBorder` اختيارية؛ `chats` و`others` يعيدان مصفوفة فارغة حالياً | `400 search/invalid-input` | لا |
| 83 | `GET /me/profile` | مطلوبة | لا | `200 { profile: MyProfile }`؛ `id,username,aminoId,avatarUrl,bannerUrl,bio,level,xp,lastDailyXpDate,coins,stats:{followersCount,followingCount},createdAt,updatedAt` | `401 auth/*` | لا |
| 84 | `PATCH /me/profile` | مطلوبة | `updateProfileSchema` | `200 { ok:true }` | `400 profile/invalid-input`، `400 profile/invalid-amino-id`، `409 profile/amino-id-taken` | لا |
| 85 | `POST /me/xp/daily-login` | مطلوبة | لا | `200 { awarded:boolean, xpAwarded:number, newXp:number, newLevel:number }` | `401 auth/*` | لا |
| 86 | `GET /me/profile/amino-id-available` | مطلوبة | `aminoIdAvailableQuerySchema` | `200 { taken:boolean }` | `400 profile/invalid-input` | لا |
| 87 | `GET /users` | لا | `userIdsQuerySchema` | `200 { profiles: PublicUserProfile[] }`؛ كل عنصر `uid` ومعه اختيارياً `username,displayName,avatarUrl,bio,level,xp` | `400 profile/invalid-input` | لا |
| 88 | `GET /users/:id` | لا | Path `id` | `200 { profile: PublicUserProfile }` | `404 profile/not-found` | لا |
| 89 | `GET /users/:id/followers` | لا | Path `id` | `200 { userIds:string[] }`؛ حد الخدمة الافتراضي 50 | لا يتحقق التنفيذ من وجود المستخدم؛ يعيد مصفوفة فارغة إن لم توجد علاقات | لا |
| 90 | `GET /users/:id/following` | لا | Path `id` | `200 { userIds:string[] }`؛ حد الخدمة الافتراضي 50 | لا يتحقق التنفيذ من وجود المستخدم؛ يعيد مصفوفة فارغة إن لم توجد علاقات | لا |
| 91 | `POST /users/:id/follow` | مطلوبة | Path `id` | `200 { ok:true }` | `400 profile/cannot-follow-self`، `404 profile/user-not-found`، وقد يرد `403 profile/user-not-found` بحسب تحقق الخدمة | لا |
| 92 | `POST /users/:id/unfollow` | مطلوبة | Path `id` | `200 { ok:true }`؛ العملية idempotent | لا توجد أخطاء مجال صريحة في التنفيذ | لا |
| 93 | `GET /users/:id/is-following` | مطلوبة | Path `id` | `200 { isFollowing:boolean }` | لا يتحقق التنفيذ من وجود الطرف المتابَع؛ يعيد `false` عند غياب علاقة متابعة | لا |
| 94 | `GET /me/settings` | مطلوبة | لا | `200 { settings:{ notificationsEnabled:boolean, chatRequestPolicy:'all' أو 'following' أو 'off', blockedUsers:string[] } }` | `403 settings/user-not-found` | لا |
| 95 | `PATCH /me/settings/notifications` | مطلوبة | `updateNotificationsSchema` | `200 { ok:true }` | `400 settings/invalid-input`، `403 settings/user-not-found` | لا |
| 96 | `PATCH /me/settings/chat-permission` | مطلوبة | `updateChatPermissionSchema` | `200 { ok:true }` | `400 settings/invalid-input`، `403 settings/user-not-found` | لا |
| 97 | `DELETE /me/settings/blocked-users/:userId` | مطلوبة | Path `userId` | `200 { ok:true }` | `403 settings/user-not-found` | لا |

## ملاحظات على الردود والحدود

- ردود `GET /communities/:id/members/leaders`, `GET /me/communities`, و`GET /chats/:chatId/members/:userId/ban` تمرر نتائج خدمة لا يعرّف المعالج لها مخطط استجابة مستقلّاً؛ لا أضيف حقولاً غير مثبتة. حقول الأنواع المعروفة مذكورة في الجدول، و`ActiveBan` أو تفاصيل `MyCommunityEntry` الكاملة غير محددة بدقة في عقد route.
- `GET /communities/:communityId/posts` يمرر نتيجة `getPostsPage` مباشرة؛ شكل عناصر `PostResponse` موثق، ويحدد التنفيذ `nextCursor` كقيمة مركبة للترتيب لا كحقل schema منفصل. لا يوجد في المعالج serialization schema آخر.
- مسارات `GET /users/:id/followers` و`following` تستدعي وظائف قديمة التسمية للمجموعة داخل `profile/service.ts`، لكنها تستعلم جدول المتابعة العام؛ الرد يظل `{userIds}`.
- أحداث SSE ترسل بصيغة SSE القياسية `event: <name>` ثم `data: <JSON>`. يبدأ الاتصال بسطر إعادة محاولة `retry: 2000`، وتُرسل نبضة تعليق `: ping` كل 25 ثانية؛ النبضة ليست حدثاً مسمى. لا يوجد `Last-Event-ID` أو استئناف جزئي.
- المسارات الفعلية المحسوبة هنا هي تسجيلات `app.get/post/patch/put/delete` في `src/server.ts` و`src/modules/*/routes.ts`؛ لا يشمل العدد خيارات HTTP أو مسارات ثابتة يقدمها middleware.
