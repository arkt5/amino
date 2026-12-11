# تدقيق عقود طلبات الواجهة والباكند

## الملخص

| المقياس | العدد |
|---|---:|
| نقاط الاستدعاء المفحوصة (`apiFetch` و`subscribeSSE`) | 95 |
| نداءات `apiFetch` | 92 |
| اشتراكات `subscribeSSE` | 3 |
| تعارضات محتملة | 7 |
| تعارضات مؤكدة | 0 |
| نقاط استدعاء بلا تعارض ضمن الفئات المطلوبة | 87 |
| تعارضات في الحقول المطلوبة الغائبة (الفئة 2) | 0 |
| تعارضات enum (الفئة 4) | 0 |
| اختلافات حقول الاستجابة (الفئة 5) | 0 |

أمر العدّ والناتج الفعلي:

```text
$ grep -RhoE 'apiFetch(<|[[:space:]]*\()' src/core/services src/features/*/services | wc -l
92
$ grep -RhoE 'subscribeSSE[[:space:]]*\(' src/core/services src/features/*/services | wc -l
3
```

كل النتائج أدناه **محتملة** لأنها تعتمد على قيمة يدخلها المستخدم أو على توفر بيانات ملف المرسل. لم أجد تعارضاً مؤكداً وفق تعريف اليقين المطلوب.

## نقاط التعارض

| النقطة (الطريقة والمسار) | موضع الواجهة (ملف:سطر) | موضع الباكند (ملف:سطر) | وصف التعارض | الفئة (1-5) | اليقين | الخطورة | الجهة الأنسب للإصلاح ولماذا |
|---|---|---|---|---:|---|---|---|
| `POST /auth/register` — `username` | `src/features/auth/components/RegisterForm.tsx:80-84` (حقل الاسم بلا `maxLength`) → `:18,24` (لا يتحقق إلا من أن الاسم غير فارغ ثم يرسل `register`) → `src/features/auth/hooks/useAuth.ts:26-30` → `src/core/services/authService.ts:49` | `backend/src/modules/auth/schema.ts:6` (`username` أقصاه 30)؛ `backend/src/modules/auth/routes.ts:72-78` | الواجهة لا تحدّ طول اسم التسجيل، بينما المخطط يرفض أكثر من 30 حرفاً؛ إدخال أطول يصل للباكند ثم يُرفض. | 3 | محتمل: يعتمد على إدخال أكثر من 30 حرفاً | متوسط | الواجهة؛ حدّ الحقل/التحقق قبل الإرسال يطابق العقد ويمنع طلباً مرفوضاً. |
| `POST /auth/register` — `password` | `src/features/auth/components/RegisterForm.tsx:18,24,103-106` (تسمح صلاحية النموذج من 6 أحرف، ولا حدّ أقصى للحقل) → `src/features/auth/hooks/useAuth.ts:26-30` → `src/core/services/authService.ts:49` | `backend/src/modules/auth/schema.ts:5` (`min(8).max(200)`)؛ `backend/src/modules/auth/routes.ts:72-78` | طول 6 أو 7 أحرف يمرّ من شرط الواجهة ويرفضه المخطط؛ كما يمكن إدخال أكثر من 200 حرف لعدم وجود حدّ أقصى في الحقل. | 1، 3 | محتمل: يعتمد على طول كلمة المرور المدخلة | متوسط | الواجهة؛ تحققها وحدّ الحقل يجب أن يعكسا المجال المقبول في المخطط. |
| `POST /auth/change-password` — `newPassword` | `src/features/settings/components/ChangePasswordPage.tsx:38-45` (يسمح من 6 أحرف ثم يرسل)؛ الحقل `:129-133` بلا `maxLength` → `src/core/services/authService.ts:143` | `backend/src/modules/auth/schema.ts:25` (`min(8).max(200)`)؛ `backend/src/modules/auth/routes.ts:163-168` | كلمة مرور جديدة بطول 6 أو 7 أحرف يسمح بها تحقق الواجهة ثم يرفضها الباكند؛ كما لا يمنع الحقل قيمة تتجاوز 200 حرفاً. | 1، 3 | محتمل: يعتمد على طول كلمة المرور المدخلة | متوسط | الواجهة؛ توحيد الحد الأدنى والأقصى يمنع رفض طلب تغيير كلمة المرور. |
| `PATCH /me/profile` — `username` | `src/features/profile/components/EditProfilePage.tsx:192-204` (`maxLength={50}`) → `src/features/profile/hooks/useEditProfile.ts:152-155,173-175` → `src/features/profile/services/profileService.ts:31-35` | `backend/src/modules/profile/schema.ts:4` (`max(30)`)؛ `backend/src/modules/profile/routes.ts:20-30` | حقل الاسم الظاهر يسمح بـ31–50 حرفاً، لكن عملية الحفظ ترسل `username` نفسه والمخطط يرفض ما يزيد على 30. | 3 | محتمل: يعتمد على إدخال أكثر من 30 حرفاً | متوسط | الواجهة؛ الحدّ الظاهر للمستخدم أكبر من عقد التحديث. |
| `GET /search` — `q` | `src/features/search/components/SearchPage.tsx:86-91` (حقل بلا `maxLength`) → `src/features/search/hooks/useSearch.ts:35-40` → `src/features/search/services/searchService.ts:18-25` | `backend/src/modules/search/schema.ts:3-6` (`q` أقصاه 100)؛ `backend/src/modules/search/routes.ts:7-11` | البحث يرسل النص بعد `trim` و`encodeURIComponent` من دون سقف في الواجهة؛ استعلام أطول من 100 حرف يرفضه المخطط. | 3 | محتمل: يعتمد على طول الاستعلام | منخفض | الواجهة؛ وضع حدّ إدخال مطابق للمخطط يمنع فشل البحث. |
| `GET /communities/search` — `q` | `src/core/services/globalCommunitiesService.ts:105-111`؛ لم يُعثر على مستدعٍ من مكوّن أو hook في البحث عن `searchCommunities(` | `backend/src/modules/communities/schema.ts:16-18` (`q` أقصاه 100)؛ `backend/src/modules/communities/routes.ts:43-49` | دالة الخدمة لا تقيّد طول `queryText` قبل إرسال `q`، بينما المخطط يرفض أكثر من 100 حرف. لم يُعثر على مسار واجهة حالي يستدعي هذه الدالة، لذا فهذا تعارض كامن إذا استُخدمت. | 3 | محتمل: يعتمد على استدعاء الدالة وطول الاستعلام | منخفض | الواجهة/مستهلك الخدمة؛ لا يوجد مكوّن أو hook حالي لضبطه، لذا يلزم حدّ عند وصلها بواجهة. |
| `POST /chats/:chatId/messages`, `POST /chats/:chatId/messages/image`, `POST /chats/:chatId/messages/audio` — `replyTo.senderName` | `src/features/chat/components/ChatRoomPage.tsx:601` → `src/features/chat/hooks/useChatRoom.ts:244-261` (`profiles.get(...)?.displayName || ...?.username || ''`) → `src/features/chat/services/chatService.ts:222-232,235-248,251-263` (تُرسل `replyTo` في الطلبات الثلاثة) | `backend/src/modules/chat/schema.ts:19-24` (`replyTo` اختياري، لكن `senderName` عند وجوده يفرض `.trim().min(1)`)؛ `backend/src/modules/chat/routes.ts:109-138` | عند الرد على رسالة لم يُحمّل ملف مرسلها أو لا يحتوي اسماً، يبني الهوك `senderName: ''` ويرسله ضمن `replyTo`؛ يرفضه المخطط بدلاً من قبول الرسالة. | 1 | محتمل: يعتمد على توفر `displayName` أو `username` في الخريطة | متوسط | الواجهة؛ ينبغي ألا تُرسل قيمة فارغة لحقل يفرض الباكند ألا يكون فارغاً. |

## نقاط فُحصت ولم يظهر فيها تعارض

الأسماء التالية تشير إلى نقاط الاستدعاء التي فُحصت ولم يظهر فيها تعارض ضمن الفئات الخمس. يتضمن العدّ تكرار استدعائي جلب `/me/communities` كلٌّ ضمن مستمعه، واشتراكات SSE الثلاث.

- `authService`: `loginWithEmail`, `subscribeToAuthState`, `reauthenticateCurrentUser`, `sendPasswordReset`, `confirmPasswordReset`, `deleteAccount`, `logout`.
- `globalCommunitiesService`: `getAllCommunities`, `getCommunityById`.
- `presenceService`: `writeHeartbeat`, `clearPresence`, `getOnlineUserIds`.
- `communityXpService`: `getCommunityMembership`, `updateCommunityProfile`, `followCommunityMember`, `unfollowCommunityMember`, `getCommunityFollowingIds`, `getCommunityFollowersIds`, `checkIsFollowingCommunityMember`.
- `userProfileService`: `subscribeToUserDoc`, `getPublicUserProfile`, `getUserFollowersIds`, `getUserFollowingIds`, `getPublicUserProfiles`.
- `xpService`: `claimDailyLoginXp`.
- `permissionsService`: `getUserRole`.
- `chatService`: `createPublicChat`, `createPrivateChat`, `getPublicChatsPage`, `joinChat`, `leaveChat`, `getChat`, `getMembership`, `updateMembership`, `acceptChatRequest`, `subscribeToMessages`, `getOlderMessages`, `updateChat`, `deleteChat`, `getMembersPreview`, `getMembersPage`, `deleteMessage`, `getMyChatsInCommunity`, `leavePrivateChatWithNotice`, `setChatHost`, `claimOwnership`, `inviteCoHost`, `acceptCoHostInvite`, `declineCoHostInvite`, `removeCoHost`, `kickMember`, `banMember`, `getActiveBan`.
- `communitiesService`: `createCommunity`, `joinCommunity`, `leaveCommunity`, جلب `/me/communities` داخل `listenToUserMemberships`, `listenToUserCommunities`, `listenToUserMemberships` (SSE), `listenToUserCommunities` (SSE).
- `communityMembersService`: `getCommunityLeaders`, `getNewMembers`, `getMembersPage`.
- `postService`: `createPost`, `getPost`, `getPostsPage`, `deletePost`, `likePost`, `unlikePost`, `getPostLikers`, `savePost`, `unsavePost`, `getMyPostStates`, `votePoll`, `getSavedPostsPage`, `getCommentsPage`, `addComment`, `deleteComment`.
- `profileService`: `isAminoIdTaken`, `getUserProfile`, `followUser`, `unfollowUser`, `checkIfFollowing`.
- `settingsService`: `getUserSettings`, `updateNotifications`, `updateChatPermission`, `unblockUser`.

لم يظهر اختلاف في الحقول التي تقرؤها محولات/أنواع الاستجابة بين الخدمات والردود المقابلة في وحدات الباكند التي فُحصت. كما طابقت قيم enum المقروءة، وحقول الطلب الإلزامية المرسلة، وحدود الحقول التي لها تحقق واجهة صريح، باستثناء النقاط المدرجة أعلاه.
