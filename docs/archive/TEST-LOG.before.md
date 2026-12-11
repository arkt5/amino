# سجل اختبار API Smoke

- وقت التشغيل: 2026-10-08T05:44:09.524Z
- الخادم: http://localhost:8082
- عدد الطلبات/الفحوص: 375
- نجح: 373 | فشل: 0 | لم يُنفَّذ: 2
- بيانات الدخول لا تُسجَّل. أُنشئت حسابات اختبار بأسماء فريدة، وتُركت بيانات الاختبار كما هي.

| الميزة | الطلب (الطريقة والمسار) | المتوقع | الفعلي (الحالة وجزء من الرد) | النتيجة (نجح / فشل / لم يُنفَّذ) | ملاحظة |
|---|---|---|---|---|---|
| تشغيل الخادم | GET /health | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | POST /auth/register | 200 | 200 {"user":{"uid":"BhN1QTmCmu4maYZYV6aU","displayName":"smoke-730b3f9fc4af40fd-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | POST /auth/register | 200 | 200 {"user":{"uid":"H50JNOLFoVVQu1MteLDv","displayName":"smoke-730b3f9fc4af40fd-b","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | POST /auth/register | 400 | 400 {"error":{"code":"auth/invalid-input","message":"Invalid email"}} | نجح | مدخل غير صالح |
| المصادقة | POST /auth/login | 200 | 200 {"user":{"uid":"BhN1QTmCmu4maYZYV6aU","displayName":"smoke-730b3f9fc4af40fd-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | POST /auth/login | 401 | 401 {"error":{"code":"auth/invalid-credentials","message":"Invalid email or password"}} | نجح | كلمة مرور خاطئة |
| المصادقة | GET /auth/me | 200 | 200 {"user":{"uid":"BhN1QTmCmu4maYZYV6aU","displayName":"smoke-730b3f9fc4af40fd-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | GET /auth/me | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | بلا كوكي جلسة |
| المصادقة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | POST /auth/refresh | 400 | 400 {"error":{"code":"auth/missing-refresh-token","message":"Missing refresh token"}} | نجح | بلا refresh cookie |
| المصادقة | POST /auth/password-reset/request | 200 | 200 {"ok":true} | نجح | عنوان تجريبي غير مسجل؛ لا يُرسل بريد |
| المصادقة | POST /auth/password-reset/request | 400 | 400 {"error":{"code":"auth/invalid-input","message":"Invalid email"}} | نجح |  |
| المصادقة | POST /auth/password-reset/confirm | 400 or 401 | 401 {"error":{"code":"auth/invalid-reset-token","message":"This reset link is invalid or has expired"}} | نجح | لا يوجد reset token صالح للاختبار |
| المصادقة | POST /auth/change-password | 401 | 401 {"error":{"code":"auth/wrong-password","message":"Current password is incorrect"}} | نجح |  |
| المصادقة | POST /auth/verify-password | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | POST /auth/verify-password | 401 | 401 {"error":{"code":"auth/wrong-password","message":"Password is incorrect"}} | نجح |  |
| المصادقة | GET /auth/google/start | 400 | 400 {"error":{"code":"auth/google-not-configured","message":"Google OAuth is not configured on this server"}} | نجح | OAuth غير مضبوط على الخادم (auth/google-not-configured) |
| المصادقة | GET /auth/google/start وGET /auth/google/callback | OAuth redirect/callback ناجح | لم يُنفَّذ | لم يُنفَّذ | الخادم أعاد auth/google-not-configured؛ لم يُستخدم اعتماد Google خارجي. |
| المصادقة | POST /auth/password-reset/confirm | تأكيد reset token صالح | لم يُنفَّذ | لم يُنفَّذ | لا يمكن الحصول على token من API ولا يوجد مسار بريد تجريبي مهيأ. |
| المصادقة | GET /auth/google/callback?state=invalid&code=invalid | 401 | 401 {"error":{"code":"auth/google-invalid-state","message":"Invalid or expired OAuth state"}} | نجح | OAuth provider غير مستدعًى؛ state غير صالح |
| الملف الشخصي | GET /me/profile | 200 | 200 {"profile":{"id":"BhN1QTmCmu4maYZYV6aU","username":"smoke-730b3f9fc4af40fd-a","aminoId":"smoke730b3f9fc4_omrrp","avatarUrl":"","bannerUrl":"","bio":"","level":1,"xp":0}} | نجح |  |
| الملف الشخصي | GET /me/profile | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الملف الشخصي | PATCH /me/profile | 200 | 200 {"ok":true} | نجح |  |
| الملف الشخصي | PATCH /me/profile | 400 | 400 {"error":{"code":"profile/invalid-input","message":"String must contain at least 1 character(s)"}} | نجح |  |
| الملف الشخصي وXP | POST /me/xp/daily-login | 200 | 200 {"awarded":true,"xpAwarded":12,"newXp":12,"newLevel":1} | نجح |  |
| الملف الشخصي وXP | POST /me/xp/daily-login | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الملف الشخصي | GET /me/profile/amino-id-available?aminoId=smoke-730b3f9fc4af40fd | 200 | 200 {"taken":false} | نجح |  |
| الملف الشخصي | GET /me/profile/amino-id-available | 400 | 400 {"error":{"code":"profile/invalid-input","message":"Required"}} | نجح |  |
| الملف الشخصي | GET /users?ids=BhN1QTmCmu4maYZYV6aU%2CH50JNOLFoVVQu1MteLDv | 200 | 200 {"profiles":[{"uid":"BhN1QTmCmu4maYZYV6aU","username":"smoke-730b3f9fc4af40fd-a","displayName":"smoke-730b3f9fc4af40fd-a","bio":"smoke-730b3f9fc4af40fd","level":1,"xp":12},{"uid":"H50JNOLFoVVQu1MteLDv","username":"smoke- | نجح |  |
| الملف الشخصي | GET /users | 400 | 400 {"error":{"code":"profile/invalid-input","message":"Required"}} | نجح |  |
| الملف الشخصي | GET /users/H50JNOLFoVVQu1MteLDv | 200 | 200 {"profile":{"uid":"H50JNOLFoVVQu1MteLDv","username":"smoke-730b3f9fc4af40fd-b","displayName":"smoke-730b3f9fc4af40fd-b","level":1,"xp":0}} | نجح |  |
| الملف الشخصي | GET /users/730b3f9fc4af40fd-missing | 404 | 404 {"error":{"code":"profile/not-found","message":"User not found"}} | نجح |  |
| المتابعة | GET /users/BhN1QTmCmu4maYZYV6aU/followers | 200 | 200 {"userIds":[]} | نجح |  |
| المتابعة | GET /users/BhN1QTmCmu4maYZYV6aU/following | 200 | 200 {"userIds":[]} | نجح |  |
| المتابعة | POST /users/H50JNOLFoVVQu1MteLDv/follow | 200 | 200 {"ok":true} | نجح |  |
| المتابعة | GET /users/H50JNOLFoVVQu1MteLDv/is-following | 200 | 200 {"isFollowing":true} | نجح |  |
| المتابعة | POST /users/H50JNOLFoVVQu1MteLDv/unfollow | 200 | 200 {"ok":true} | نجح |  |
| المتابعة | POST /users/H50JNOLFoVVQu1MteLDv/follow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الإعدادات | GET /me/settings | 200 | 200 {"settings":{"notificationsEnabled":true,"chatRequestPolicy":"all","blockedUsers":[]}} | نجح |  |
| الإعدادات | PATCH /me/settings/notifications | 200 | 200 {"ok":true} | نجح |  |
| الإعدادات | PATCH /me/settings/notifications | 400 | 400 {"error":{"code":"settings/invalid-input","message":"Expected boolean, received string"}} | نجح |  |
| الإعدادات | PATCH /me/settings/chat-permission | 200 | 200 {"ok":true} | نجح |  |
| الإعدادات | PATCH /me/settings/chat-permission | 400 | 400 {"error":{"code":"settings/invalid-input","message":"Invalid enum value. Expected 'all' \| 'following' \| 'off', received 'invalid'"}} | نجح |  |
| الإعدادات | DELETE /me/settings/blocked-users/H50JNOLFoVVQu1MteLDv | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | POST /communities | 201 | 201 {"community":{"id":"4IpCCeVcITtW64Rht3AL","name":"Smoke 730b3f9fc4af40fd","nameLower":"smoke 730b3f9fc4af40fd","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.invalid/icon.png" | نجح |  |
| المنتديات | POST /communities | 400 | 400 {"error":{"code":"communities/invalid-input","message":"String must contain at least 1 character(s)"}} | نجح |  |
| رفض بلا جلسة | GET /auth/me | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /auth/change-password | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /auth/account | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /auth/verify-password | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/4IpCCeVcITtW64Rht3AL/membership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/4IpCCeVcITtW64Rht3AL/join | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/4IpCCeVcITtW64Rht3AL/leave | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/4IpCCeVcITtW64Rht3AL/members/H50JNOLFoVVQu1MteLDv/kick | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /communities/4IpCCeVcITtW64Rht3AL/profile | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/4IpCCeVcITtW64Rht3AL/members/H50JNOLFoVVQu1MteLDv/follow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/4IpCCeVcITtW64Rht3AL/members/H50JNOLFoVVQu1MteLDv/unfollow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/4IpCCeVcITtW64Rht3AL/members/H50JNOLFoVVQu1MteLDv/is-following | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/communities | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/communities/stream | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/4IpCCeVcITtW64Rht3AL/chats | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /chats/730b3f9fc4af40fd-chat | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /chats/730b3f9fc4af40fd-chat | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/join | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/leave | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/messages | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/messages/image | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/messages/audio | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /chats/730b3f9fc4af40fd-chat/messages/730b3f9fc4af40fd-message | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /chats/730b3f9fc4af40fd-chat/messages/older | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /chats/730b3f9fc4af40fd-chat/messages/stream | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/4IpCCeVcITtW64Rht3AL/private-chats | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/accept-request | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/leave-with-notice | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /chats/730b3f9fc4af40fd-chat/membership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /chats/730b3f9fc4af40fd-chat/membership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/4IpCCeVcITtW64Rht3AL/my-chats | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/host | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/claim-ownership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/co-hosts/H50JNOLFoVVQu1MteLDv/invite | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/co-hosts/accept | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/co-hosts/decline | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /chats/730b3f9fc4af40fd-chat/co-hosts/H50JNOLFoVVQu1MteLDv | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/members/H50JNOLFoVVQu1MteLDv/kick | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/730b3f9fc4af40fd-chat/members/H50JNOLFoVVQu1MteLDv/ban | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /chats/730b3f9fc4af40fd-chat/members/H50JNOLFoVVQu1MteLDv/ban | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/4IpCCeVcITtW64Rht3AL/presence/heartbeat | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /communities/4IpCCeVcITtW64Rht3AL/presence | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/4IpCCeVcITtW64Rht3AL/presence/online | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/4IpCCeVcITtW64Rht3AL/posts | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /posts/730b3f9fc4af40fd-post | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/730b3f9fc4af40fd-post/like | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/730b3f9fc4af40fd-post/unlike | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/730b3f9fc4af40fd-post/save | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/730b3f9fc4af40fd-post/unsave | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/post-states | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/730b3f9fc4af40fd-post/vote | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/4IpCCeVcITtW64Rht3AL/saved-posts | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/730b3f9fc4af40fd-post/comments | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /posts/730b3f9fc4af40fd-post/comments/730b3f9fc4af40fd-comment | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/profile | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /me/profile | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /me/xp/daily-login | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/profile/amino-id-available | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /users/H50JNOLFoVVQu1MteLDv/follow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /users/H50JNOLFoVVQu1MteLDv/unfollow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /users/H50JNOLFoVVQu1MteLDv/is-following | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/settings | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /me/settings/notifications | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /me/settings/chat-permission | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /me/settings/blocked-users/H50JNOLFoVVQu1MteLDv | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| المنتديات | GET /communities | 200 | 200 {"communities":[{"id":"4IpCCeVcITtW64Rht3AL","name":"Smoke 730b3f9fc4af40fd","nameLower":"smoke 730b3f9fc4af40fd","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.invalid/icon.p | نجح |  |
| المنتديات | GET /communities/search?q=Smoke%20730b3f9fc4af40fd | 200 | 200 {"communities":[{"id":"4IpCCeVcITtW64Rht3AL","name":"Smoke 730b3f9fc4af40fd","nameLower":"smoke 730b3f9fc4af40fd","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.invalid/icon.p | نجح |  |
| المنتديات | GET /communities/search | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Required"}} | نجح |  |
| المنتديات | GET /communities/4IpCCeVcITtW64Rht3AL | 200 | 200 {"community":{"id":"4IpCCeVcITtW64Rht3AL","name":"Smoke 730b3f9fc4af40fd","nameLower":"smoke 730b3f9fc4af40fd","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.invalid/icon.png" | نجح |  |
| المنتديات | GET /communities/730b3f9fc4af40fd-missing | 404 | 404 {"error":{"code":"communities/not-found","message":"Community not found"}} | نجح |  |
| المنتديات | GET /communities/4IpCCeVcITtW64Rht3AL/membership | 200 | 200 {"membership":{"communityId":"4IpCCeVcITtW64Rht3AL","role":"owner","joinedAt":1791438246499,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| المنتديات | GET /communities/4IpCCeVcITtW64Rht3AL/membership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| المنتديات | GET /communities/4IpCCeVcITtW64Rht3AL/members | 200 | 200 {"members":[{"uid":"BhN1QTmCmu4maYZYV6aU","joinedAt":1791438246499}],"nextCursor":null} | نجح |  |
| المنتديات | GET /communities/4IpCCeVcITtW64Rht3AL/members?pageSize=0 | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Number must be greater than 0"}} | نجح |  |
| المنتديات | GET /communities/4IpCCeVcITtW64Rht3AL/members/new | 200 | 200 {"members":[{"uid":"BhN1QTmCmu4maYZYV6aU","joinedAt":1791438246499}]} | نجح |  |
| المنتديات | GET /communities/4IpCCeVcITtW64Rht3AL/members/leaders | 200 | 200 {"leaders":[{"uid":"BhN1QTmCmu4maYZYV6aU","role":"owner"}]} | نجح |  |
| المنتديات | POST /communities/4IpCCeVcITtW64Rht3AL/join | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | POST /communities/4IpCCeVcITtW64Rht3AL/join | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| المنتديات | GET /communities/4IpCCeVcITtW64Rht3AL/members/H50JNOLFoVVQu1MteLDv/membership | 200 | 200 {"membership":{"communityId":"4IpCCeVcITtW64Rht3AL","role":"member","joinedAt":1791438246707,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| المنتديات | POST /communities/4IpCCeVcITtW64Rht3AL/members/H50JNOLFoVVQu1MteLDv/follow | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | GET /communities/4IpCCeVcITtW64Rht3AL/members/H50JNOLFoVVQu1MteLDv/is-following | 200 | 200 {"isFollowing":true} | نجح |  |
| المنتديات | POST /communities/4IpCCeVcITtW64Rht3AL/members/H50JNOLFoVVQu1MteLDv/unfollow | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | GET /communities/4IpCCeVcITtW64Rht3AL/members/H50JNOLFoVVQu1MteLDv/following | 200 | 200 {"userIds":[]} | نجح |  |
| المنتديات | GET /communities/4IpCCeVcITtW64Rht3AL/members/H50JNOLFoVVQu1MteLDv/following?limit=0 | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Number must be greater than 0"}} | نجح |  |
| المنتديات | GET /communities/4IpCCeVcITtW64Rht3AL/members/H50JNOLFoVVQu1MteLDv/followers | 200 | 200 {"userIds":[]} | نجح |  |
| المنتديات | GET /me/communities | 200 | 200 {"communities":[{"community":{"id":"4IpCCeVcITtW64Rht3AL","name":"Smoke 730b3f9fc4af40fd","nameLower":"smoke 730b3f9fc4af40fd","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.i | نجح |  |
| المنتديات | PATCH /communities/4IpCCeVcITtW64Rht3AL/profile | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | POST /communities/4IpCCeVcITtW64Rht3AL/leave | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | POST /communities/4IpCCeVcITtW64Rht3AL/join | 200 | 200 {"ok":true} | نجح |  |
| الحضور | POST /communities/4IpCCeVcITtW64Rht3AL/presence/heartbeat | 200 | 200 {"ok":true} | نجح |  |
| الحضور | POST /communities/4IpCCeVcITtW64Rht3AL/presence/heartbeat | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الحضور | GET /communities/4IpCCeVcITtW64Rht3AL/presence/online | 200 | 200 {"userIds":["H50JNOLFoVVQu1MteLDv"]} | نجح |  |
| الحضور | DELETE /communities/4IpCCeVcITtW64Rht3AL/presence | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | POST /communities/4IpCCeVcITtW64Rht3AL/posts | 201 | 201 {"post":{"id":"y4UNbpEItglLQ33PV4yl","communityId":"4IpCCeVcITtW64Rht3AL","type":"image","authorId":"BhN1QTmCmu4maYZYV6aU","createdAt":1791438246875,"likesCount":0,"commentsCount":0,"title":"Image 730b3f9fc4af40fd"}} | نجح | إنشاء image |
| المنشورات | POST /communities/4IpCCeVcITtW64Rht3AL/posts | 201 | 201 {"post":{"id":"0HibTpMmDbnO40TQsHSk","communityId":"4IpCCeVcITtW64Rht3AL","type":"question","authorId":"BhN1QTmCmu4maYZYV6aU","createdAt":1791438246891,"likesCount":0,"commentsCount":0,"title":"Question 730b3f9fc4af40fd" | نجح | إنشاء question |
| المنشورات | POST /communities/4IpCCeVcITtW64Rht3AL/posts | 201 | 201 {"post":{"id":"7tH7rHnQvPGkvK9qm6fZ","communityId":"4IpCCeVcITtW64Rht3AL","type":"poll","authorId":"BhN1QTmCmu4maYZYV6aU","createdAt":1791438246907,"likesCount":0,"commentsCount":0,"title":"Poll 730b3f9fc4af40fd"}} | نجح | إنشاء poll |
| المنشورات | POST /communities/4IpCCeVcITtW64Rht3AL/posts | 201 | 201 {"post":{"id":"7bUNxi0p4bJPEhcVCfnW","communityId":"4IpCCeVcITtW64Rht3AL","type":"blog","authorId":"BhN1QTmCmu4maYZYV6aU","createdAt":1791438246924,"likesCount":0,"commentsCount":0,"title":"Blog 730b3f9fc4af40fd"}} | نجح | إنشاء blog |
| المنشورات | POST /communities/4IpCCeVcITtW64Rht3AL/posts | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid discriminator value. Expected 'image' \| 'question' \| 'poll' \| 'blog'"}} | نجح |  |
| المنشورات | GET /communities/4IpCCeVcITtW64Rht3AL/posts | 200 | 200 {"posts":[{"id":"7bUNxi0p4bJPEhcVCfnW","communityId":"4IpCCeVcITtW64Rht3AL","type":"blog","authorId":"BhN1QTmCmu4maYZYV6aU","createdAt":1791438246924,"likesCount":0,"commentsCount":0,"title":"Blog 730b3f9fc4af40fd"},{"id | نجح |  |
| المنشورات | GET /communities/4IpCCeVcITtW64Rht3AL/posts?mode=invalid | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid enum value. Expected 'latest' \| 'featured', received 'invalid'"}} | نجح |  |
| المنشورات | GET /posts/y4UNbpEItglLQ33PV4yl | 200 | 200 {"post":{"id":"y4UNbpEItglLQ33PV4yl","communityId":"4IpCCeVcITtW64Rht3AL","type":"image","authorId":"BhN1QTmCmu4maYZYV6aU","createdAt":1791438246875,"likesCount":0,"commentsCount":0,"title":"Image 730b3f9fc4af40fd"}} | نجح |  |
| المنشورات | GET /posts/730b3f9fc4af40fd-missing | 404 | 404 {"error":{"code":"posts/not-found","message":"Post not found"}} | نجح |  |
| المنشورات | POST /posts/y4UNbpEItglLQ33PV4yl/like | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | GET /posts/y4UNbpEItglLQ33PV4yl/likers | 200 | 200 {"userIds":["H50JNOLFoVVQu1MteLDv"]} | نجح |  |
| المنشورات | GET /posts/y4UNbpEItglLQ33PV4yl/likers?max=0 | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Number must be greater than 0"}} | نجح |  |
| المنشورات | POST /posts/y4UNbpEItglLQ33PV4yl/unlike | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | POST /posts/y4UNbpEItglLQ33PV4yl/save | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | GET /communities/4IpCCeVcITtW64Rht3AL/saved-posts | 200 | 200 {"posts":[{"id":"y4UNbpEItglLQ33PV4yl","communityId":"4IpCCeVcITtW64Rht3AL","type":"image","authorId":"BhN1QTmCmu4maYZYV6aU","createdAt":1791438246875,"likesCount":0,"commentsCount":0,"title":"Image 730b3f9fc4af40fd"}]," | نجح |  |
| المنشورات | POST /posts/y4UNbpEItglLQ33PV4yl/unsave | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | GET /me/post-states?postIds=y4UNbpEItglLQ33PV4yl,0HibTpMmDbnO40TQsHSk,7tH7rHnQvPGkvK9qm6fZ,7bUNxi0p4bJPEhcVCfnW&pollPostIds=7tH7rHnQvPGkvK9qm6fZ | 200 | 200 {"likedIds":[],"savedIds":[],"votes":{}} | نجح |  |
| المنشورات | GET /me/post-states | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Required"}} | نجح |  |
| المنشورات | POST /posts/7tH7rHnQvPGkvK9qm6fZ/vote | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | POST /posts/7tH7rHnQvPGkvK9qm6fZ/vote | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Required"}} | نجح |  |
| التعليقات | POST /posts/y4UNbpEItglLQ33PV4yl/comments | 201 | 201 {"comment":{"id":"cX0QjCEH4aoakVP4NgaA","postId":"y4UNbpEItglLQ33PV4yl","authorId":"H50JNOLFoVVQu1MteLDv","text":"Comment 730b3f9fc4af40fd","createdAt":1791438247079}} | نجح |  |
| التعليقات | GET /posts/y4UNbpEItglLQ33PV4yl/comments | 200 | 200 {"comments":[{"id":"cX0QjCEH4aoakVP4NgaA","postId":"y4UNbpEItglLQ33PV4yl","authorId":"H50JNOLFoVVQu1MteLDv","text":"Comment 730b3f9fc4af40fd","createdAt":1791438247079}],"nextCursor":null} | نجح |  |
| التعليقات | POST /posts/y4UNbpEItglLQ33PV4yl/comments | 400 | 400 {"error":{"code":"posts/invalid-input","message":"String must contain at least 1 character(s)"}} | نجح |  |
| التعليقات | DELETE /posts/y4UNbpEItglLQ33PV4yl/comments/cX0QjCEH4aoakVP4NgaA | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | POST /communities/4IpCCeVcITtW64Rht3AL/posts | 201 | 201 {"post":{"id":"U5purdJ8dMoRdc99Fdm1","communityId":"4IpCCeVcITtW64Rht3AL","type":"image","authorId":"BhN1QTmCmu4maYZYV6aU","createdAt":1791438247107,"likesCount":0,"commentsCount":0,"title":"Delete 730b3f9fc4af40fd"}} | نجح |  |
| المنشورات | DELETE /posts/U5purdJ8dMoRdc99Fdm1 | 403 | 403 {"error":{"code":"posts/not-authorized","message":"Only the author or a community leader can delete this post"}} | نجح |  |
| المنشورات | DELETE /posts/U5purdJ8dMoRdc99Fdm1 | 200 | 200 {"ok":true} | نجح |  |
| الدردشة العامة | POST /communities/4IpCCeVcITtW64Rht3AL/chats | 201 | 201 {"chat":{"id":"8JoR9NEsuMyyV4fTlw0M","communityId":"4IpCCeVcITtW64Rht3AL","type":"public","name":"Public 730b3f9fc4af40fd","bio":"","coverUrl":"","iconUrl":"","createdBy":"BhN1QTmCmu4maYZYV6aU"}} | نجح |  |
| الدردشة العامة | POST /communities/4IpCCeVcITtW64Rht3AL/chats | 400 | 400 {"error":{"code":"chat/invalid-input","message":"String must contain at least 1 character(s)"}} | نجح |  |
| الدردشة العامة | GET /communities/4IpCCeVcITtW64Rht3AL/chats | 200 | 200 {"chats":[{"id":"8JoR9NEsuMyyV4fTlw0M","communityId":"4IpCCeVcITtW64Rht3AL","type":"public","name":"Public 730b3f9fc4af40fd","bio":"","coverUrl":"","iconUrl":"","createdBy":"BhN1QTmCmu4maYZYV6aU"}],"nextCursor":null} | نجح |  |
| الدردشة | GET /chats/8JoR9NEsuMyyV4fTlw0M | 200 | 200 {"chat":{"id":"8JoR9NEsuMyyV4fTlw0M","communityId":"4IpCCeVcITtW64Rht3AL","type":"public","name":"Public 730b3f9fc4af40fd","bio":"","coverUrl":"","iconUrl":"","createdBy":"BhN1QTmCmu4maYZYV6aU"}} | نجح |  |
| الدردشة | GET /chats/730b3f9fc4af40fd-missing | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح |  |
| الدردشة | POST /chats/8JoR9NEsuMyyV4fTlw0M/join | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | POST /chats/8JoR9NEsuMyyV4fTlw0M/join | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الدردشة العامة | PATCH /chats/8JoR9NEsuMyyV4fTlw0M | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | POST /chats/8JoR9NEsuMyyV4fTlw0M/messages | 201 | 201 {"message":{"id":"4fIZuBMdGmuDmfuGbh7f","type":"public","kind":"text","senderId":"BhN1QTmCmu4maYZYV6aU","text":"Message 730b3f9fc4af40fd","createdAt":1791438247200}} | نجح |  |
| الدردشة والرد | POST /chats/8JoR9NEsuMyyV4fTlw0M/messages | 201 | 201 {"message":{"id":"qYX9tSaRWxvDJtHozpwv","type":"public","kind":"text","senderId":"H50JNOLFoVVQu1MteLDv","text":"Reply 730b3f9fc4af40fd","createdAt":1791438247218,"replyToId":"4fIZuBMdGmuDmfuGbh7f","replyToSenderName":"sm | نجح |  |
| الدردشة الإدارية | POST /chats/8JoR9NEsuMyyV4fTlw0M/co-hosts/H50JNOLFoVVQu1MteLDv/invite | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/8JoR9NEsuMyyV4fTlw0M/co-hosts/accept | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | DELETE /chats/8JoR9NEsuMyyV4fTlw0M/co-hosts/H50JNOLFoVVQu1MteLDv | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/8JoR9NEsuMyyV4fTlw0M/co-hosts/H50JNOLFoVVQu1MteLDv/invite | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/8JoR9NEsuMyyV4fTlw0M/co-hosts/decline | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/8JoR9NEsuMyyV4fTlw0M/host | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/8JoR9NEsuMyyV4fTlw0M/claim-ownership | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | GET /chats/8JoR9NEsuMyyV4fTlw0M/messages/older?beforeCreatedAt=1791438307355 | 200 | 200 {"messages":[{"id":"qYX9tSaRWxvDJtHozpwv","type":"public","kind":"text","senderId":"H50JNOLFoVVQu1MteLDv","text":"Reply 730b3f9fc4af40fd","createdAt":1791438247218,"replyToId":"4fIZuBMdGmuDmfuGbh7f","replyToSenderName":" | نجح |  |
| الدردشة | GET /chats/8JoR9NEsuMyyV4fTlw0M/messages/older | 400 | 400 {"error":{"code":"chat/invalid-input","message":"Expected number, received nan"}} | نجح |  |
| الدردشة | GET /chats/8JoR9NEsuMyyV4fTlw0M/membership | 200 | 200 {"membership":{"uid":"H50JNOLFoVVQu1MteLDv","joinedAt":1791438247169,"pinned":false,"backgroundUrl":"","isCoHost":false,"coHostInvitePending":false}} | نجح |  |
| الدردشة | PATCH /chats/8JoR9NEsuMyyV4fTlw0M/membership | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | GET /chats/8JoR9NEsuMyyV4fTlw0M/members | 200 | 200 {"members":[{"uid":"BhN1QTmCmu4maYZYV6aU","joinedAt":1791438247134,"isCoHost":false,"coHostInvitePending":false},{"uid":"H50JNOLFoVVQu1MteLDv","joinedAt":1791438247169,"isCoHost":false,"coHostInvitePending":false}],"next | نجح |  |
| الدردشة | GET /chats/8JoR9NEsuMyyV4fTlw0M/members?pageSize=0 | 400 | 400 {"error":{"code":"chat/invalid-input","message":"Number must be greater than 0"}} | نجح |  |
| الدردشة | GET /chats/8JoR9NEsuMyyV4fTlw0M/members/preview | 200 | 200 {"members":[{"uid":"BhN1QTmCmu4maYZYV6aU","joinedAt":1791438247134,"isCoHost":false},{"uid":"H50JNOLFoVVQu1MteLDv","joinedAt":1791438247169,"isCoHost":false}]} | نجح |  |
| الدردشة | GET /communities/4IpCCeVcITtW64Rht3AL/my-chats | 200 | 200 {"chats":[{"id":"8JoR9NEsuMyyV4fTlw0M","communityId":"4IpCCeVcITtW64Rht3AL","type":"public","name":"Public updated 730b3f9fc4af40fd","bio":"updated","coverUrl":"","iconUrl":"","createdBy":"BhN1QTmCmu4maYZYV6aU"}],"pinned | نجح |  |
| الدردشة | POST /chats/8JoR9NEsuMyyV4fTlw0M/messages/image | 201 | 201 {"message":{"id":"Sv7I3TlDP7vfsRd6QYhY","type":"public","kind":"image","senderId":"H50JNOLFoVVQu1MteLDv","text":"","createdAt":1791438247402,"imageUrl":"https://example.invalid/image.png"}} | نجح |  |
| الدردشة | POST /chats/8JoR9NEsuMyyV4fTlw0M/messages/audio | 201 | 201 {"message":{"id":"8siZhxMjdrLrZgt6LzPe","type":"public","kind":"audio","senderId":"H50JNOLFoVVQu1MteLDv","text":"","createdAt":1791438247417,"audioUrl":"https://example.invalid/audio.ogg","durationSec":1}} | نجح |  |
| الدردشة | DELETE /chats/8JoR9NEsuMyyV4fTlw0M/messages/4fIZuBMdGmuDmfuGbh7f | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الخاصة | POST /communities/4IpCCeVcITtW64Rht3AL/private-chats | 201 | 201 {"chat":{"id":"xW33wTQSwP9ZXW9Fxrhh","communityId":"4IpCCeVcITtW64Rht3AL","type":"private","name":"","bio":"","coverUrl":"","iconUrl":"","createdBy":"BhN1QTmCmu4maYZYV6aU"}} | نجح |  |
| الدردشة الخاصة | POST /communities/4IpCCeVcITtW64Rht3AL/private-chats | 400 | 400 {"error":{"code":"chat/cannot-message-self","message":"Cannot start a private chat with yourself"}} | نجح | لا يسمح بمراسلة النفس |
| الدردشة الخاصة | POST /chats/xW33wTQSwP9ZXW9Fxrhh/accept-request | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الخاصة | POST /chats/xW33wTQSwP9ZXW9Fxrhh/leave-with-notice | 200 | 200 {"ok":true} | نجح |  |
| البحث | GET /search?tab=communities&q=Smoke%20730b3f9fc4af40fd | 200 | 200 {"results":[{"id":"4IpCCeVcITtW64Rht3AL","type":"community","title":"Smoke 730b3f9fc4af40fd","subtitle":"Amino ID: 4IpCCeVcIT","extraInfo":"2 أعضاء \| English","description":"Test community 730b3f9fc4af40fd","photoURL":"h | نجح |  |
| البحث | GET /search?tab=invalid&q=test | 400 | 400 {"error":{"code":"search/invalid-input","message":"Invalid enum value. Expected 'communities' \| 'users' \| 'chats' \| 'others', received 'invalid'"}} | نجح |  |
| SSE trigger | POST /communities/4IpCCeVcITtW64Rht3AL/members/H50JNOLFoVVQu1MteLDv/kick | 200 | 200 {"ok":true} | نجح |  |
| SSE trigger | POST /communities/4IpCCeVcITtW64Rht3AL/join | 200 | 200 {"ok":true} | نجح |  |
| SSE المجتمعات | GET /me/communities/stream (SSE) | 200, CORS allow-origin http://localhost:3000, credentials true, initial + communities:changed after user 2 action | 200 initial=[{"community":{"id":"4IpCCeVcITtW64Rht3AL","name":"Smoke 730b3f9fc4af40fd","nameLower":"smoke 730b3f update=communities:changed; ACAO=http://localhost:3000; ACAC=true | نجح | تحقق من الحالة الابتدائية والتحديث وCORS؛ موضع الاشتباه عند فشل الترويسات: backend/src/realtime/stream.ts:25-28 |
| SSE trigger | POST /chats/8JoR9NEsuMyyV4fTlw0M/messages | 201 | 201 {"message":{"id":"EGQqrceJ0z3MAqMHKPEo","type":"public","kind":"text","senderId":"H50JNOLFoVVQu1MteLDv","text":"SSE message 730b3f9fc4af40fd","createdAt":1791438247584}} | نجح |  |
| SSE الرسائل | GET /chats/8JoR9NEsuMyyV4fTlw0M/messages/stream (SSE) | 200, CORS allow-origin http://localhost:3000, credentials true, initial + message:new after user 2 action | 200 initial=[{"id":"8siZhxMjdrLrZgt6LzPe","type":"public","kind":"audio","senderId":"H50JNOLFoVVQu1MteLDv","text update=message:new; ACAO=http://localhost:3000; ACAC=true | نجح | تحقق من الحالة الابتدائية والتحديث وCORS؛ موضع الاشتباه عند فشل الترويسات: backend/src/realtime/stream.ts:25-28 |
| الدردشة | POST /chats/8JoR9NEsuMyyV4fTlw0M/leave | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | POST /chats/8JoR9NEsuMyyV4fTlw0M/join | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/8JoR9NEsuMyyV4fTlw0M/members/H50JNOLFoVVQu1MteLDv/kick | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/8JoR9NEsuMyyV4fTlw0M/members/H50JNOLFoVVQu1MteLDv/ban | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | GET /chats/8JoR9NEsuMyyV4fTlw0M/members/H50JNOLFoVVQu1MteLDv/ban | 200 | 200 {"ban":{"uid":"H50JNOLFoVVQu1MteLDv","bannedBy":"BhN1QTmCmu4maYZYV6aU","bannedAt":1791438247709,"bannedUntil":1791441847709}} | نجح |  |
| الدردشة | DELETE /chats/8JoR9NEsuMyyV4fTlw0M | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | POST /auth/change-password | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | POST /auth/login | 200 | 200 {"user":{"uid":"BhN1QTmCmu4maYZYV6aU","displayName":"smoke-730b3f9fc4af40fd-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | DELETE /auth/account | 401 | 401 {"error":{"code":"auth/wrong-password","message":"Current password is incorrect"}} | نجح |  |
| المنتديات | POST /communities/4IpCCeVcITtW64Rht3AL/leave | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | DELETE /auth/account | 200 | 200 {"ok":true} | نجح | حذف حساب الاختبار الثاني وبياناته التي أنشأها هذا التشغيل فقط |
| المصادقة | POST /auth/logout | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | GET /auth/me | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"xq7DY5lQW1Io22X8cruj","displayName":"sm-730b3f9fc4af40fd-owner-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"NDvDjCohC5KrLGfGMUzE","displayName":"sm-730b3f9fc4af40fd-member-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /communities | 201 | 201 {"community":{"id":"KwLg1567vpDfESVpw9nU","name":"Smoke owner-delete 730b3f9fc4af40fd","nameLower":"smoke owner-delete 730b3f9fc4af40fd","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https:/ | نجح |  |
| حذف حساب مالك المنتدى | POST /communities/KwLg1567vpDfESVpw9nU/join | 200 | 200 {"ok":true} | نجح |  |
| حذف حساب مالك المنتدى | POST /communities/KwLg1567vpDfESVpw9nU/posts | 201 | 201 {"post":{"id":"6ZZhdvIUCyg91yfbg9dp","communityId":"KwLg1567vpDfESVpw9nU","type":"image","authorId":"xq7DY5lQW1Io22X8cruj","createdAt":1791438248045,"likesCount":0,"commentsCount":0,"title":"Owned post 730b3f9fc4af40fd"} | نجح |  |
| حذف حساب مالك المنتدى | POST /posts/6ZZhdvIUCyg91yfbg9dp/comments | 201 | 201 {"comment":{"id":"tTeOpKHDLXP26wUcRq17","postId":"6ZZhdvIUCyg91yfbg9dp","authorId":"NDvDjCohC5KrLGfGMUzE","text":"Member comment 730b3f9fc4af40fd","createdAt":1791438248060}} | نجح |  |
| حذف حساب مالك المنتدى | POST /communities/KwLg1567vpDfESVpw9nU/chats | 201 | 201 {"chat":{"id":"OxCf7Hy3FbePxAiGWStp","communityId":"KwLg1567vpDfESVpw9nU","type":"public","name":"Owner public 730b3f9fc4af40fd","bio":"","coverUrl":"","iconUrl":"","createdBy":"xq7DY5lQW1Io22X8cruj"}} | نجح |  |
| حذف حساب مالك المنتدى | POST /chats/OxCf7Hy3FbePxAiGWStp/join | 200 | 200 {"ok":true} | نجح |  |
| حذف حساب مالك المنتدى | POST /chats/OxCf7Hy3FbePxAiGWStp/messages | 201 | 201 {"message":{"id":"ohLVkom0T40N3pSGE9jI","type":"public","kind":"text","senderId":"NDvDjCohC5KrLGfGMUzE","text":"Member public message 730b3f9fc4af40fd","createdAt":1791438248110}} | نجح |  |
| حذف حساب مالك المنتدى | POST /communities/KwLg1567vpDfESVpw9nU/private-chats | 201 | 201 {"chat":{"id":"AfN3aA2gsxY7j0qrvKbx","communityId":"KwLg1567vpDfESVpw9nU","type":"private","name":"","bio":"","coverUrl":"","iconUrl":"","createdBy":"xq7DY5lQW1Io22X8cruj"}} | نجح |  |
| حذف حساب مالك المنتدى | POST /chats/AfN3aA2gsxY7j0qrvKbx/accept-request | 200 | 200 {"ok":true} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"3OdjSp6ySNJpkqYpz7n2","displayName":"sm-730b3f9fc4af40fd-outsider-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx | error.code matches expected value | 404 error.code="chat/not-found" | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx | error.code matches expected value | 404 error.code="chat/not-found" | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx | 200 | 200 {"chat":{"id":"AfN3aA2gsxY7j0qrvKbx","communityId":"KwLg1567vpDfESVpw9nU","type":"private","name":"","bio":"","coverUrl":"","iconUrl":"","createdBy":"xq7DY5lQW1Io22X8cruj"}} | نجح | الطرف الأول |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx | 200 | 200 {"chat":{"id":"AfN3aA2gsxY7j0qrvKbx","communityId":"KwLg1567vpDfESVpw9nU","type":"private","name":"","bio":"","coverUrl":"","iconUrl":"","createdBy":"xq7DY5lQW1Io22X8cruj"}} | نجح | الطرف الثاني |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx/members/preview | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx/members/preview | error.code matches expected value | 404 error.code="chat/not-found" | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx/members/preview | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx/members/preview | error.code matches expected value | 404 error.code="chat/not-found" | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx/members/preview | 200 | 200 {"members":[{"uid":"xq7DY5lQW1Io22X8cruj","joinedAt":1791438248129,"isCoHost":false},{"uid":"NDvDjCohC5KrLGfGMUzE","joinedAt":1791438248129,"isCoHost":false}]} | نجح | الطرف الأول |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx/members/preview | 200 | 200 {"members":[{"uid":"xq7DY5lQW1Io22X8cruj","joinedAt":1791438248129,"isCoHost":false},{"uid":"NDvDjCohC5KrLGfGMUzE","joinedAt":1791438248129,"isCoHost":false}]} | نجح | الطرف الثاني |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx/members?pageSize=10 | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx/members?pageSize=10 | error.code matches expected value | 404 error.code="chat/not-found" | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx/members?pageSize=10 | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx/members?pageSize=10 | error.code matches expected value | 404 error.code="chat/not-found" | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx/members?pageSize=10 | 200 | 200 {"members":[{"uid":"xq7DY5lQW1Io22X8cruj","joinedAt":1791438248129,"isCoHost":false,"coHostInvitePending":false},{"uid":"NDvDjCohC5KrLGfGMUzE","joinedAt":1791438248129,"isCoHost":false,"coHostInvitePending":false}],"next | نجح | الطرف الأول |
| خصوصية الدردشة الخاصة | GET /chats/AfN3aA2gsxY7j0qrvKbx/members?pageSize=10 | 200 | 200 {"members":[{"uid":"xq7DY5lQW1Io22X8cruj","joinedAt":1791438248129,"isCoHost":false,"coHostInvitePending":false},{"uid":"NDvDjCohC5KrLGfGMUzE","joinedAt":1791438248129,"isCoHost":false,"coHostInvitePending":false}],"next | نجح | الطرف الثاني |
| قراءة دردشة عامة بلا جلسة | GET /chats/OxCf7Hy3FbePxAiGWStp | 200 | 200 {"chat":{"id":"OxCf7Hy3FbePxAiGWStp","communityId":"KwLg1567vpDfESVpw9nU","type":"public","name":"Owner public 730b3f9fc4af40fd","bio":"","coverUrl":"","iconUrl":"","createdBy":"xq7DY5lQW1Io22X8cruj"}} | نجح |  |
| قراءة دردشة عامة بلا جلسة | GET /chats/OxCf7Hy3FbePxAiGWStp/members/preview | 200 | 200 {"members":[{"uid":"xq7DY5lQW1Io22X8cruj","joinedAt":1791438248074,"isCoHost":false},{"uid":"NDvDjCohC5KrLGfGMUzE","joinedAt":1791438248093,"isCoHost":false}]} | نجح |  |
| قراءة دردشة عامة بلا جلسة | GET /chats/OxCf7Hy3FbePxAiGWStp/members?pageSize=10 | 200 | 200 {"members":[{"uid":"xq7DY5lQW1Io22X8cruj","joinedAt":1791438248074,"isCoHost":false,"coHostInvitePending":false},{"uid":"NDvDjCohC5KrLGfGMUzE","joinedAt":1791438248093,"isCoHost":false,"coHostInvitePending":false}],"next | نجح |  |
| حذف حساب مالك المنتدى | DELETE /auth/account | 200 | 200 {"ok":true} | نجح |  |
| حذف حساب مالك المنتدى وSSE | GET /me/communities/stream (SSE) | 200, CORS allow-origin http://localhost:3000, credentials true, initial + communities:changed after user 2 action | 200 initial=[{"community":{"id":"KwLg1567vpDfESVpw9nU","name":"Smoke owner-delete 730b3f9fc4af40fd","nameLower": update=communities:changed; ACAO=http://localhost:3000; ACAC=true | نجح | تحقق من الحالة الابتدائية والتحديث وCORS؛ موضع الاشتباه عند فشل الترويسات: backend/src/realtime/stream.ts:25-28 |
| حذف حساب مالك المنتدى | GET /communities/KwLg1567vpDfESVpw9nU | 404 | 404 {"error":{"code":"communities/not-found","message":"Community not found"}} | نجح |  |
| حذف حساب مالك المنتدى | GET /posts/6ZZhdvIUCyg91yfbg9dp | 404 | 404 {"error":{"code":"posts/not-found","message":"Post not found"}} | نجح |  |
| حذف حساب مالك المنتدى | GET /chats/OxCf7Hy3FbePxAiGWStp | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | اختفاء الدردشة العامة التابعة للمنتدى المحذوف |
| حذف حساب مالك المنتدى | GET /chats/AfN3aA2gsxY7j0qrvKbx | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | اختفاء الدردشة الخاصة التابعة للمنتدى المحذوف |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"8EWs72fkefcbBKK3nMru","displayName":"sm-730b3f9fc4af40fd-owner-b","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"NpnPyBp07mq669MASMUi","displayName":"sm-730b3f9fc4af40fd-member-b","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"MZHAZU14E1iM3dDpXj8o","displayName":"sm-730b3f9fc4af40fd-survivor-b","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /communities | 201 | 201 {"community":{"id":"Ij36JpgyCEnNw9Zb3CMI","name":"Smoke counter-check 730b3f9fc4af40fd","nameLower":"smoke counter-check 730b3f9fc4af40fd","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/Ij36JpgyCEnNw9Zb3CMI/join | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/Ij36JpgyCEnNw9Zb3CMI/join | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/Ij36JpgyCEnNw9Zb3CMI/posts | 201 | 201 {"post":{"id":"BaCXWstrBHo2ZFNzu6hi","communityId":"Ij36JpgyCEnNw9Zb3CMI","type":"image","authorId":"8EWs72fkefcbBKK3nMru","createdAt":1791438248560,"likesCount":0,"commentsCount":0,"title":"Counter post 730b3f9fc4af40fd | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/Ij36JpgyCEnNw9Zb3CMI/posts | 201 | 201 {"post":{"id":"5GfdXm4UKq0z7Yf3DFtm","communityId":"Ij36JpgyCEnNw9Zb3CMI","type":"poll","authorId":"8EWs72fkefcbBKK3nMru","createdAt":1791438248576,"likesCount":0,"commentsCount":0,"title":"Counter poll 730b3f9fc4af40fd" | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/Ij36JpgyCEnNw9Zb3CMI/chats | 201 | 201 {"chat":{"id":"yXyF17S0G37deb9gKYy9","communityId":"Ij36JpgyCEnNw9Zb3CMI","type":"public","name":"Counter chat 730b3f9fc4af40fd","bio":"","coverUrl":"","iconUrl":"","createdBy":"8EWs72fkefcbBKK3nMru"}} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /chats/yXyF17S0G37deb9gKYy9/join | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /chats/yXyF17S0G37deb9gKYy9/join | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /chats/yXyF17S0G37deb9gKYy9/messages | 201 | 201 {"message":{"id":"TA98sCcaiNFqWRaFQygY","type":"public","kind":"text","senderId":"8EWs72fkefcbBKK3nMru","text":"Surviving message 730b3f9fc4af40fd","createdAt":1791438248649}} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /chats/yXyF17S0G37deb9gKYy9/messages | 201 | 201 {"message":{"id":"dQHbflYGimgY8MMnk2kn","type":"public","kind":"text","senderId":"NpnPyBp07mq669MASMUi","text":"Deleted last message 730b3f9fc4af40fd","createdAt":1791438248671}} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/BaCXWstrBHo2ZFNzu6hi/like | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/BaCXWstrBHo2ZFNzu6hi/comments | 201 | 201 {"comment":{"id":"TwShii1S9GBHY3v13f1p","postId":"BaCXWstrBHo2ZFNzu6hi","authorId":"NpnPyBp07mq669MASMUi","text":"Comment NpnPyBp07mq669MASMUi 730b3f9fc4af40fd","createdAt":1791438248704}} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/5GfdXm4UKq0z7Yf3DFtm/vote | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/BaCXWstrBHo2ZFNzu6hi/like | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/BaCXWstrBHo2ZFNzu6hi/comments | 201 | 201 {"comment":{"id":"LRCsRjmLt2HuvXzKK6IW","postId":"BaCXWstrBHo2ZFNzu6hi","authorId":"MZHAZU14E1iM3dDpXj8o","text":"Comment MZHAZU14E1iM3dDpXj8o 730b3f9fc4af40fd","createdAt":1791438248770}} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/5GfdXm4UKq0z7Yf3DFtm/vote | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/BaCXWstrBHo2ZFNzu6hi/comments | 201 | 201 {"comment":{"id":"j79OIuzwHxXEV5JOXeDk","postId":"BaCXWstrBHo2ZFNzu6hi","authorId":"8EWs72fkefcbBKK3nMru","text":"Owner comment 730b3f9fc4af40fd","createdAt":1791438248802}} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /users/MZHAZU14E1iM3dDpXj8o/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /users/MZHAZU14E1iM3dDpXj8o/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /users/NpnPyBp07mq669MASMUi/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /users/8EWs72fkefcbBKK3nMru/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /users/8EWs72fkefcbBKK3nMru/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/Ij36JpgyCEnNw9Zb3CMI/members/MZHAZU14E1iM3dDpXj8o/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/Ij36JpgyCEnNw9Zb3CMI/members/MZHAZU14E1iM3dDpXj8o/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/Ij36JpgyCEnNw9Zb3CMI/members/NpnPyBp07mq669MASMUi/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/Ij36JpgyCEnNw9Zb3CMI/members/8EWs72fkefcbBKK3nMru/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/Ij36JpgyCEnNw9Zb3CMI/members/8EWs72fkefcbBKK3nMru/follow | 200 | 200 {"ok":true} | نجح |  |
| عدادات قبل الحذف | GET /posts/BaCXWstrBHo2ZFNzu6hi | 200 | 200 {"post":{"id":"BaCXWstrBHo2ZFNzu6hi","communityId":"Ij36JpgyCEnNw9Zb3CMI","type":"image","authorId":"8EWs72fkefcbBKK3nMru","createdAt":1791438248560,"likesCount":2,"commentsCount":3,"title":"Counter post 730b3f9fc4af40fd | نجح |  |
| عدادات قبل الحذف | GET /posts/BaCXWstrBHo2ZFNzu6hi/likers | 200 | 200 {"userIds":["NpnPyBp07mq669MASMUi","MZHAZU14E1iM3dDpXj8o"]} | نجح |  |
| عدادات قبل الحذف | GET /posts/BaCXWstrBHo2ZFNzu6hi/comments?pageSize=50 | 200 | 200 {"comments":[{"id":"j79OIuzwHxXEV5JOXeDk","postId":"BaCXWstrBHo2ZFNzu6hi","authorId":"8EWs72fkefcbBKK3nMru","text":"Owner comment 730b3f9fc4af40fd","createdAt":1791438248802},{"id":"LRCsRjmLt2HuvXzKK6IW","postId":"BaCXWs | نجح |  |
| عدادات قبل الحذف | GET /posts/BaCXWstrBHo2ZFNzu6hi | likesCount equals listed-row COUNT | 200 likesCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات قبل الحذف | GET /posts/BaCXWstrBHo2ZFNzu6hi | commentsCount equals listed-row COUNT | 200 commentsCount=3; COUNT=3 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات التصويت قبل الحذف | GET /posts/5GfdXm4UKq0z7Yf3DFtm | 200 | 200 {"post":{"id":"5GfdXm4UKq0z7Yf3DFtm","communityId":"Ij36JpgyCEnNw9Zb3CMI","type":"poll","authorId":"8EWs72fkefcbBKK3nMru","createdAt":1791438248576,"likesCount":0,"commentsCount":0,"title":"Counter poll 730b3f9fc4af40fd" | نجح |  |
| عدادات التصويت قبل الحذف | GET /me/post-states?postIds=5GfdXm4UKq0z7Yf3DFtm&pollPostIds=5GfdXm4UKq0z7Yf3DFtm | 200 | 200 {"likedIds":[],"savedIds":[],"votes":{"5GfdXm4UKq0z7Yf3DFtm":"yes-730b3f9fc4af40fd"}} | نجح |  |
| عدادات التصويت قبل الحذف | GET /posts/5GfdXm4UKq0z7Yf3DFtm | votesTotal matches expected value | 200 votesTotal=2 | نجح | العدد يطابق الأصوات التي أُنشئت عبر API |
| عدادات التصويت قبل الحذف | GET /posts/5GfdXm4UKq0z7Yf3DFtm | optionVotes.yes-730b3f9fc4af40fd matches expected value | 200 optionVotes.yes-730b3f9fc4af40fd=2 | نجح | العدد يطابق أصوات الخيار عبر API |
| عدادات التصويت قبل الحذف | GET /me/post-states?postIds=5GfdXm4UKq0z7Yf3DFtm&pollPostIds=5GfdXm4UKq0z7Yf3DFtm | surviving voter option matches expected value | 200 surviving voter option="yes-730b3f9fc4af40fd" | نجح | تأكد بقاء تصويت العضو الآخر بعد حذف المستخدم |
| عدادات قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI | 200 | 200 {"community":{"id":"Ij36JpgyCEnNw9Zb3CMI","name":"Smoke counter-check 730b3f9fc4af40fd","nameLower":"smoke counter-check 730b3f9fc4af40fd","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https | نجح |  |
| عدادات قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members?pageSize=50 | 200 | 200 {"members":[{"uid":"8EWs72fkefcbBKK3nMru","joinedAt":1791438248508},{"uid":"MZHAZU14E1iM3dDpXj8o","joinedAt":1791438248543},{"uid":"NpnPyBp07mq669MASMUi","joinedAt":1791438248527}],"nextCursor":null} | نجح |  |
| عدادات قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI | membersCount equals listed-row COUNT | 200 membersCount=3; COUNT=3 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات قبل الحذف | GET /chats/yXyF17S0G37deb9gKYy9 | 200 | 200 {"chat":{"id":"yXyF17S0G37deb9gKYy9","communityId":"Ij36JpgyCEnNw9Zb3CMI","type":"public","name":"Counter chat 730b3f9fc4af40fd","bio":"","coverUrl":"","iconUrl":"","createdBy":"8EWs72fkefcbBKK3nMru"}} | نجح |  |
| عدادات قبل الحذف | GET /chats/yXyF17S0G37deb9gKYy9/members/preview | 200 | 200 {"members":[{"uid":"8EWs72fkefcbBKK3nMru","joinedAt":1791438248594,"isCoHost":false},{"uid":"NpnPyBp07mq669MASMUi","joinedAt":1791438248614,"isCoHost":false},{"uid":"MZHAZU14E1iM3dDpXj8o","joinedAt":1791438248629,"isCoHo | نجح |  |
| عدادات قبل الحذف | GET /chats/yXyF17S0G37deb9gKYy9 | membersCount equals listed-row COUNT | 200 membersCount=3; COUNT=3 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| آخر رسالة قبل الحذف | GET /chats/yXyF17S0G37deb9gKYy9/messages/older?beforeCreatedAt=1791438309133&pageSize=50 | 200 | 200 {"messages":[{"id":"dQHbflYGimgY8MMnk2kn","type":"public","kind":"text","senderId":"NpnPyBp07mq669MASMUi","text":"Deleted last message 730b3f9fc4af40fd","createdAt":1791438248671},{"id":"TA98sCcaiNFqWRaFQygY","type":"pub | نجح |  |
| آخر رسالة قبل الحذف | GET /chats/yXyF17S0G37deb9gKYy9 | lastMessageText matches expected value | 200 lastMessageText="Deleted last message 730b3f9fc4af40fd" | نجح | قورنت قيمة الملخص بأحدث رسالة باقية في قائمة الرسائل |
| عدادات متابعة قبل الحذف | GET /me/profile | 200 | 200 {"profile":{"id":"8EWs72fkefcbBKK3nMru","username":"sm-730b3f9fc4af40fd-owner-b","aminoId":"sm730b3f9fc4af4_3g9fw","avatarUrl":"","bannerUrl":"","bio":"","level":1,"xp":0}} | نجح |  |
| قوائم متابعة قبل الحذف | GET /users/8EWs72fkefcbBKK3nMru/followers | 200 | 200 {"userIds":["MZHAZU14E1iM3dDpXj8o","NpnPyBp07mq669MASMUi"]} | نجح |  |
| قوائم متابعة قبل الحذف | GET /users/8EWs72fkefcbBKK3nMru/following | 200 | 200 {"userIds":["MZHAZU14E1iM3dDpXj8o"]} | نجح |  |
| عدادات متابعة قبل الحذف | GET /me/profile | followersCount equals listed-row COUNT | 200 followersCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة قبل الحذف | GET /me/profile | followingCount equals listed-row COUNT | 200 followingCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/8EWs72fkefcbBKK3nMru/membership | 200 | 200 {"membership":{"communityId":"Ij36JpgyCEnNw9Zb3CMI","role":"owner","joinedAt":1791438248508,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/8EWs72fkefcbBKK3nMru/followers | 200 | 200 {"userIds":["MZHAZU14E1iM3dDpXj8o","NpnPyBp07mq669MASMUi"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/8EWs72fkefcbBKK3nMru/following | 200 | 200 {"userIds":["MZHAZU14E1iM3dDpXj8o"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/8EWs72fkefcbBKK3nMru/membership | followersCount equals listed-row COUNT | 200 followersCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/8EWs72fkefcbBKK3nMru/membership | followingCount equals listed-row COUNT | 200 followingCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة قبل الحذف | GET /me/profile | 200 | 200 {"profile":{"id":"MZHAZU14E1iM3dDpXj8o","username":"sm-730b3f9fc4af40fd-survivor-b","aminoId":"sm730b3f9fc4af4_fnuj5","avatarUrl":"","bannerUrl":"","bio":"","level":1,"xp":0}} | نجح |  |
| قوائم متابعة قبل الحذف | GET /users/MZHAZU14E1iM3dDpXj8o/followers | 200 | 200 {"userIds":["NpnPyBp07mq669MASMUi","8EWs72fkefcbBKK3nMru"]} | نجح |  |
| قوائم متابعة قبل الحذف | GET /users/MZHAZU14E1iM3dDpXj8o/following | 200 | 200 {"userIds":["NpnPyBp07mq669MASMUi","8EWs72fkefcbBKK3nMru"]} | نجح |  |
| عدادات متابعة قبل الحذف | GET /me/profile | followersCount equals listed-row COUNT | 200 followersCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة قبل الحذف | GET /me/profile | followingCount equals listed-row COUNT | 200 followingCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/MZHAZU14E1iM3dDpXj8o/membership | 200 | 200 {"membership":{"communityId":"Ij36JpgyCEnNw9Zb3CMI","role":"member","joinedAt":1791438248543,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/MZHAZU14E1iM3dDpXj8o/followers | 200 | 200 {"userIds":["NpnPyBp07mq669MASMUi","8EWs72fkefcbBKK3nMru"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/MZHAZU14E1iM3dDpXj8o/following | 200 | 200 {"userIds":["NpnPyBp07mq669MASMUi","8EWs72fkefcbBKK3nMru"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/MZHAZU14E1iM3dDpXj8o/membership | followersCount equals listed-row COUNT | 200 followersCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/MZHAZU14E1iM3dDpXj8o/membership | followingCount equals listed-row COUNT | 200 followingCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| حذف مستخدم عادي | DELETE /auth/account | 200 | 200 {"ok":true} | نجح | عضو عادي له إعجابات وتعليقات وعضوية ومنشورات دردشة ومتابعات |
| عدادات بعد الحذف | GET /posts/BaCXWstrBHo2ZFNzu6hi | 200 | 200 {"post":{"id":"BaCXWstrBHo2ZFNzu6hi","communityId":"Ij36JpgyCEnNw9Zb3CMI","type":"image","authorId":"8EWs72fkefcbBKK3nMru","createdAt":1791438248560,"likesCount":1,"commentsCount":2,"title":"Counter post 730b3f9fc4af40fd | نجح |  |
| عدادات بعد الحذف | GET /posts/BaCXWstrBHo2ZFNzu6hi/likers | 200 | 200 {"userIds":["MZHAZU14E1iM3dDpXj8o"]} | نجح |  |
| عدادات بعد الحذف | GET /posts/BaCXWstrBHo2ZFNzu6hi/comments?pageSize=50 | 200 | 200 {"comments":[{"id":"j79OIuzwHxXEV5JOXeDk","postId":"BaCXWstrBHo2ZFNzu6hi","authorId":"8EWs72fkefcbBKK3nMru","text":"Owner comment 730b3f9fc4af40fd","createdAt":1791438248802},{"id":"LRCsRjmLt2HuvXzKK6IW","postId":"BaCXWs | نجح |  |
| عدادات بعد الحذف | GET /posts/BaCXWstrBHo2ZFNzu6hi | likesCount equals listed-row COUNT | 200 likesCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات بعد الحذف | GET /posts/BaCXWstrBHo2ZFNzu6hi | commentsCount equals listed-row COUNT | 200 commentsCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات التصويت بعد الحذف | GET /posts/5GfdXm4UKq0z7Yf3DFtm | 200 | 200 {"post":{"id":"5GfdXm4UKq0z7Yf3DFtm","communityId":"Ij36JpgyCEnNw9Zb3CMI","type":"poll","authorId":"8EWs72fkefcbBKK3nMru","createdAt":1791438248576,"likesCount":0,"commentsCount":0,"title":"Counter poll 730b3f9fc4af40fd" | نجح |  |
| عدادات التصويت بعد الحذف | GET /me/post-states?postIds=5GfdXm4UKq0z7Yf3DFtm&pollPostIds=5GfdXm4UKq0z7Yf3DFtm | 200 | 200 {"likedIds":[],"savedIds":[],"votes":{"5GfdXm4UKq0z7Yf3DFtm":"yes-730b3f9fc4af40fd"}} | نجح |  |
| عدادات التصويت بعد الحذف | GET /posts/5GfdXm4UKq0z7Yf3DFtm | votesTotal matches expected value | 200 votesTotal=1 | نجح | العدد يطابق الأصوات التي أُنشئت عبر API |
| عدادات التصويت بعد الحذف | GET /posts/5GfdXm4UKq0z7Yf3DFtm | optionVotes.yes-730b3f9fc4af40fd matches expected value | 200 optionVotes.yes-730b3f9fc4af40fd=1 | نجح | العدد يطابق أصوات الخيار عبر API |
| عدادات التصويت بعد الحذف | GET /me/post-states?postIds=5GfdXm4UKq0z7Yf3DFtm&pollPostIds=5GfdXm4UKq0z7Yf3DFtm | surviving voter option matches expected value | 200 surviving voter option="yes-730b3f9fc4af40fd" | نجح | تأكد بقاء تصويت العضو الآخر بعد حذف المستخدم |
| عدادات بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI | 200 | 200 {"community":{"id":"Ij36JpgyCEnNw9Zb3CMI","name":"Smoke counter-check 730b3f9fc4af40fd","nameLower":"smoke counter-check 730b3f9fc4af40fd","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https | نجح |  |
| عدادات بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members?pageSize=50 | 200 | 200 {"members":[{"uid":"8EWs72fkefcbBKK3nMru","joinedAt":1791438248508},{"uid":"MZHAZU14E1iM3dDpXj8o","joinedAt":1791438248543}],"nextCursor":null} | نجح |  |
| عدادات بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI | membersCount equals listed-row COUNT | 200 membersCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات بعد الحذف | GET /chats/yXyF17S0G37deb9gKYy9 | 200 | 200 {"chat":{"id":"yXyF17S0G37deb9gKYy9","communityId":"Ij36JpgyCEnNw9Zb3CMI","type":"public","name":"Counter chat 730b3f9fc4af40fd","bio":"","coverUrl":"","iconUrl":"","createdBy":"8EWs72fkefcbBKK3nMru"}} | نجح |  |
| عدادات بعد الحذف | GET /chats/yXyF17S0G37deb9gKYy9/members/preview | 200 | 200 {"members":[{"uid":"8EWs72fkefcbBKK3nMru","joinedAt":1791438248594,"isCoHost":false},{"uid":"MZHAZU14E1iM3dDpXj8o","joinedAt":1791438248629,"isCoHost":false}]} | نجح |  |
| عدادات بعد الحذف | GET /chats/yXyF17S0G37deb9gKYy9 | membersCount equals listed-row COUNT | 200 membersCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| آخر رسالة بعد الحذف | GET /chats/yXyF17S0G37deb9gKYy9/messages/older?beforeCreatedAt=1791438309248&pageSize=50 | 200 | 200 {"messages":[{"id":"TA98sCcaiNFqWRaFQygY","type":"public","kind":"text","senderId":"8EWs72fkefcbBKK3nMru","text":"Surviving message 730b3f9fc4af40fd","createdAt":1791438248649}]} | نجح |  |
| آخر رسالة بعد الحذف | GET /chats/yXyF17S0G37deb9gKYy9 | lastMessageText matches expected value | 200 lastMessageText="Surviving message 730b3f9fc4af40fd" | نجح | قورنت قيمة الملخص بأحدث رسالة باقية في قائمة الرسائل |
| عدادات متابعة بعد الحذف | GET /me/profile | 200 | 200 {"profile":{"id":"8EWs72fkefcbBKK3nMru","username":"sm-730b3f9fc4af40fd-owner-b","aminoId":"sm730b3f9fc4af4_3g9fw","avatarUrl":"","bannerUrl":"","bio":"","level":1,"xp":0}} | نجح |  |
| قوائم متابعة بعد الحذف | GET /users/8EWs72fkefcbBKK3nMru/followers | 200 | 200 {"userIds":["MZHAZU14E1iM3dDpXj8o"]} | نجح |  |
| قوائم متابعة بعد الحذف | GET /users/8EWs72fkefcbBKK3nMru/following | 200 | 200 {"userIds":["MZHAZU14E1iM3dDpXj8o"]} | نجح |  |
| عدادات متابعة بعد الحذف | GET /me/profile | followersCount equals listed-row COUNT | 200 followersCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة بعد الحذف | GET /me/profile | followingCount equals listed-row COUNT | 200 followingCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/8EWs72fkefcbBKK3nMru/membership | 200 | 200 {"membership":{"communityId":"Ij36JpgyCEnNw9Zb3CMI","role":"owner","joinedAt":1791438248508,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/8EWs72fkefcbBKK3nMru/followers | 200 | 200 {"userIds":["MZHAZU14E1iM3dDpXj8o"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/8EWs72fkefcbBKK3nMru/following | 200 | 200 {"userIds":["MZHAZU14E1iM3dDpXj8o"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/8EWs72fkefcbBKK3nMru/membership | followersCount equals listed-row COUNT | 200 followersCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/8EWs72fkefcbBKK3nMru/membership | followingCount equals listed-row COUNT | 200 followingCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة بعد الحذف | GET /me/profile | 200 | 200 {"profile":{"id":"MZHAZU14E1iM3dDpXj8o","username":"sm-730b3f9fc4af40fd-survivor-b","aminoId":"sm730b3f9fc4af4_fnuj5","avatarUrl":"","bannerUrl":"","bio":"","level":1,"xp":0}} | نجح |  |
| قوائم متابعة بعد الحذف | GET /users/MZHAZU14E1iM3dDpXj8o/followers | 200 | 200 {"userIds":["8EWs72fkefcbBKK3nMru"]} | نجح |  |
| قوائم متابعة بعد الحذف | GET /users/MZHAZU14E1iM3dDpXj8o/following | 200 | 200 {"userIds":["8EWs72fkefcbBKK3nMru"]} | نجح |  |
| عدادات متابعة بعد الحذف | GET /me/profile | followersCount equals listed-row COUNT | 200 followersCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة بعد الحذف | GET /me/profile | followingCount equals listed-row COUNT | 200 followingCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/MZHAZU14E1iM3dDpXj8o/membership | 200 | 200 {"membership":{"communityId":"Ij36JpgyCEnNw9Zb3CMI","role":"member","joinedAt":1791438248543,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/MZHAZU14E1iM3dDpXj8o/followers | 200 | 200 {"userIds":["8EWs72fkefcbBKK3nMru"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/MZHAZU14E1iM3dDpXj8o/following | 200 | 200 {"userIds":["8EWs72fkefcbBKK3nMru"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/MZHAZU14E1iM3dDpXj8o/membership | followersCount equals listed-row COUNT | 200 followersCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/Ij36JpgyCEnNw9Zb3CMI/members/MZHAZU14E1iM3dDpXj8o/membership | followingCount equals listed-row COUNT | 200 followingCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"NBG0LtsOhJQ2pCIOy0DM","displayName":"sm-730b3f9fc4af40fd-owner-c","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"a8ibDKJGy8E1uFbNfn0h","displayName":"sm-730b3f9fc4af40fd-host-c","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /communities | 201 | 201 {"community":{"id":"AHdbJusnJaxfK0jm1v3x","name":"Smoke host-delete 730b3f9fc4af40fd","nameLower":"smoke host-delete 730b3f9fc4af40fd","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://e | نجح |  |
| حذف مضيف دردشة عامة - تجهيز | POST /communities/AHdbJusnJaxfK0jm1v3x/join | 200 | 200 {"ok":true} | نجح |  |
| حذف مضيف دردشة عامة | POST /communities/AHdbJusnJaxfK0jm1v3x/chats | 201 | 201 {"chat":{"id":"31VoVP1uzzY07oHw5n1Q","communityId":"AHdbJusnJaxfK0jm1v3x","type":"public","name":"Hosted chat 730b3f9fc4af40fd","bio":"","coverUrl":"","iconUrl":"","createdBy":"NBG0LtsOhJQ2pCIOy0DM"}} | نجح |  |
| حذف مضيف دردشة عامة | POST /chats/31VoVP1uzzY07oHw5n1Q/join | 200 | 200 {"ok":true} | نجح |  |
| حذف مضيف دردشة عامة | POST /chats/31VoVP1uzzY07oHw5n1Q/host | 200 | 200 {"ok":true} | نجح |  |
| حذف مضيف دردشة عامة | DELETE /auth/account | 200 | 200 {"ok":true} | نجح |  |
| حذف مضيف دردشة عامة | GET /chats/31VoVP1uzzY07oHw5n1Q | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح |  |
| حذف مضيف دردشة عامة | GET /communities/AHdbJusnJaxfK0jm1v3x | 200 | 200 {"community":{"id":"AHdbJusnJaxfK0jm1v3x","name":"Smoke host-delete 730b3f9fc4af40fd","nameLower":"smoke host-delete 730b3f9fc4af40fd","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://e | نجح | يُحذف chat المستضاف وحده ويبقى المنتدى |

## الأعطال حسب الخطورة

لم تُسجَّل إخفاقات ضمن الحالات التي نفذها هذا السكربت.

## لم يُنفَّذ

- تأكيد إعادة تعيين كلمة المرور بنجاح: لا يوجد reset token قابل للاسترجاع عبر API، ولم يُقرأ البريد أو الإعدادات السرية.
- تدفق OAuth ناجح: يتطلب اعتماداً خارجياً من Google؛ اقتصر الاختبار على redirect المحلي وحالة callback غير الصالحة.
