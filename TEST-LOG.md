# سجل اختبار API Smoke

- وقت التشغيل: 2026-11-26T19:06:06.241Z
- الخادم: http://localhost:8080
- عدد الطلبات/الفحوص: 343
- نجح: 335 | فشل: 5 | لم يُنفَّذ: 3
- بيانات الدخول لا تُسجَّل. أُنشئت حسابات اختبار بأسماء فريدة، وتُركت بيانات الاختبار كما هي.

| الميزة | الطلب (الطريقة والمسار) | المتوقع | الفعلي (الحالة وجزء من الرد) | النتيجة (نجح / فشل / لم يُنفَّذ) | ملاحظة |
|---|---|---|---|---|---|
| تشغيل الخادم | GET /health | 200 | 200 {"ok":true} | نجح |  |
| معالجة أخطاء الطلب | POST /auth/login | 400 | 400 {"error":{"code":"request/invalid-json","message":"Invalid request"}} | نجح |  |
| معالجة أخطاء الطلب | GET /auth/login | error.code matches expected value | 400 error.code="request/invalid-json" | نجح | ترويسة JSON تالفة |
| معالجة أخطاء الطلب | POST /auth/login | 413 | 413 {"error":{"code":"request/body-too-large","message":"Invalid request"}} | نجح | جسم يتجاوز حد Fastify الافتراضي |
| معالجة أخطاء الطلب | GET /auth/login | error.code matches expected value | 413 error.code="request/body-too-large" | نجح | جسم أكبر من الحد |
| معالجة أخطاء الطلب | POST /auth/login | 415 | 415 {"error":{"code":"request/unsupported-media-type","message":"Invalid request"}} | نجح |  |
| معالجة أخطاء الطلب | GET /auth/login | error.code matches expected value | 415 error.code="request/unsupported-media-type" | نجح | نوع محتوى غير مدعوم |
| معالجة أخطاء الطلب | GET /missing-route-a506da4b8c4848d3 | 404 | 404 {"error":{"code":"route/not-found","message":"Route not found"}} | نجح |  |
| معالجة أخطاء الطلب | GET /missing-route-a506da4b8c4848d3 | error.code matches expected value | 404 error.code="route/not-found" | نجح | مسار غير موجود |
| المصادقة | POST /auth/register | 200 | 200 {"user":{"uid":"LpitoG9ZWmhsC7ZBeqWw","displayName":"smoke-a506da4b8c4848d3-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | POST /auth/register | 200 | 200 {"user":{"uid":"gyQkL3nmBQkAT8Vl292K","displayName":"smoke-a506da4b8c4848d3-b","photoURL":null,"authProvider":"password"}} | نجح |  |
| حد اسم المستخدم | POST /auth/register | 200 | 200 {"user":{"uid":"QZK0pfw9JEOT3Fz5g1IY","displayName":"uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu","photoURL":null,"authProvider":"password"}} | نجح | username بطول 50 حرفاً |
| حد اسم المستخدم | POST /auth/register | 400 | 400 {"error":{"code":"auth/invalid-input","message":"String must contain at most 50 character(s)"}} | نجح | username بطول 51 حرفاً |
| تنظيف اختبار حد اسم المستخدم | DELETE /auth/account | 200 | 200 {"ok":true} | نجح | حذف حساب الاختبار الذي سُجّل باسم من 50 حرفاً |
| المصادقة | POST /auth/register | 400 | 400 {"error":{"code":"auth/invalid-input","message":"Invalid email"}} | نجح | مدخل غير صالح |
| المصادقة | POST /auth/login | 200 | 200 {"user":{"uid":"LpitoG9ZWmhsC7ZBeqWw","displayName":"smoke-a506da4b8c4848d3-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | POST /auth/login | 401 | 401 {"error":{"code":"auth/invalid-credentials","message":"Invalid email or password"}} | نجح | كلمة مرور خاطئة |
| المصادقة | GET /auth/me | 200 | 200 {"user":{"uid":"LpitoG9ZWmhsC7ZBeqWw","displayName":"smoke-a506da4b8c4848d3-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | GET /auth/me | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | بلا كوكي جلسة |
| تزامن تجديد الجلسة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح | الطلب المتزامن 1 باستخدام رمز التجديد نفسه |
| تزامن تجديد الجلسة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح | الطلب المتزامن 2 باستخدام رمز التجديد نفسه |
| تزامن تجديد الجلسة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح | الطلب المتزامن 3 باستخدام رمز التجديد نفسه |
| تزامن تجديد الجلسة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح | الطلب المتزامن 4 باستخدام رمز التجديد نفسه |
| تزامن تجديد الجلسة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح | الطلب المتزامن 5 باستخدام رمز التجديد نفسه |
| تزامن تجديد الجلسة | GET /auth/me | 200 | 200 {"user":{"uid":"LpitoG9ZWmhsC7ZBeqWw","displayName":"smoke-a506da4b8c4848d3-a","photoURL":null,"authProvider":"password"}} | نجح | الكوكيز الناتجة من طلب تجديد متزامن ما زالت صالحة |
| المصادقة | POST /auth/refresh | 400 | 400 {"error":{"code":"auth/missing-refresh-token","message":"Missing refresh token"}} | نجح | بلا refresh cookie |
| مهلة إعادة استخدام الجلسة | POST /auth/register | 200 | 200 {"user":{"uid":"ZbuvIymOmoMJ5couKPgq","displayName":"sm-a506da4b8c4848d3-grace","photoURL":null,"authProvider":"password"}} | نجح |  |
| مهلة إعادة استخدام الجلسة | POST /auth/login | 200 | 200 {"user":{"uid":"ZbuvIymOmoMJ5couKPgq","displayName":"sm-a506da4b8c4848d3-grace","photoURL":null,"authProvider":"password"}} | نجح | إنشاء جلسة ثانية للتحقق من إلغاء جميع الجلسات عند إعادة الاستخدام المتأخر |
| مهلة إعادة استخدام الجلسة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح | تدوير الرمز الأصلي مرة واحدة |
| مهلة إعادة استخدام الجلسة | POST /auth/refresh | 401 | 401 {"error":{"code":"auth/session-reuse-detected","message":"Session invalidated for security — please log in again"}} | نجح | إعادة استعمال الرمز بعد مهلة 10 ثانية |
| مهلة إعادة استخدام الجلسة | POST /auth/refresh | error.code matches expected value | 401 error.code="auth/session-reuse-detected" | نجح | إعادة الاستخدام بعد انتهاء المهلة تُبطل سلسلة الجلسات |
| مهلة إعادة استخدام الجلسة | GET /auth/me | 401 | 401 {"error":{"code":"auth/invalid-access-token","message":"Unauthorized"}} | نجح | إلغاء الجلسة الناتجة عن التدوير بعد اكتشاف إعادة الاستخدام |
| مهلة إعادة استخدام الجلسة | GET /auth/me | 401 | 401 {"error":{"code":"auth/invalid-access-token","message":"Unauthorized"}} | نجح | إلغاء الجلسة الثانية للمستخدم نفسه |
| إعادة استخدام رمز تسجيل الخروج | POST /auth/register | 200 | 200 {"user":{"uid":"1eYxCJNDDCYXL4yd3s9V","displayName":"sm-a506da4b8c4848d3-logout","photoURL":null,"authProvider":"password"}} | نجح |  |
| إعادة استخدام رمز تسجيل الخروج | POST /auth/logout | 200 | 200 {"ok":true} | نجح |  |
| إعادة استخدام رمز تسجيل الخروج | POST /auth/refresh | 401 | 401 {"error":{"code":"auth/session-reuse-detected","message":"Session invalidated for security — please log in again"}} | نجح | رمز أُلغي بتسجيل الخروج لا يستفيد من مهلة إعادة الاستخدام |
| إعادة استخدام رمز تسجيل الخروج | POST /auth/refresh | error.code matches expected value | 401 error.code="auth/session-reuse-detected" | نجح | لا توجد جلسة فرعية ناتجة عن تدوير الرمز |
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
| الملف الشخصي | GET /me/profile | 200 | 200 {"profile":{"id":"LpitoG9ZWmhsC7ZBeqWw","username":"smoke-a506da4b8c4848d3-a","aminoId":"smokea506da4b8c_fwexn","avatarUrl":"","bannerUrl":"","bio":"","level":1,"xp":0}} | نجح |  |
| الملف الشخصي | GET /me/profile | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الملف الشخصي | PATCH /me/profile | 200 | 200 {"ok":true} | نجح |  |
| حد اسم المستخدم | PATCH /me/profile | 200 | 200 {"ok":true} | نجح | username بطول 50 حرفاً |
| حد اسم المستخدم | PATCH /me/profile | 400 | 400 {"error":{"code":"profile/invalid-input","message":"String must contain at most 50 character(s)"}} | نجح | username بطول 51 حرفاً |
| حد اسم المستخدم | PATCH /me/profile | 200 | 200 {"ok":true} | نجح | إعادة اسم حساب الاختبار إلى قيمته الأصلية |
| الملف الشخصي | PATCH /me/profile | 400 | 400 {"error":{"code":"profile/invalid-input","message":"String must contain at least 1 character(s)"}} | نجح |  |
| الملف الشخصي وXP | POST /me/xp/daily-login | 200 | 200 {"awarded":true,"xpAwarded":12,"newXp":12,"newLevel":1} | نجح |  |
| الملف الشخصي وXP | POST /me/xp/daily-login | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الملف الشخصي | GET /me/profile/amino-id-available?aminoId=smoke-a506da4b8c4848d3 | 200 | 200 {"taken":false} | نجح |  |
| الملف الشخصي | GET /me/profile/amino-id-available | 400 | 400 {"error":{"code":"profile/invalid-input","message":"Required"}} | نجح |  |
| الملف الشخصي | GET /users?ids=LpitoG9ZWmhsC7ZBeqWw%2CgyQkL3nmBQkAT8Vl292K | 200 | 200 {"profiles":[{"uid":"LpitoG9ZWmhsC7ZBeqWw","username":"smoke-a506da4b8c4848d3-a","displayName":"smoke-a506da4b8c4848d3-a","bio":"smoke-a506da4b8c4848d3","level":1,"xp":12},{"uid":"gyQkL3nmBQkAT8Vl292K","username":"smoke- | نجح |  |
| الملف الشخصي | GET /users | 400 | 400 {"error":{"code":"profile/invalid-input","message":"Required"}} | نجح |  |
| الملف الشخصي | GET /users/gyQkL3nmBQkAT8Vl292K | 200 | 200 {"profile":{"uid":"gyQkL3nmBQkAT8Vl292K","username":"smoke-a506da4b8c4848d3-b","displayName":"smoke-a506da4b8c4848d3-b","level":1,"xp":0}} | نجح |  |
| الملف الشخصي | GET /users/a506da4b8c4848d3-missing | 404 | 404 {"error":{"code":"profile/not-found","message":"User not found"}} | نجح |  |
| المتابعة | GET /users/LpitoG9ZWmhsC7ZBeqWw/followers | 200 | 200 {"userIds":[]} | نجح |  |
| المتابعة | GET /users/LpitoG9ZWmhsC7ZBeqWw/following | 200 | 200 {"userIds":[]} | نجح |  |
| المتابعة | POST /users/gyQkL3nmBQkAT8Vl292K/follow | 200 | 200 {"ok":true} | نجح |  |
| المتابعة | GET /users/gyQkL3nmBQkAT8Vl292K/is-following | 200 | 200 {"isFollowing":true} | نجح |  |
| المتابعة | POST /users/gyQkL3nmBQkAT8Vl292K/unfollow | 200 | 200 {"ok":true} | نجح |  |
| المتابعة | POST /users/gyQkL3nmBQkAT8Vl292K/follow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الإعدادات | GET /me/settings | 200 | 200 {"settings":{"notificationsEnabled":true,"chatRequestPolicy":"all","blockedUsers":[]}} | نجح |  |
| الإعدادات | PATCH /me/settings/notifications | 200 | 200 {"ok":true} | نجح |  |
| الإعدادات | PATCH /me/settings/notifications | 400 | 400 {"error":{"code":"settings/invalid-input","message":"Expected boolean, received string"}} | نجح |  |
| الإعدادات | PATCH /me/settings/chat-permission | 200 | 200 {"ok":true} | نجح |  |
| الإعدادات | PATCH /me/settings/chat-permission | 400 | 400 {"error":{"code":"settings/invalid-input","message":"Invalid enum value. Expected 'all' \| 'following' \| 'off', received 'invalid'"}} | نجح |  |
| الإعدادات | DELETE /me/settings/blocked-users/gyQkL3nmBQkAT8Vl292K | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | POST /communities | 201 | 201 {"community":{"id":"gW9Ci7EStsD9b2Vt0hgL","name":"Smoke a506da4b8c4848d3","nameLower":"smoke a506da4b8c4848d3","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.invalid/icon.png" | نجح |  |
| المنتديات | POST /communities | 400 | 400 {"error":{"code":"communities/invalid-input","message":"String must contain at least 1 character(s)"}} | نجح |  |
| رفض بلا جلسة | GET /auth/me | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /auth/change-password | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /auth/account | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /auth/verify-password | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/gW9Ci7EStsD9b2Vt0hgL/membership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/join | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/leave | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/kick | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /communities/gW9Ci7EStsD9b2Vt0hgL/profile | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/follow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/unfollow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/is-following | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/communities | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/communities/stream | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/chats | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /chats/a506da4b8c4848d3-chat | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /chats/a506da4b8c4848d3-chat | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/join | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/leave | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/messages | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/messages/image | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/messages/audio | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /chats/a506da4b8c4848d3-chat/messages/a506da4b8c4848d3-message | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /chats/a506da4b8c4848d3-chat/messages/older | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /chats/a506da4b8c4848d3-chat/messages/stream | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/private-chats | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/accept-request | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/leave-with-notice | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /chats/a506da4b8c4848d3-chat/membership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /chats/a506da4b8c4848d3-chat/membership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/gW9Ci7EStsD9b2Vt0hgL/my-chats | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/host | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/claim-ownership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/co-hosts/gyQkL3nmBQkAT8Vl292K/invite | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/co-hosts/accept | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/co-hosts/decline | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /chats/a506da4b8c4848d3-chat/co-hosts/gyQkL3nmBQkAT8Vl292K | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/members/gyQkL3nmBQkAT8Vl292K/kick | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/a506da4b8c4848d3-chat/members/gyQkL3nmBQkAT8Vl292K/ban | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /chats/a506da4b8c4848d3-chat/members/gyQkL3nmBQkAT8Vl292K/ban | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/presence/heartbeat | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /communities/gW9Ci7EStsD9b2Vt0hgL/presence | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/gW9Ci7EStsD9b2Vt0hgL/presence/online | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/posts | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /posts/a506da4b8c4848d3-post | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/a506da4b8c4848d3-post/like | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/a506da4b8c4848d3-post/unlike | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/a506da4b8c4848d3-post/save | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/a506da4b8c4848d3-post/unsave | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/post-states | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/a506da4b8c4848d3-post/vote | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/gW9Ci7EStsD9b2Vt0hgL/saved-posts | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/a506da4b8c4848d3-post/comments | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /posts/a506da4b8c4848d3-post/comments/a506da4b8c4848d3-comment | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall/a506da4b8c4848d3-wall-comment | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/profile | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /me/profile | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /me/xp/daily-login | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/profile/amino-id-available | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /users/gyQkL3nmBQkAT8Vl292K/follow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /users/gyQkL3nmBQkAT8Vl292K/unfollow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /users/gyQkL3nmBQkAT8Vl292K/is-following | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/settings | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /me/settings/notifications | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /me/settings/chat-permission | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /me/settings/blocked-users/gyQkL3nmBQkAT8Vl292K | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| المنتديات | GET /communities | 200 | 200 {"communities":[{"id":"gW9Ci7EStsD9b2Vt0hgL","name":"Smoke a506da4b8c4848d3","nameLower":"smoke a506da4b8c4848d3","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.invalid/icon.p | نجح |  |
| المنتديات | GET /communities/search?q=Smoke%20a506da4b8c4848d3 | 200 | 200 {"communities":[{"id":"gW9Ci7EStsD9b2Vt0hgL","name":"Smoke a506da4b8c4848d3","nameLower":"smoke a506da4b8c4848d3","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.invalid/icon.p | نجح |  |
| المنتديات | GET /communities/search | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Required"}} | نجح |  |
| المنتديات | GET /communities/gW9Ci7EStsD9b2Vt0hgL | 200 | 200 {"community":{"id":"gW9Ci7EStsD9b2Vt0hgL","name":"Smoke a506da4b8c4848d3","nameLower":"smoke a506da4b8c4848d3","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.invalid/icon.png" | نجح |  |
| المنتديات | GET /communities/a506da4b8c4848d3-missing | 404 | 404 {"error":{"code":"communities/not-found","message":"Community not found"}} | نجح |  |
| المنتديات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/membership | 200 | 200 {"membership":{"communityId":"gW9Ci7EStsD9b2Vt0hgL","role":"owner","joinedAt":1795719962614,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| المنتديات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/membership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| المنتديات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members | 200 | 200 {"members":[{"uid":"LpitoG9ZWmhsC7ZBeqWw","joinedAt":1795719962614}],"nextCursor":null} | نجح |  |
| المنتديات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members?pageSize=0 | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Number must be greater than 0"}} | نجح |  |
| المنتديات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/new | 200 | 200 {"members":[{"uid":"LpitoG9ZWmhsC7ZBeqWw","joinedAt":1795719962614}]} | نجح |  |
| المنتديات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/leaders | 200 | 200 {"leaders":[{"uid":"LpitoG9ZWmhsC7ZBeqWw","role":"owner"}]} | نجح |  |
| المنتديات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/join | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/join | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| المنتديات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/membership | 200 | 200 {"membership":{"communityId":"gW9Ci7EStsD9b2Vt0hgL","role":"member","joinedAt":1795719963089,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| المنتديات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/follow | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/is-following | 200 | 200 {"isFollowing":true} | نجح |  |
| المنتديات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/unfollow | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/following | 200 | 200 {"userIds":[]} | نجح |  |
| المنتديات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/following?limit=0 | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Number must be greater than 0"}} | نجح |  |
| المنتديات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/followers | 200 | 200 {"userIds":[]} | نجح |  |
| المنتديات | GET /me/communities | 200 | 200 {"communities":[{"community":{"id":"gW9Ci7EStsD9b2Vt0hgL","name":"Smoke a506da4b8c4848d3","nameLower":"smoke a506da4b8c4848d3","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.i | نجح |  |
| المنتديات | PATCH /communities/gW9Ci7EStsD9b2Vt0hgL/profile | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/leave | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/join | 200 | 200 {"ok":true} | نجح |  |
| الحضور | POST /communities/gW9Ci7EStsD9b2Vt0hgL/presence/heartbeat | 200 | 200 {"ok":true} | نجح |  |
| الحضور | POST /communities/gW9Ci7EStsD9b2Vt0hgL/presence/heartbeat | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الحضور | GET /communities/gW9Ci7EStsD9b2Vt0hgL/presence/online | 200 | 200 {"userIds":["gyQkL3nmBQkAT8Vl292K"]} | نجح |  |
| الحضور | DELETE /communities/gW9Ci7EStsD9b2Vt0hgL/presence | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/posts | 201 | 201 {"post":{"id":"roxAFt3tgTfYO7aWBxvi","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"image","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963429,"likesCount":0,"commentsCount":0,"title":"Image a506da4b8c4848d3"}} | نجح | إنشاء image |
| المنشورات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/posts | 201 | 201 {"post":{"id":"UglRcoaXCyMKzcBhnEFf","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"question","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963479,"likesCount":0,"commentsCount":0,"title":"Question a506da4b8c4848d3" | نجح | إنشاء question |
| المنشورات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/posts | 201 | 201 {"post":{"id":"su1lvfsVxtUM2wv2rjly","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"poll","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963505,"likesCount":0,"commentsCount":0,"title":"Poll a506da4b8c4848d3"}} | نجح | إنشاء poll |
| المنشورات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/posts | 201 | 201 {"post":{"id":"dCNWTFUtf6QDU3P3oJYY","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"blog","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963529,"likesCount":0,"commentsCount":0,"title":"Blog a506da4b8c4848d3"}} | نجح | إنشاء blog |
| المنشورات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/posts | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid discriminator value. Expected 'image' \| 'question' \| 'poll' \| 'blog'"}} | نجح |  |
| التحقق من خيارات الاستطلاع | POST /communities/gW9Ci7EStsD9b2Vt0hgL/posts | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Duplicate poll option id \"same-a506da4b8c4848d3\""}} | نجح | معرّفا خيار مكرران |
| التحقق من خيارات الاستطلاع | POST /communities/gW9Ci7EStsD9b2Vt0hgL/posts | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Poll option id \"constructor\" is reserved"}} | نجح | معرّف خيار محجوز |
| المنشورات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/posts | 200 | 200 {"posts":[{"id":"dCNWTFUtf6QDU3P3oJYY","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"blog","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963529,"likesCount":0,"commentsCount":0,"title":"Blog a506da4b8c4848d3"},{"id | نجح |  |
| المنشورات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/posts?mode=invalid | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid enum value. Expected 'latest' \| 'featured', received 'invalid'"}} | نجح |  |
| المنشورات | GET /posts/roxAFt3tgTfYO7aWBxvi | 200 | 200 {"post":{"id":"roxAFt3tgTfYO7aWBxvi","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"image","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963429,"likesCount":0,"commentsCount":0,"title":"Image a506da4b8c4848d3"}} | نجح |  |
| المنشورات | GET /posts/a506da4b8c4848d3-missing | 404 | 404 {"error":{"code":"posts/not-found","message":"Post not found"}} | نجح |  |
| صلاحية التفاعل مع المنشورات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/leave | 200 | 200 {"ok":true} | نجح | إزالة عضوية المستخدم الثاني قبل اختبارات الرفض |
| صلاحية التفاعل مع المنشورات | POST /posts/roxAFt3tgTfYO7aWBxvi/like | 403 | 403 {"error":{"code":"posts/not-a-community-member","message":"You must be a member of this community"}} | نجح | غير عضو لا يستطيع الإعجاب |
| صلاحية التفاعل مع المنشورات | POST /posts/roxAFt3tgTfYO7aWBxvi/save | 403 | 403 {"error":{"code":"posts/not-a-community-member","message":"You must be a member of this community"}} | نجح | غير عضو لا يستطيع الحفظ |
| صلاحية التفاعل مع المنشورات | POST /posts/su1lvfsVxtUM2wv2rjly/vote | 403 | 403 {"error":{"code":"posts/not-a-community-member","message":"You must be a member of this community"}} | نجح | غير عضو لا يستطيع التصويت |
| صلاحية التفاعل مع المنشورات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/join | 200 | 200 {"ok":true} | نجح | إعادة المستخدم الثاني للعضوية للتحقق من التفاعلات المسموحة |
| المنشورات | POST /posts/roxAFt3tgTfYO7aWBxvi/like | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | GET /posts/roxAFt3tgTfYO7aWBxvi/likers | 200 | 200 {"userIds":["gyQkL3nmBQkAT8Vl292K"]} | نجح |  |
| المنشورات | GET /posts/roxAFt3tgTfYO7aWBxvi/likers?max=0 | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Number must be greater than 0"}} | نجح |  |
| المنشورات | POST /posts/roxAFt3tgTfYO7aWBxvi/unlike | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | POST /posts/roxAFt3tgTfYO7aWBxvi/save | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | GET /communities/gW9Ci7EStsD9b2Vt0hgL/saved-posts | 200 | 200 {"posts":[{"id":"roxAFt3tgTfYO7aWBxvi","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"image","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963429,"likesCount":0,"commentsCount":0,"title":"Image a506da4b8c4848d3"}]," | نجح |  |
| المنشورات | POST /posts/roxAFt3tgTfYO7aWBxvi/unsave | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | GET /me/post-states?postIds=roxAFt3tgTfYO7aWBxvi,UglRcoaXCyMKzcBhnEFf,su1lvfsVxtUM2wv2rjly,dCNWTFUtf6QDU3P3oJYY&pollPostIds=su1lvfsVxtUM2wv2rjly | 200 | 200 {"likedIds":[],"savedIds":[],"votes":{}} | نجح |  |
| المنشورات | GET /me/post-states | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Required"}} | نجح |  |
| التحقق من خيار التصويت | GET /posts/su1lvfsVxtUM2wv2rjly | 200 | 200 {"post":{"id":"su1lvfsVxtUM2wv2rjly","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"poll","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963505,"likesCount":0,"commentsCount":0,"title":"Poll a506da4b8c4848d3"}} | نجح |  |
| التحقق من خيار التصويت | POST /posts/su1lvfsVxtUM2wv2rjly/vote | 400 | 400 {"error":{"code":"posts/invalid-option","message":"Invalid poll option"}} | نجح | رفض اسم خاصية موروثة من النموذج الأولي |
| التحقق من خيار التصويت | GET /posts/su1lvfsVxtUM2wv2rjly | 200 | 200 {"post":{"id":"su1lvfsVxtUM2wv2rjly","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"poll","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963505,"likesCount":0,"commentsCount":0,"title":"Poll a506da4b8c4848d3"}} | نجح |  |
| التحقق من خيار التصويت | GET /posts/su1lvfsVxtUM2wv2rjly | votesTotal matches expected value | 200 votesTotal=0 | نجح | التصويت غير الصالح أُعيد بـ400 ولم يغيّر الإجمالي |
| المنشورات | POST /posts/su1lvfsVxtUM2wv2rjly/vote | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | POST /posts/su1lvfsVxtUM2wv2rjly/vote | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Required"}} | نجح |  |
| التعليقات | POST /posts/roxAFt3tgTfYO7aWBxvi/comments | 201 | 201 {"comment":{"id":"18PHWLts7IXhNt6faFtu","postId":"roxAFt3tgTfYO7aWBxvi","authorId":"gyQkL3nmBQkAT8Vl292K","text":"Comment a506da4b8c4848d3","createdAt":1795719963861}} | نجح |  |
| التعليقات | GET /posts/roxAFt3tgTfYO7aWBxvi/comments | 200 | 200 {"comments":[{"id":"18PHWLts7IXhNt6faFtu","postId":"roxAFt3tgTfYO7aWBxvi","authorId":"gyQkL3nmBQkAT8Vl292K","text":"Comment a506da4b8c4848d3","createdAt":1795719963861}],"nextCursor":null} | نجح |  |
| التعليقات | POST /posts/roxAFt3tgTfYO7aWBxvi/comments | 400 | 400 {"error":{"code":"posts/invalid-input","message":"String must contain at least 1 character(s)"}} | نجح |  |
| التعليقات | DELETE /posts/roxAFt3tgTfYO7aWBxvi/comments/18PHWLts7IXhNt6faFtu | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/posts | 201 | 201 {"post":{"id":"uL58Jnb1fA4DBgUCHBxM","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"image","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963915,"likesCount":0,"commentsCount":0,"title":"Delete a506da4b8c4848d3"}} | نجح |  |
| المنشورات | DELETE /posts/uL58Jnb1fA4DBgUCHBxM | 403 | 403 {"error":{"code":"posts/not-authorized","message":"Only the author or a community leader can delete this post"}} | نجح |  |
| المنشورات | DELETE /posts/uL58Jnb1fA4DBgUCHBxM | 200 | 200 {"ok":true} | نجح |  |
| منشورات عضو المنتدى | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/posts | 200 | 200 {"posts":[{"id":"dCNWTFUtf6QDU3P3oJYY","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"blog","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963529,"likesCount":0,"commentsCount":0,"title":"Blog a506da4b8c4848d3"},{"id | نجح | جلب منشورات عضو المنتدى |
| منشورات عضو المنتدى | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/posts?pageSize=1 | 200 | 200 {"posts":[{"id":"dCNWTFUtf6QDU3P3oJYY","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"blog","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963529,"likesCount":0,"commentsCount":0,"title":"Blog a506da4b8c4848d3"}],"ne | نجح | ترقيم صفحات منشورات عضو المنتدى |
| منشورات عضو المنتدى | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/posts?cursor=1795719963529_dCNWTFUtf6QDU3P3oJYY&pageSize=1 | 200 | 200 {"posts":[{"id":"su1lvfsVxtUM2wv2rjly","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"poll","authorId":"LpitoG9ZWmhsC7ZBeqWw","createdAt":1795719963505,"likesCount":0,"commentsCount":0,"title":"Poll a506da4b8c4848d3"}],"ne | نجح | متابعة ترقيم صفحات منشورات العضو بالمؤشر المركب |
| منشورات عضو المنتدى | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/posts | 200 | 200 {"posts":[],"nextCursor":null} | نجح | منشورات عضو لم ينشر بعد |
| منشورات عضو المنتدى | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/posts?pageSize=0 | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Number must be greater than 0"}} | نجح | pageSize غير صالح |
| منشورات عضو المنتدى | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/posts?cursor=invalid | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid cursor format"}} | نجح | cursor نصي تالف مرفوض |
| منشورات عضو المنتدى | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/posts?cursor=123.45 | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid cursor format"}} | نجح | cursor عشري مرفوض |
| منشورات عضو المنتدى | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/posts?cursor=Infinity | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid cursor format"}} | نجح | cursor لا نهائي مرفوض |
| منشورات عضو المنتدى | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/posts?cursor=-100 | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid cursor format"}} | نجح | cursor سالب مرفوض |
| منشورات عضو المنتدى | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/posts?cursor=123_ | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid cursor format"}} | نجح | cursor مركب ناقص المعرف مرفوض |
| حائط بروفايل العضو | POST /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall | 201 | 201 {"comment":{"id":"fmM8heZIRKIxX5gW6F1o","communityId":"gW9Ci7EStsD9b2Vt0hgL","profileUserId":"LpitoG9ZWmhsC7ZBeqWw","authorId":"gyQkL3nmBQkAT8Vl292K","text":"Wall comment 1 by B a506da4b8c4848d3","createdAt":179571996397 | نجح | عضو يكتب تعليقاً أول على حائط عضو آخر |
| حائط بروفايل العضو | POST /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall | 400 | 400 {"error":{"code":"communities/invalid-input","message":"String must contain at least 1 character(s)"}} | نجح | نص فارغ مرفوض |
| حائط بروفايل العضو | POST /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall | 400 | 400 {"error":{"code":"communities/invalid-input","message":"String must contain at least 1 character(s)"}} | نجح | نص مسافات فقط مرفوض بعد trim |
| حائط بروفايل العضو | POST /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall | 201 | 201 {"comment":{"id":"jrsAWrdpyVCBg0eKmjlP","communityId":"gW9Ci7EStsD9b2Vt0hgL","profileUserId":"LpitoG9ZWmhsC7ZBeqWw","authorId":"gyQkL3nmBQkAT8Vl292K","text":"Wall comment 2 by B a506da4b8c4848d3","createdAt":179571996400 | نجح | عضو يكتب تعليقاً ثانياً على الحائط |
| حائط بروفايل العضو | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall | 200 | 200 {"comments":[{"id":"jrsAWrdpyVCBg0eKmjlP","communityId":"gW9Ci7EStsD9b2Vt0hgL","profileUserId":"LpitoG9ZWmhsC7ZBeqWw","authorId":"gyQkL3nmBQkAT8Vl292K","text":"Wall comment 2 by B a506da4b8c4848d3","createdAt":1795719964 | نجح | جلب تعليقات حائط العضو كاملة |
| حائط بروفايل العضو | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall?pageSize=1 | 200 | 200 {"comments":[{"id":"jrsAWrdpyVCBg0eKmjlP","communityId":"gW9Ci7EStsD9b2Vt0hgL","profileUserId":"LpitoG9ZWmhsC7ZBeqWw","authorId":"gyQkL3nmBQkAT8Vl292K","text":"Wall comment 2 by B a506da4b8c4848d3","createdAt":1795719964 | نجح | ترقيم صفحات تعليقات الحائط الصفحة الأولى |
| حائط بروفايل العضو | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall?cursor=1795719964001_jrsAWrdpyVCBg0eKmjlP&pageSize=1 | 200 | 200 {"comments":[{"id":"fmM8heZIRKIxX5gW6F1o","communityId":"gW9Ci7EStsD9b2Vt0hgL","profileUserId":"LpitoG9ZWmhsC7ZBeqWw","authorId":"gyQkL3nmBQkAT8Vl292K","text":"Wall comment 1 by B a506da4b8c4848d3","createdAt":1795719963 | نجح | ترقيم صفحات تعليقات الحائط الصفحة الثانية بالمؤشر المركب |
| حائط بروفايل العضو | ASSERT cursor pagination integrity | Two distinct comments across page 1 and page 2 | page1=jrsAWrdpyVCBg0eKmjlP, page2=fmM8heZIRKIxX5gW6F1o | نجح | المؤشر المركب جلب تعليقاً مختلفاً دون تكرار أو تفويت |
| حائط بروفايل العضو | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall?cursor=invalid | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Invalid cursor format"}} | نجح | cursor حائط غير صالح مرفوض |
| حائط بروفايل العضو | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall?cursor=123.45 | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Invalid cursor format"}} | نجح | cursor حائط عشري مرفوض |
| حائط بروفايل العضو | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall?cursor=Infinity | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Invalid cursor format"}} | نجح | cursor حائط لا نهائي مرفوض |
| حائط بروفايل العضو | GET /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall?cursor=0 | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Invalid cursor format"}} | نجح | cursor حائط بصفر مرفوض |
| حائط بروفايل العضو | DELETE /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall/fmM8heZIRKIxX5gW6F1o | 200 | 200 {"ok":true} | نجح | صاحب البروفايل يستطيع حذف أي تعليق على حائطه |
| حائط بروفايل العضو | DELETE /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall/jrsAWrdpyVCBg0eKmjlP | 200 | 200 {"ok":true} | نجح | كاتب التعليق يستطيع حذف تعليقه الخاص |
| حائط بروفايل العضو | DELETE /communities/gW9Ci7EStsD9b2Vt0hgL/members/LpitoG9ZWmhsC7ZBeqWw/wall/a506da4b8c4848d3-missing | 404 | 404 {"error":{"code":"communities/comment-not-found","message":"Wall comment not found"}} | نجح | تعليق حائط غير موجود |
| الدردشة العامة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/chats | 201 | 201 {"chat":{"id":"9R8ffROnFtlGx5r7XKzz","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"public","name":"Public a506da4b8c4848d3","bio":"","coverUrl":"","iconUrl":"","createdBy":"LpitoG9ZWmhsC7ZBeqWw"}} | نجح |  |
| الدردشة العامة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/chats | 400 | 400 {"error":{"code":"chat/invalid-input","message":"String must contain at least 1 character(s)"}} | نجح |  |
| الدردشة العامة | GET /communities/gW9Ci7EStsD9b2Vt0hgL/chats | 200 | 200 {"chats":[{"id":"9R8ffROnFtlGx5r7XKzz","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"public","name":"Public a506da4b8c4848d3","bio":"","coverUrl":"","iconUrl":"","createdBy":"LpitoG9ZWmhsC7ZBeqWw"}],"nextCursor":null} | نجح |  |
| الدردشة | GET /chats/9R8ffROnFtlGx5r7XKzz | 200 | 200 {"chat":{"id":"9R8ffROnFtlGx5r7XKzz","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"public","name":"Public a506da4b8c4848d3","bio":"","coverUrl":"","iconUrl":"","createdBy":"LpitoG9ZWmhsC7ZBeqWw"}} | نجح |  |
| الدردشة | GET /chats/a506da4b8c4848d3-missing | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح |  |
| الدردشة | POST /chats/9R8ffROnFtlGx5r7XKzz/join | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | POST /chats/9R8ffROnFtlGx5r7XKzz/join | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الدردشة العامة | PATCH /chats/9R8ffROnFtlGx5r7XKzz | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | POST /chats/9R8ffROnFtlGx5r7XKzz/messages | 201 | 201 {"message":{"id":"CFKmJgwRMB5xolbxrVcy","type":"public","kind":"text","senderId":"LpitoG9ZWmhsC7ZBeqWw","text":"Message a506da4b8c4848d3","createdAt":1795719964258}} | نجح |  |
| الدردشة والرد | POST /chats/9R8ffROnFtlGx5r7XKzz/messages | 201 | 201 {"message":{"id":"rGhtgxMjjQqmoOaABzyG","type":"public","kind":"text","senderId":"gyQkL3nmBQkAT8Vl292K","text":"Reply a506da4b8c4848d3","createdAt":1795719964335,"replyToId":"CFKmJgwRMB5xolbxrVcy","replyToSenderName":"sm | نجح |  |
| الدردشة والرد | POST /chats/9R8ffROnFtlGx5r7XKzz/messages | 201 | 201 {"message":{"id":"hlb9KoeCX1aC5SpgStOk","type":"public","kind":"text","senderId":"gyQkL3nmBQkAT8Vl292K","text":"Reply empty sender a506da4b8c4848d3","createdAt":1795719964402,"replyToId":"CFKmJgwRMB5xolbxrVcy","replyToTe | نجح | senderName فارغ |
| الدردشة والرد | POST /chats/9R8ffROnFtlGx5r7XKzz/messages | 201 | 201 {"message":{"id":"j3SwMgBF3dXAZtRh1hQq","type":"public","kind":"text","senderId":"gyQkL3nmBQkAT8Vl292K","text":"Reply missing sender a506da4b8c4848d3","createdAt":1795719964458,"replyToId":"CFKmJgwRMB5xolbxrVcy","replyTo | نجح | senderName غائب |
| الدردشة الإدارية | POST /chats/9R8ffROnFtlGx5r7XKzz/co-hosts/gyQkL3nmBQkAT8Vl292K/invite | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/9R8ffROnFtlGx5r7XKzz/co-hosts/accept | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | DELETE /chats/9R8ffROnFtlGx5r7XKzz/co-hosts/gyQkL3nmBQkAT8Vl292K | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/9R8ffROnFtlGx5r7XKzz/co-hosts/gyQkL3nmBQkAT8Vl292K/invite | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/9R8ffROnFtlGx5r7XKzz/co-hosts/decline | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/9R8ffROnFtlGx5r7XKzz/host | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/9R8ffROnFtlGx5r7XKzz/claim-ownership | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | GET /chats/9R8ffROnFtlGx5r7XKzz/messages/older?beforeCreatedAt=1795720024654 | 200 | 200 {"messages":[{"id":"j3SwMgBF3dXAZtRh1hQq","type":"public","kind":"text","senderId":"gyQkL3nmBQkAT8Vl292K","text":"Reply missing sender a506da4b8c4848d3","createdAt":1795719964458,"replyToId":"CFKmJgwRMB5xolbxrVcy","reply | نجح |  |
| الدردشة | GET /chats/9R8ffROnFtlGx5r7XKzz/messages/older | 400 | 400 {"error":{"code":"chat/invalid-input","message":"Expected number, received nan"}} | نجح |  |
| الدردشة | GET /chats/9R8ffROnFtlGx5r7XKzz/membership | 200 | 200 {"membership":{"uid":"gyQkL3nmBQkAT8Vl292K","joinedAt":1795719964202,"pinned":false,"backgroundUrl":"","isCoHost":false,"coHostInvitePending":false}} | نجح |  |
| الدردشة | PATCH /chats/9R8ffROnFtlGx5r7XKzz/membership | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | GET /chats/9R8ffROnFtlGx5r7XKzz/members | 200 | 200 {"members":[{"uid":"LpitoG9ZWmhsC7ZBeqWw","joinedAt":1795719964101,"isCoHost":false,"coHostInvitePending":false},{"uid":"gyQkL3nmBQkAT8Vl292K","joinedAt":1795719964202,"isCoHost":false,"coHostInvitePending":false}],"next | نجح |  |
| الدردشة | GET /chats/9R8ffROnFtlGx5r7XKzz/members?pageSize=0 | 400 | 400 {"error":{"code":"chat/invalid-input","message":"Number must be greater than 0"}} | نجح |  |
| الدردشة | GET /chats/9R8ffROnFtlGx5r7XKzz/members/preview | 200 | 200 {"members":[{"uid":"LpitoG9ZWmhsC7ZBeqWw","joinedAt":1795719964101,"isCoHost":false},{"uid":"gyQkL3nmBQkAT8Vl292K","joinedAt":1795719964202,"isCoHost":false}]} | نجح |  |
| الدردشة | GET /communities/gW9Ci7EStsD9b2Vt0hgL/my-chats | 200 | 200 {"chats":[{"id":"9R8ffROnFtlGx5r7XKzz","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"public","name":"Public updated a506da4b8c4848d3","bio":"updated","coverUrl":"","iconUrl":"","createdBy":"LpitoG9ZWmhsC7ZBeqWw"}],"pinned | نجح |  |
| الدردشة | POST /chats/9R8ffROnFtlGx5r7XKzz/messages/image | 201 | 201 {"message":{"id":"70GDHb9Ke31eIIf8n5HH","type":"public","kind":"image","senderId":"gyQkL3nmBQkAT8Vl292K","text":"","createdAt":1795719964764,"imageUrl":"https://example.invalid/image.png"}} | نجح |  |
| الدردشة | POST /chats/9R8ffROnFtlGx5r7XKzz/messages/audio | 201 | 201 {"message":{"id":"BCEPwBtwOTwiWAViypQX","type":"public","kind":"audio","senderId":"gyQkL3nmBQkAT8Vl292K","text":"","createdAt":1795719964801,"audioUrl":"https://example.invalid/audio.ogg","durationSec":1}} | نجح |  |
| الدردشة | DELETE /chats/9R8ffROnFtlGx5r7XKzz/messages/CFKmJgwRMB5xolbxrVcy | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الخاصة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/private-chats | 201 | 201 {"chat":{"id":"IZLJ71M6Ta0VyRJBeyJq","communityId":"gW9Ci7EStsD9b2Vt0hgL","type":"private","name":"","bio":"","coverUrl":"","iconUrl":"","createdBy":"LpitoG9ZWmhsC7ZBeqWw"}} | نجح |  |
| الدردشة الخاصة | POST /communities/gW9Ci7EStsD9b2Vt0hgL/private-chats | 400 | 400 {"error":{"code":"chat/cannot-message-self","message":"Cannot start a private chat with yourself"}} | نجح | لا يسمح بمراسلة النفس |
| الدردشة الخاصة | POST /chats/IZLJ71M6Ta0VyRJBeyJq/accept-request | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الخاصة | POST /chats/IZLJ71M6Ta0VyRJBeyJq/leave-with-notice | 200 | 200 {"ok":true} | نجح |  |
| البحث | GET /search?tab=communities&q=Smoke%20a506da4b8c4848d3 | 200 | 200 {"results":[{"id":"gW9Ci7EStsD9b2Vt0hgL","type":"community","title":"Smoke a506da4b8c4848d3","subtitle":"Amino ID: gW9Ci7ESts","extraInfo":"2 أعضاء \| English","description":"Test community a506da4b8c4848d3","photoURL":"h | نجح |  |
| البحث | GET /search?tab=invalid&q=test | 400 | 400 {"error":{"code":"search/invalid-input","message":"Invalid enum value. Expected 'communities' \| 'users' \| 'chats' \| 'others', received 'invalid'"}} | نجح |  |
| SSE trigger | POST /communities/gW9Ci7EStsD9b2Vt0hgL/members/gyQkL3nmBQkAT8Vl292K/kick | 200 | 200 {"ok":true} | نجح |  |
| SSE trigger | POST /communities/gW9Ci7EStsD9b2Vt0hgL/join | 200 | 200 {"ok":true} | نجح |  |
| SSE المجتمعات | GET /me/communities/stream (SSE) | 200, CORS allow-origin http://localhost:3000, credentials true, initial + communities:changed after user 2 action | 200 initial=[{"community":{"id":"gW9Ci7EStsD9b2Vt0hgL","name":"Smoke a506da4b8c4848d3","nameLower":"smoke a506da update=communities:changed; ACAO=http://localhost:3000; ACAC=true | نجح | تحقق من الحالة الابتدائية والتحديث وCORS؛ موضع الاشتباه عند فشل الترويسات: backend/src/realtime/stream.ts:25-28 |
| SSE trigger | POST /chats/9R8ffROnFtlGx5r7XKzz/messages | 201 | 201 {"message":{"id":"HWKvCgYLfiUrGOhUADQj","type":"public","kind":"text","senderId":"gyQkL3nmBQkAT8Vl292K","text":"SSE message a506da4b8c4848d3","createdAt":1795719964998}} | نجح |  |
| SSE الرسائل | GET /chats/9R8ffROnFtlGx5r7XKzz/messages/stream (SSE) | 200, CORS allow-origin http://localhost:3000, credentials true, initial + message:new after user 2 action | 200 initial=[{"id":"BCEPwBtwOTwiWAViypQX","type":"public","kind":"audio","senderId":"gyQkL3nmBQkAT8Vl292K","text update=message:new; ACAO=http://localhost:3000; ACAC=true | نجح | تحقق من الحالة الابتدائية والتحديث وCORS؛ موضع الاشتباه عند فشل الترويسات: backend/src/realtime/stream.ts:25-28 |
| الدردشة | POST /chats/9R8ffROnFtlGx5r7XKzz/leave | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | POST /chats/9R8ffROnFtlGx5r7XKzz/join | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/9R8ffROnFtlGx5r7XKzz/members/gyQkL3nmBQkAT8Vl292K/kick | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/9R8ffROnFtlGx5r7XKzz/members/gyQkL3nmBQkAT8Vl292K/ban | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | GET /chats/9R8ffROnFtlGx5r7XKzz/members/gyQkL3nmBQkAT8Vl292K/ban | 200 | 200 {"ban":{"uid":"gyQkL3nmBQkAT8Vl292K","bannedBy":"LpitoG9ZWmhsC7ZBeqWw","bannedAt":1795719965071,"bannedUntil":1795723565071}} | نجح |  |
| الدردشة | DELETE /chats/9R8ffROnFtlGx5r7XKzz | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | POST /auth/change-password | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | POST /auth/login | 200 | 200 {"user":{"uid":"LpitoG9ZWmhsC7ZBeqWw","displayName":"smoke-a506da4b8c4848d3-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | DELETE /auth/account | 401 | 401 {"error":{"code":"auth/wrong-password","message":"Current password is incorrect"}} | نجح |  |
| المنتديات | POST /communities/gW9Ci7EStsD9b2Vt0hgL/leave | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | DELETE /auth/account | 200 | 200 {"ok":true} | نجح | حذف حساب الاختبار الثاني وبياناته التي أنشأها هذا التشغيل فقط |
| المصادقة | POST /auth/logout | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | GET /auth/me | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"toEcXH81a42NEXmBehuI","displayName":"sm-a506da4b8c4848d3-desc","photoURL":null,"authProvider":"password"}} | نجح |  |
| المنتديات - وصف اختياري | POST /communities | 201 | 201 {"community":{"id":"uPku7fffQTwlYH2NOqIO","name":"Smoke description empty a506da4b8c4848d3","nameLower":"smoke description empty a506da4b8c4848d3","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl | نجح | جسم الواجهة الفعلي؛ الوصف الفارغ مقبول |
| المنتديات - وصف اختياري | POST /communities | community.description matches expected value | 201 community.description="" | نجح | الوصف الفارغ يُعاد كسلسلة فارغة |
| المنتديات - وصف اختياري | POST /communities | 201 | 201 {"community":{"id":"3GJOAXGpVWNl95fDULfM","name":"Smoke description missing a506da4b8c4848d3","nameLower":"smoke description missing a506da4b8c4848d3","typeId":"general","iconUrl":"https://example.invalid/icon.png","cove | نجح | الوصف غير موجود |
| المنتديات - وصف اختياري | POST /communities | community.description matches expected value | 201 community.description="" | نجح | غياب الوصف يستخدم القيمة الافتراضية |
| المنتديات - وصف اختياري | POST /communities | 201 | 201 {"community":{"id":"b3dbHWdwWqCioDJiFDwA","name":"Smoke description whitespace a506da4b8c4848d3","nameLower":"smoke description whitespace a506da4b8c4848d3","typeId":"general","iconUrl":"https://example.invalid/icon.png" | نجح | الوصف المكوّن من مسافات يُقصّ إلى سلسلة فارغة |
| المنتديات - وصف اختياري | POST /communities | community.description matches expected value | 201 community.description="" | نجح | الوصف بعد trim يُعاد كسلسلة فارغة |
| المنتديات - وصف اختياري | POST /communities | 400 | 400 {"error":{"code":"communities/invalid-input","message":"String must contain at most 2000 character(s)"}} | نجح | يتجاوز الحد الأقصى 2000 حرف |
| المنتديات - وصف اختياري | POST /communities | 400 | 400 {"error":{"code":"communities/invalid-input","message":"String must contain at least 1 character(s)"}} | نجح | الاسم الفارغ يظل مرفوضاً |
| المنتديات - وصف اختياري | DELETE /auth/account | 200 | 200 {"ok":true} | نجح | حذف حساب الحالات يزيل المنتديات التجريبية التي أنشأها هذا التشغيل |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"7ZHfLRDfK0FDXdRhON0g","displayName":"sm-a506da4b8c4848d3-owner-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"bJImtK5KFJhZH6sUyYIY","displayName":"sm-a506da4b8c4848d3-member-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /communities | 201 | 201 {"community":{"id":"EYXT7JOW4uK1OJrZy5XN","name":"Smoke owner-delete a506da4b8c4848d3","nameLower":"smoke owner-delete a506da4b8c4848d3","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https:/ | نجح |  |
| حذف حساب مالك المنتدى | POST /communities/EYXT7JOW4uK1OJrZy5XN/join | 200 | 200 {"ok":true} | نجح |  |
| حذف حساب مالك المنتدى | POST /communities/EYXT7JOW4uK1OJrZy5XN/posts | 201 | 201 {"post":{"id":"u3fJAaK5Faj8GD8peDUO","communityId":"EYXT7JOW4uK1OJrZy5XN","type":"image","authorId":"7ZHfLRDfK0FDXdRhON0g","createdAt":1795719965908,"likesCount":0,"commentsCount":0,"title":"Owned post a506da4b8c4848d3"} | نجح |  |
| حذف حساب مالك المنتدى | POST /posts/u3fJAaK5Faj8GD8peDUO/comments | 201 | 201 {"comment":{"id":"iizCLKbDIF5iuNjz4inI","postId":"u3fJAaK5Faj8GD8peDUO","authorId":"bJImtK5KFJhZH6sUyYIY","text":"Member comment a506da4b8c4848d3","createdAt":1795719965915}} | نجح |  |
| حذف حساب مالك المنتدى | POST /communities/EYXT7JOW4uK1OJrZy5XN/chats | 201 | 201 {"chat":{"id":"XTfEdaX972StONpyOWIo","communityId":"EYXT7JOW4uK1OJrZy5XN","type":"public","name":"Owner public a506da4b8c4848d3","bio":"","coverUrl":"","iconUrl":"","createdBy":"7ZHfLRDfK0FDXdRhON0g"}} | نجح |  |
| حذف حساب مالك المنتدى | POST /chats/XTfEdaX972StONpyOWIo/join | 200 | 200 {"ok":true} | نجح |  |
| حذف حساب مالك المنتدى | POST /chats/XTfEdaX972StONpyOWIo/messages | 201 | 201 {"message":{"id":"K8saFRFepGzyaCw8ClHr","type":"public","kind":"text","senderId":"bJImtK5KFJhZH6sUyYIY","text":"Member public message a506da4b8c4848d3","createdAt":1795719965985}} | نجح |  |
| حذف حساب مالك المنتدى | POST /communities/EYXT7JOW4uK1OJrZy5XN/private-chats | 201 | 201 {"chat":{"id":"euX5yqMwXVfsKQ3fRCba","communityId":"EYXT7JOW4uK1OJrZy5XN","type":"private","name":"","bio":"","coverUrl":"","iconUrl":"","createdBy":"7ZHfLRDfK0FDXdRhON0g"}} | نجح |  |
| حذف حساب مالك المنتدى | POST /chats/euX5yqMwXVfsKQ3fRCba/accept-request | 200 | 200 {"ok":true} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 429 {"error":{"code":"rate-limit/too-many-requests","message":"Too many requests"}} | فشل |  |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba | error.code matches expected value | 404 error.code="chat/not-found" | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba | error.code matches expected value | 404 error.code="chat/not-found" | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba | 200 | 200 {"chat":{"id":"euX5yqMwXVfsKQ3fRCba","communityId":"EYXT7JOW4uK1OJrZy5XN","type":"private","name":"","bio":"","coverUrl":"","iconUrl":"","createdBy":"7ZHfLRDfK0FDXdRhON0g"}} | نجح | الطرف الأول |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba | 200 | 200 {"chat":{"id":"euX5yqMwXVfsKQ3fRCba","communityId":"EYXT7JOW4uK1OJrZy5XN","type":"private","name":"","bio":"","coverUrl":"","iconUrl":"","createdBy":"7ZHfLRDfK0FDXdRhON0g"}} | نجح | الطرف الثاني |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba/members/preview | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba/members/preview | error.code matches expected value | 404 error.code="chat/not-found" | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba/members/preview | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba/members/preview | error.code matches expected value | 404 error.code="chat/not-found" | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba/members/preview | 200 | 200 {"members":[{"uid":"7ZHfLRDfK0FDXdRhON0g","joinedAt":1795719966005,"isCoHost":false},{"uid":"bJImtK5KFJhZH6sUyYIY","joinedAt":1795719966005,"isCoHost":false}]} | نجح | الطرف الأول |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba/members/preview | 200 | 200 {"members":[{"uid":"7ZHfLRDfK0FDXdRhON0g","joinedAt":1795719966005,"isCoHost":false},{"uid":"bJImtK5KFJhZH6sUyYIY","joinedAt":1795719966005,"isCoHost":false}]} | نجح | الطرف الثاني |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba/members?pageSize=10 | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba/members?pageSize=10 | error.code matches expected value | 404 error.code="chat/not-found" | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba/members?pageSize=10 | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba/members?pageSize=10 | error.code matches expected value | 404 error.code="chat/not-found" | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba/members?pageSize=10 | 200 | 200 {"members":[{"uid":"7ZHfLRDfK0FDXdRhON0g","joinedAt":1795719966005,"isCoHost":false,"coHostInvitePending":false},{"uid":"bJImtK5KFJhZH6sUyYIY","joinedAt":1795719966005,"isCoHost":false,"coHostInvitePending":false}],"next | نجح | الطرف الأول |
| خصوصية الدردشة الخاصة | GET /chats/euX5yqMwXVfsKQ3fRCba/members?pageSize=10 | 200 | 200 {"members":[{"uid":"7ZHfLRDfK0FDXdRhON0g","joinedAt":1795719966005,"isCoHost":false,"coHostInvitePending":false},{"uid":"bJImtK5KFJhZH6sUyYIY","joinedAt":1795719966005,"isCoHost":false,"coHostInvitePending":false}],"next | نجح | الطرف الثاني |
| قراءة دردشة عامة بلا جلسة | GET /chats/XTfEdaX972StONpyOWIo | 200 | 200 {"chat":{"id":"XTfEdaX972StONpyOWIo","communityId":"EYXT7JOW4uK1OJrZy5XN","type":"public","name":"Owner public a506da4b8c4848d3","bio":"","coverUrl":"","iconUrl":"","createdBy":"7ZHfLRDfK0FDXdRhON0g"}} | نجح |  |
| قراءة دردشة عامة بلا جلسة | GET /chats/XTfEdaX972StONpyOWIo/members/preview | 200 | 200 {"members":[{"uid":"7ZHfLRDfK0FDXdRhON0g","joinedAt":1795719965932,"isCoHost":false},{"uid":"bJImtK5KFJhZH6sUyYIY","joinedAt":1795719965966,"isCoHost":false}]} | نجح |  |
| قراءة دردشة عامة بلا جلسة | GET /chats/XTfEdaX972StONpyOWIo/members?pageSize=10 | 200 | 200 {"members":[{"uid":"7ZHfLRDfK0FDXdRhON0g","joinedAt":1795719965932,"isCoHost":false,"coHostInvitePending":false},{"uid":"bJImtK5KFJhZH6sUyYIY","joinedAt":1795719965966,"isCoHost":false,"coHostInvitePending":false}],"next | نجح |  |
| حذف حساب مالك المنتدى | DELETE /auth/account | 200 | 200 {"ok":true} | نجح |  |
| حذف حساب مالك المنتدى وSSE | GET /me/communities/stream (SSE) | 200, CORS allow-origin http://localhost:3000, credentials true, initial + communities:changed after user 2 action | 200 initial=[{"community":{"id":"EYXT7JOW4uK1OJrZy5XN","name":"Smoke owner-delete a506da4b8c4848d3","nameLower": update=communities:changed; ACAO=http://localhost:3000; ACAC=true | نجح | تحقق من الحالة الابتدائية والتحديث وCORS؛ موضع الاشتباه عند فشل الترويسات: backend/src/realtime/stream.ts:25-28 |
| حذف حساب مالك المنتدى | GET /communities/EYXT7JOW4uK1OJrZy5XN | 404 | 404 {"error":{"code":"communities/not-found","message":"Community not found"}} | نجح |  |
| حذف حساب مالك المنتدى | GET /posts/u3fJAaK5Faj8GD8peDUO | 404 | 404 {"error":{"code":"posts/not-found","message":"Post not found"}} | نجح |  |
| حذف حساب مالك المنتدى | GET /chats/XTfEdaX972StONpyOWIo | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | اختفاء الدردشة العامة التابعة للمنتدى المحذوف |
| حذف حساب مالك المنتدى | GET /chats/euX5yqMwXVfsKQ3fRCba | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | اختفاء الدردشة الخاصة التابعة للمنتدى المحذوف |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 429 {"error":{"code":"rate-limit/too-many-requests","message":"Too many requests"}} | فشل |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 429 {"error":{"code":"rate-limit/too-many-requests","message":"Too many requests"}} | فشل |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 429 {"error":{"code":"rate-limit/too-many-requests","message":"Too many requests"}} | فشل |  |
| حذف الحساب - تجهيز | POST /communities | 201 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | فشل |  |
| الاختبار | التدفقات المتبقية | تنفيذ بقية الحالات | Missing community.id from successful response | لم يُنفَّذ | توقفت الاختبارات المعتمدة على هذا التدفق |

## الأعطال حسب الخطورة

| الخطورة | المسار | الملف/السطر المشتبه به | الملاحظة |
|---|---|---|---|
| متوسطة | `POST /auth/register` | `غير محدد من الاختبار` | 429 {"error":{"code":"rate-limit/too-many-requests","message":"Too many requests"}} |
| متوسطة | `POST /auth/register` | `غير محدد من الاختبار` | 429 {"error":{"code":"rate-limit/too-many-requests","message":"Too many requests"}} |
| متوسطة | `POST /auth/register` | `غير محدد من الاختبار` | 429 {"error":{"code":"rate-limit/too-many-requests","message":"Too many requests"}} |
| متوسطة | `POST /auth/register` | `غير محدد من الاختبار` | 429 {"error":{"code":"rate-limit/too-many-requests","message":"Too many requests"}} |
| متوسطة | `POST /communities` | `غير محدد من الاختبار` | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} |

## لم يُنفَّذ

- تأكيد إعادة تعيين كلمة المرور بنجاح: لا يوجد reset token قابل للاسترجاع عبر API، ولم يُقرأ البريد أو الإعدادات السرية.
- تدفق OAuth ناجح: يتطلب اعتماداً خارجياً من Google؛ اقتصر الاختبار على redirect المحلي وحالة callback غير الصالحة.
