# سجل اختبار API Smoke

- وقت التشغيل: 2026-12-10T19:20:25.953Z
- الخادم: http://localhost:8080
- عدد الطلبات/الفحوص: 455
- نجح: 453 | فشل: 0 | لم يُنفَّذ: 2
- بيانات الدخول لا تُسجَّل. أُنشئت حسابات اختبار بأسماء فريدة، وتُركت بيانات الاختبار كما هي.

| الميزة | الطلب (الطريقة والمسار) | المتوقع | الفعلي (الحالة وجزء من الرد) | النتيجة (نجح / فشل / لم يُنفَّذ) | ملاحظة |
|---|---|---|---|---|---|
| تشغيل الخادم | GET /health | 200 | 200 {"ok":true,"db":"up"} | نجح |  |
| معالجة أخطاء الطلب | POST /auth/login | 400 | 400 {"error":{"code":"request/invalid-json","message":"Invalid request"}} | نجح |  |
| معالجة أخطاء الطلب | GET /auth/login | error.code matches expected value | 400 error.code="request/invalid-json" | نجح | ترويسة JSON تالفة |
| معالجة أخطاء الطلب | POST /auth/login | 413 | 413 {"error":{"code":"request/body-too-large","message":"Invalid request"}} | نجح | جسم يتجاوز حد Fastify الافتراضي |
| معالجة أخطاء الطلب | GET /auth/login | error.code matches expected value | 413 error.code="request/body-too-large" | نجح | جسم أكبر من الحد |
| معالجة أخطاء الطلب | POST /auth/login | 415 | 415 {"error":{"code":"request/unsupported-media-type","message":"Invalid request"}} | نجح |  |
| معالجة أخطاء الطلب | GET /auth/login | error.code matches expected value | 415 error.code="request/unsupported-media-type" | نجح | نوع محتوى غير مدعوم |
| معالجة أخطاء الطلب | GET /missing-route-aba6cb5a69464bc7 | 404 | 404 {"error":{"code":"route/not-found","message":"Route not found"}} | نجح |  |
| معالجة أخطاء الطلب | GET /missing-route-aba6cb5a69464bc7 | error.code matches expected value | 404 error.code="route/not-found" | نجح | مسار غير موجود |
| المصادقة | POST /auth/register | 200 | 200 {"user":{"uid":"3a97Egtv3ceLPgTUS8lQ","displayName":"smoke-aba6cb5a69464bc7-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | POST /auth/register | 200 | 200 {"user":{"uid":"H5UlIuEwmvZvEjapPNrM","displayName":"smoke-aba6cb5a69464bc7-b","photoURL":null,"authProvider":"password"}} | نجح |  |
| حد اسم المستخدم | POST /auth/register | 200 | 200 {"user":{"uid":"qU5fTQu9Njg3UPqRvZde","displayName":"uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu","photoURL":null,"authProvider":"password"}} | نجح | username بطول 50 حرفاً |
| حد اسم المستخدم | POST /auth/register | 400 | 400 {"error":{"code":"auth/invalid-input","message":"Too big: expected string to have <=50 characters"}} | نجح | username بطول 51 حرفاً |
| تنظيف اختبار حد اسم المستخدم | DELETE /auth/account | 200 | 200 {"ok":true} | نجح | حذف حساب الاختبار الذي سُجّل باسم من 50 حرفاً |
| المصادقة | POST /auth/register | 400 | 400 {"error":{"code":"auth/invalid-input","message":"Invalid email address"}} | نجح | مدخل غير صالح |
| المصادقة | POST /auth/login | 200 | 200 {"user":{"uid":"3a97Egtv3ceLPgTUS8lQ","displayName":"smoke-aba6cb5a69464bc7-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | POST /auth/login | 401 | 401 {"error":{"code":"auth/invalid-credentials","message":"Invalid email or password"}} | نجح | كلمة مرور خاطئة |
| المصادقة | GET /auth/me | 200 | 200 {"user":{"uid":"3a97Egtv3ceLPgTUS8lQ","displayName":"smoke-aba6cb5a69464bc7-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | GET /auth/me | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | بلا كوكي جلسة |
| تزامن تجديد الجلسة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح | الطلب المتزامن 1 باستخدام رمز التجديد نفسه |
| تزامن تجديد الجلسة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح | الطلب المتزامن 3 باستخدام رمز التجديد نفسه |
| تزامن تجديد الجلسة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح | الطلب المتزامن 2 باستخدام رمز التجديد نفسه |
| تزامن تجديد الجلسة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح | الطلب المتزامن 5 باستخدام رمز التجديد نفسه |
| تزامن تجديد الجلسة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح | الطلب المتزامن 4 باستخدام رمز التجديد نفسه |
| تزامن تجديد الجلسة | GET /auth/me | 200 | 200 {"user":{"uid":"3a97Egtv3ceLPgTUS8lQ","displayName":"smoke-aba6cb5a69464bc7-a","photoURL":null,"authProvider":"password"}} | نجح | الكوكيز الناتجة من طلب تجديد متزامن ما زالت صالحة |
| المصادقة | POST /auth/refresh | 400 | 400 {"error":{"code":"auth/missing-refresh-token","message":"Missing refresh token"}} | نجح | بلا refresh cookie |
| مهلة إعادة استخدام الجلسة | POST /auth/register | 200 | 200 {"user":{"uid":"QvV7SSRWEIBSeGUtJzyr","displayName":"sm-aba6cb5a69464bc7-grace","photoURL":null,"authProvider":"password"}} | نجح |  |
| مهلة إعادة استخدام الجلسة | POST /auth/login | 200 | 200 {"user":{"uid":"QvV7SSRWEIBSeGUtJzyr","displayName":"sm-aba6cb5a69464bc7-grace","photoURL":null,"authProvider":"password"}} | نجح | إنشاء جلسة ثانية للتحقق من إلغاء جميع الجلسات عند إعادة الاستخدام المتأخر |
| مهلة إعادة استخدام الجلسة | POST /auth/refresh | 200 | 200 {"ok":true} | نجح | تدوير الرمز الأصلي مرة واحدة |
| مهلة إعادة استخدام الجلسة | POST /auth/refresh | 401 | 401 {"error":{"code":"auth/session-reuse-detected","message":"Session invalidated for security — please log in again"}} | نجح | إعادة استعمال الرمز بعد مهلة 10 ثانية |
| مهلة إعادة استخدام الجلسة | POST /auth/refresh | error.code matches expected value | 401 error.code="auth/session-reuse-detected" | نجح | إعادة الاستخدام بعد انتهاء المهلة تُبطل سلسلة الجلسات |
| مهلة إعادة استخدام الجلسة | GET /auth/me | 401 | 401 {"error":{"code":"auth/invalid-access-token","message":"Unauthorized"}} | نجح | إلغاء الجلسة الناتجة عن التدوير بعد اكتشاف إعادة الاستخدام |
| مهلة إعادة استخدام الجلسة | GET /auth/me | 401 | 401 {"error":{"code":"auth/invalid-access-token","message":"Unauthorized"}} | نجح | إلغاء الجلسة الثانية للمستخدم نفسه |
| إعادة استخدام رمز تسجيل الخروج | POST /auth/register | 200 | 200 {"user":{"uid":"YMOl2AwkvWBO6gQjT3CB","displayName":"sm-aba6cb5a69464bc7-logout","photoURL":null,"authProvider":"password"}} | نجح |  |
| إعادة استخدام رمز تسجيل الخروج | POST /auth/logout | 200 | 200 {"ok":true} | نجح |  |
| إعادة استخدام رمز تسجيل الخروج | POST /auth/refresh | 401 | 401 {"error":{"code":"auth/session-reuse-detected","message":"Session invalidated for security — please log in again"}} | نجح | رمز أُلغي بتسجيل الخروج لا يستفيد من مهلة إعادة الاستخدام |
| إعادة استخدام رمز تسجيل الخروج | POST /auth/refresh | error.code matches expected value | 401 error.code="auth/session-reuse-detected" | نجح | لا توجد جلسة فرعية ناتجة عن تدوير الرمز |
| المصادقة | POST /auth/password-reset/request | 200 | 200 {"ok":true} | نجح | عنوان تجريبي غير مسجل؛ لا يُرسل بريد |
| المصادقة | POST /auth/password-reset/request | 400 | 400 {"error":{"code":"auth/invalid-input","message":"Invalid email address"}} | نجح |  |
| المصادقة | POST /auth/password-reset/confirm | 400 or 401 | 401 {"error":{"code":"auth/invalid-reset-token","message":"This reset link is invalid or has expired"}} | نجح | لا يوجد reset token صالح للاختبار |
| المصادقة | POST /auth/change-password | 401 | 401 {"error":{"code":"auth/wrong-password","message":"Current password is incorrect"}} | نجح |  |
| المصادقة | POST /auth/verify-password | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | POST /auth/verify-password | 401 | 401 {"error":{"code":"auth/wrong-password","message":"Password is incorrect"}} | نجح |  |
| المصادقة | GET /auth/google/start | 400 | 400 {"error":{"code":"auth/google-not-configured","message":"Google OAuth is not configured on this server"}} | نجح | OAuth غير مضبوط على الخادم (auth/google-not-configured) |
| المصادقة | GET /auth/google/start وGET /auth/google/callback | OAuth redirect/callback ناجح | لم يُنفَّذ | لم يُنفَّذ | الخادم أعاد auth/google-not-configured؛ لم يُستخدم اعتماد Google خارجي. |
| المصادقة | POST /auth/password-reset/confirm | تأكيد reset token صالح | لم يُنفَّذ | لم يُنفَّذ | لا يمكن الحصول على token من API ولا يوجد مسار بريد تجريبي مهيأ. |
| المصادقة | GET /auth/google/callback?state=invalid&code=invalid | 401 | 401 {"error":{"code":"auth/google-invalid-state","message":"Invalid or expired OAuth state"}} | نجح | OAuth provider غير مستدعًى؛ state غير صالح |
| الملف الشخصي | GET /me/profile | 200 | 200 {"profile":{"id":"3a97Egtv3ceLPgTUS8lQ","username":"smoke-aba6cb5a69464bc7-a","aminoId":"smokeaba6cb5a69_bnbvq","avatarUrl":"","bannerUrl":"","bio":"","level":1,"xp":0}} | نجح |  |
| الملف الشخصي | GET /me/profile | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الملف الشخصي | PATCH /me/profile | 200 | 200 {"ok":true} | نجح |  |
| حد اسم المستخدم | PATCH /me/profile | 200 | 200 {"ok":true} | نجح | username بطول 50 حرفاً |
| حد اسم المستخدم | PATCH /me/profile | 400 | 400 {"error":{"code":"profile/invalid-input","message":"Too big: expected string to have <=50 characters"}} | نجح | username بطول 51 حرفاً |
| حد اسم المستخدم | PATCH /me/profile | 200 | 200 {"ok":true} | نجح | إعادة اسم حساب الاختبار إلى قيمته الأصلية |
| الملف الشخصي | PATCH /me/profile | 400 | 400 {"error":{"code":"profile/invalid-input","message":"Too small: expected string to have >=1 characters"}} | نجح |  |
| الملف الشخصي وXP | POST /me/xp/daily-login | 200 | 200 {"awarded":true,"xpAwarded":12,"newXp":12,"newLevel":1} | نجح |  |
| الملف الشخصي وXP | POST /me/xp/daily-login | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الملف الشخصي | GET /me/profile/amino-id-available?aminoId=smoke-aba6cb5a69464bc7 | 200 | 200 {"taken":false} | نجح |  |
| الملف الشخصي | GET /me/profile/amino-id-available | 400 | 400 {"error":{"code":"profile/invalid-input","message":"Invalid input: expected string, received undefined"}} | نجح |  |
| الملف الشخصي | GET /users?ids=3a97Egtv3ceLPgTUS8lQ%2CH5UlIuEwmvZvEjapPNrM | 200 | 200 {"profiles":[{"uid":"3a97Egtv3ceLPgTUS8lQ","username":"smoke-aba6cb5a69464bc7-a","displayName":"smoke-aba6cb5a69464bc7-a","bio":"smoke-aba6cb5a69464bc7","level":1,"xp":12},{"uid":"H5UlIuEwmvZvEjapPNrM","username":"smoke- | نجح |  |
| الملف الشخصي | GET /users | 400 | 400 {"error":{"code":"profile/invalid-input","message":"Invalid input: expected string, received undefined"}} | نجح |  |
| الملف الشخصي | GET /users/H5UlIuEwmvZvEjapPNrM | 200 | 200 {"profile":{"uid":"H5UlIuEwmvZvEjapPNrM","username":"smoke-aba6cb5a69464bc7-b","displayName":"smoke-aba6cb5a69464bc7-b","level":1,"xp":0}} | نجح |  |
| الملف الشخصي | GET /users/aba6cb5a69464bc7-missing | 404 | 404 {"error":{"code":"profile/not-found","message":"User not found"}} | نجح |  |
| المتابعة | GET /users/3a97Egtv3ceLPgTUS8lQ/followers | 200 | 200 {"userIds":[]} | نجح |  |
| المتابعة | GET /users/3a97Egtv3ceLPgTUS8lQ/following | 200 | 200 {"userIds":[]} | نجح |  |
| المتابعة | POST /users/H5UlIuEwmvZvEjapPNrM/follow | 200 | 200 {"ok":true} | نجح |  |
| المتابعة | GET /users/H5UlIuEwmvZvEjapPNrM/is-following | 200 | 200 {"isFollowing":true} | نجح |  |
| المتابعة | POST /users/H5UlIuEwmvZvEjapPNrM/unfollow | 200 | 200 {"ok":true} | نجح |  |
| المتابعة | POST /users/H5UlIuEwmvZvEjapPNrM/follow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الإعدادات | GET /me/settings | 200 | 200 {"settings":{"notificationsEnabled":true,"chatRequestPolicy":"all","blockedUsers":[]}} | نجح |  |
| الإعدادات | PATCH /me/settings/notifications | 200 | 200 {"ok":true} | نجح |  |
| الإعدادات | PATCH /me/settings/notifications | 400 | 400 {"error":{"code":"settings/invalid-input","message":"Invalid input: expected boolean, received string"}} | نجح |  |
| الإعدادات | PATCH /me/settings/chat-permission | 200 | 200 {"ok":true} | نجح |  |
| الإعدادات | PATCH /me/settings/chat-permission | 400 | 400 {"error":{"code":"settings/invalid-input","message":"Invalid option: expected one of \"all\"\|\"following\"\|\"off\""}} | نجح |  |
| الإعدادات | DELETE /me/settings/blocked-users/H5UlIuEwmvZvEjapPNrM | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | POST /communities | 201 | 201 {"community":{"id":"nnSDaUIKK5Y9v0ltALNh","name":"Smoke aba6cb5a69464bc7","nameLower":"smoke aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.invalid/icon.png" | نجح |  |
| المنتديات | POST /communities | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Too small: expected string to have >=1 characters"}} | نجح |  |
| رفض بلا جلسة | GET /auth/me | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /auth/change-password | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /auth/account | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /auth/verify-password | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/nnSDaUIKK5Y9v0ltALNh/membership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/nnSDaUIKK5Y9v0ltALNh/join | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/nnSDaUIKK5Y9v0ltALNh/leave | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/kick | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /communities/nnSDaUIKK5Y9v0ltALNh/profile | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/follow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/unfollow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/is-following | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/communities | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/communities/stream | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/nnSDaUIKK5Y9v0ltALNh/chats | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /chats/aba6cb5a69464bc7-chat | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /chats/aba6cb5a69464bc7-chat | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/join | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/leave | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/messages | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/messages/image | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/messages/audio | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /chats/aba6cb5a69464bc7-chat/messages/aba6cb5a69464bc7-message | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /chats/aba6cb5a69464bc7-chat/messages/older | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /chats/aba6cb5a69464bc7-chat/messages/stream | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/nnSDaUIKK5Y9v0ltALNh/private-chats | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/accept-request | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/leave-with-notice | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /chats/aba6cb5a69464bc7-chat/membership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /chats/aba6cb5a69464bc7-chat/membership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/nnSDaUIKK5Y9v0ltALNh/my-chats | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/host | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/claim-ownership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/co-hosts/H5UlIuEwmvZvEjapPNrM/invite | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/co-hosts/accept | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/co-hosts/decline | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /chats/aba6cb5a69464bc7-chat/co-hosts/H5UlIuEwmvZvEjapPNrM | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/members/H5UlIuEwmvZvEjapPNrM/kick | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /chats/aba6cb5a69464bc7-chat/members/H5UlIuEwmvZvEjapPNrM/ban | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /chats/aba6cb5a69464bc7-chat/members/H5UlIuEwmvZvEjapPNrM/ban | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/nnSDaUIKK5Y9v0ltALNh/presence/heartbeat | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /communities/nnSDaUIKK5Y9v0ltALNh/presence | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/nnSDaUIKK5Y9v0ltALNh/presence/online | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/nnSDaUIKK5Y9v0ltALNh/posts | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /posts/aba6cb5a69464bc7-post | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/aba6cb5a69464bc7-post/like | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/aba6cb5a69464bc7-post/unlike | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/aba6cb5a69464bc7-post/save | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/aba6cb5a69464bc7-post/unsave | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/post-states | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/aba6cb5a69464bc7-post/vote | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /communities/nnSDaUIKK5Y9v0ltALNh/saved-posts | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /posts/aba6cb5a69464bc7-post/comments | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /posts/aba6cb5a69464bc7-post/comments/aba6cb5a69464bc7-comment | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall/aba6cb5a69464bc7-wall-comment | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/profile | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /me/profile | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /me/xp/daily-login | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/profile/amino-id-available | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /users/H5UlIuEwmvZvEjapPNrM/follow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | POST /users/H5UlIuEwmvZvEjapPNrM/unfollow | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /users/H5UlIuEwmvZvEjapPNrM/is-following | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | GET /me/settings | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /me/settings/notifications | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | PATCH /me/settings/chat-permission | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| رفض بلا جلسة | DELETE /me/settings/blocked-users/H5UlIuEwmvZvEjapPNrM | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح | فحص المصادقة لكل مسار محمي |
| المنتديات | GET /communities | 200 | 200 {"communities":[{"id":"nnSDaUIKK5Y9v0ltALNh","name":"Smoke aba6cb5a69464bc7","nameLower":"smoke aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.invalid/icon.p | نجح |  |
| المنتديات | GET /communities/search?q=Smoke%20aba6cb5a69464bc7 | 200 | 200 {"communities":[{"id":"nnSDaUIKK5Y9v0ltALNh","name":"Smoke aba6cb5a69464bc7","nameLower":"smoke aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.invalid/icon.p | نجح |  |
| المنتديات | GET /communities/search | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Invalid input: expected string, received undefined"}} | نجح |  |
| المنتديات | GET /communities/nnSDaUIKK5Y9v0ltALNh | 200 | 200 {"community":{"id":"nnSDaUIKK5Y9v0ltALNh","name":"Smoke aba6cb5a69464bc7","nameLower":"smoke aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.invalid/icon.png" | نجح |  |
| المنتديات | GET /communities/aba6cb5a69464bc7-missing | 404 | 404 {"error":{"code":"communities/not-found","message":"Community not found"}} | نجح |  |
| المنتديات | GET /communities/nnSDaUIKK5Y9v0ltALNh/membership | 200 | 200 {"membership":{"communityId":"nnSDaUIKK5Y9v0ltALNh","role":"owner","joinedAt":1796930423817,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| المنتديات | GET /communities/nnSDaUIKK5Y9v0ltALNh/membership | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| المنتديات | GET /communities/nnSDaUIKK5Y9v0ltALNh/members | 200 | 200 {"members":[{"uid":"3a97Egtv3ceLPgTUS8lQ","joinedAt":1796930423817}],"nextCursor":null} | نجح |  |
| المنتديات | GET /communities/nnSDaUIKK5Y9v0ltALNh/members?pageSize=0 | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Too small: expected number to be >0"}} | نجح |  |
| المنتديات | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/new | 200 | 200 {"members":[{"uid":"3a97Egtv3ceLPgTUS8lQ","joinedAt":1796930423817}]} | نجح |  |
| المنتديات | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/leaders | 200 | 200 {"leaders":[{"uid":"3a97Egtv3ceLPgTUS8lQ","role":"owner"}]} | نجح |  |
| المنتديات | POST /communities/nnSDaUIKK5Y9v0ltALNh/join | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | POST /communities/nnSDaUIKK5Y9v0ltALNh/join | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| المنتديات | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/membership | 200 | 200 {"membership":{"communityId":"nnSDaUIKK5Y9v0ltALNh","role":"member","joinedAt":1796930424026,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| المنتديات | POST /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/follow | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/is-following | 200 | 200 {"isFollowing":true} | نجح |  |
| المنتديات | POST /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/unfollow | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/following | 200 | 200 {"userIds":[]} | نجح |  |
| المنتديات | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/following?limit=0 | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Too small: expected number to be >0"}} | نجح |  |
| المنتديات | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/followers | 200 | 200 {"userIds":[]} | نجح |  |
| المنتديات | GET /me/communities | 200 | 200 {"communities":[{"community":{"id":"nnSDaUIKK5Y9v0ltALNh","name":"Smoke aba6cb5a69464bc7","nameLower":"smoke aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://example.i | نجح |  |
| المنتديات | PATCH /communities/nnSDaUIKK5Y9v0ltALNh/profile | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | POST /communities/nnSDaUIKK5Y9v0ltALNh/leave | 200 | 200 {"ok":true} | نجح |  |
| المنتديات | POST /communities/nnSDaUIKK5Y9v0ltALNh/join | 200 | 200 {"ok":true} | نجح |  |
| الحضور | POST /communities/nnSDaUIKK5Y9v0ltALNh/presence/heartbeat | 200 | 200 {"ok":true} | نجح |  |
| الحضور | POST /communities/nnSDaUIKK5Y9v0ltALNh/presence/heartbeat | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الحضور | GET /communities/nnSDaUIKK5Y9v0ltALNh/presence/online | 200 | 200 {"userIds":["H5UlIuEwmvZvEjapPNrM"]} | نجح |  |
| الحضور | DELETE /communities/nnSDaUIKK5Y9v0ltALNh/presence | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | POST /communities/nnSDaUIKK5Y9v0ltALNh/posts | 201 | 201 {"post":{"id":"KuLJqLR3Sb19q7V3b0eZ","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"image","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424125,"likesCount":0,"commentsCount":0,"title":"Image aba6cb5a69464bc7"}} | نجح | إنشاء image |
| المنشورات | POST /communities/nnSDaUIKK5Y9v0ltALNh/posts | 201 | 201 {"post":{"id":"LDi2zoVrva4vZxWH7ETP","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"question","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424133,"likesCount":0,"commentsCount":0,"title":"Question aba6cb5a69464bc7" | نجح | إنشاء question |
| المنشورات | POST /communities/nnSDaUIKK5Y9v0ltALNh/posts | 201 | 201 {"post":{"id":"7VcOEhYSXCfkVYklYSsh","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"poll","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424146,"likesCount":0,"commentsCount":0,"title":"Poll aba6cb5a69464bc7"}} | نجح | إنشاء poll |
| المنشورات | POST /communities/nnSDaUIKK5Y9v0ltALNh/posts | 201 | 201 {"post":{"id":"eBxqzTLilMcwra6ejbYZ","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"blog","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424154,"likesCount":0,"commentsCount":0,"title":"Blog aba6cb5a69464bc7"}} | نجح | إنشاء blog |
| المنشورات | POST /communities/nnSDaUIKK5Y9v0ltALNh/posts | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid discriminator value. Expected 'image' \| 'question' \| 'poll' \| 'blog'"}} | نجح |  |
| التحقق من خيارات الاستطلاع | POST /communities/nnSDaUIKK5Y9v0ltALNh/posts | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Duplicate poll option id \"same-aba6cb5a69464bc7\""}} | نجح | معرّفا خيار مكرران |
| التحقق من خيارات الاستطلاع | POST /communities/nnSDaUIKK5Y9v0ltALNh/posts | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Poll option id \"constructor\" is reserved"}} | نجح | معرّف خيار محجوز |
| المنشورات | GET /communities/nnSDaUIKK5Y9v0ltALNh/posts | 200 | 200 {"posts":[{"id":"eBxqzTLilMcwra6ejbYZ","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"blog","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424154,"likesCount":0,"commentsCount":0,"title":"Blog aba6cb5a69464bc7"},{"id | نجح |  |
| المنشورات | GET /communities/nnSDaUIKK5Y9v0ltALNh/posts?mode=invalid | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid option: expected one of \"latest\"\|\"featured\""}} | نجح |  |
| المنشورات | GET /posts/KuLJqLR3Sb19q7V3b0eZ | 200 | 200 {"post":{"id":"KuLJqLR3Sb19q7V3b0eZ","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"image","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424125,"likesCount":0,"commentsCount":0,"title":"Image aba6cb5a69464bc7"}} | نجح |  |
| المنشورات | GET /posts/aba6cb5a69464bc7-missing | 404 | 404 {"error":{"code":"posts/not-found","message":"Post not found"}} | نجح |  |
| صلاحية التفاعل مع المنشورات | POST /communities/nnSDaUIKK5Y9v0ltALNh/leave | 200 | 200 {"ok":true} | نجح | إزالة عضوية المستخدم الثاني قبل اختبارات الرفض |
| صلاحية التفاعل مع المنشورات | POST /posts/KuLJqLR3Sb19q7V3b0eZ/like | 403 | 403 {"error":{"code":"posts/not-a-community-member","message":"You must be a member of this community"}} | نجح | غير عضو لا يستطيع الإعجاب |
| صلاحية التفاعل مع المنشورات | POST /posts/KuLJqLR3Sb19q7V3b0eZ/save | 403 | 403 {"error":{"code":"posts/not-a-community-member","message":"You must be a member of this community"}} | نجح | غير عضو لا يستطيع الحفظ |
| صلاحية التفاعل مع المنشورات | POST /posts/7VcOEhYSXCfkVYklYSsh/vote | 403 | 403 {"error":{"code":"posts/not-a-community-member","message":"You must be a member of this community"}} | نجح | غير عضو لا يستطيع التصويت |
| صلاحية التفاعل مع المنشورات | POST /communities/nnSDaUIKK5Y9v0ltALNh/join | 200 | 200 {"ok":true} | نجح | إعادة المستخدم الثاني للعضوية للتحقق من التفاعلات المسموحة |
| المنشورات | POST /posts/KuLJqLR3Sb19q7V3b0eZ/like | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | GET /posts/KuLJqLR3Sb19q7V3b0eZ/likers | 200 | 200 {"userIds":["H5UlIuEwmvZvEjapPNrM"]} | نجح |  |
| المنشورات | GET /posts/KuLJqLR3Sb19q7V3b0eZ/likers?max=0 | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Too small: expected number to be >0"}} | نجح |  |
| المنشورات | POST /posts/KuLJqLR3Sb19q7V3b0eZ/unlike | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | POST /posts/KuLJqLR3Sb19q7V3b0eZ/save | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | GET /communities/nnSDaUIKK5Y9v0ltALNh/saved-posts | 200 | 200 {"posts":[{"id":"KuLJqLR3Sb19q7V3b0eZ","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"image","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424125,"likesCount":0,"commentsCount":0,"title":"Image aba6cb5a69464bc7"}]," | نجح |  |
| المنشورات | POST /posts/KuLJqLR3Sb19q7V3b0eZ/unsave | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | GET /me/post-states?postIds=KuLJqLR3Sb19q7V3b0eZ,LDi2zoVrva4vZxWH7ETP,7VcOEhYSXCfkVYklYSsh,eBxqzTLilMcwra6ejbYZ&pollPostIds=7VcOEhYSXCfkVYklYSsh | 200 | 200 {"likedIds":[],"savedIds":[],"votes":{}} | نجح |  |
| المنشورات | GET /me/post-states | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid input: expected string, received undefined"}} | نجح |  |
| التحقق من خيار التصويت | GET /posts/7VcOEhYSXCfkVYklYSsh | 200 | 200 {"post":{"id":"7VcOEhYSXCfkVYklYSsh","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"poll","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424146,"likesCount":0,"commentsCount":0,"title":"Poll aba6cb5a69464bc7"}} | نجح |  |
| التحقق من خيار التصويت | POST /posts/7VcOEhYSXCfkVYklYSsh/vote | 400 | 400 {"error":{"code":"posts/invalid-option","message":"Invalid poll option"}} | نجح | رفض اسم خاصية موروثة من النموذج الأولي |
| التحقق من خيار التصويت | GET /posts/7VcOEhYSXCfkVYklYSsh | 200 | 200 {"post":{"id":"7VcOEhYSXCfkVYklYSsh","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"poll","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424146,"likesCount":0,"commentsCount":0,"title":"Poll aba6cb5a69464bc7"}} | نجح |  |
| التحقق من خيار التصويت | GET /posts/7VcOEhYSXCfkVYklYSsh | votesTotal matches expected value | 200 votesTotal=0 | نجح | التصويت غير الصالح أُعيد بـ400 ولم يغيّر الإجمالي |
| المنشورات | POST /posts/7VcOEhYSXCfkVYklYSsh/vote | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | POST /posts/7VcOEhYSXCfkVYklYSsh/vote | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid input: expected string, received undefined"}} | نجح |  |
| التعليقات | POST /posts/KuLJqLR3Sb19q7V3b0eZ/comments | 201 | 201 {"comment":{"id":"CP7F0m9wv6z6oNG71kYo","postId":"KuLJqLR3Sb19q7V3b0eZ","authorId":"H5UlIuEwmvZvEjapPNrM","text":"Comment aba6cb5a69464bc7","createdAt":1796930424301}} | نجح |  |
| التعليقات | GET /posts/KuLJqLR3Sb19q7V3b0eZ/comments | 200 | 200 {"comments":[{"id":"CP7F0m9wv6z6oNG71kYo","postId":"KuLJqLR3Sb19q7V3b0eZ","authorId":"H5UlIuEwmvZvEjapPNrM","text":"Comment aba6cb5a69464bc7","createdAt":1796930424301}],"nextCursor":null} | نجح |  |
| التعليقات | POST /posts/KuLJqLR3Sb19q7V3b0eZ/comments | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Too small: expected string to have >=1 characters"}} | نجح |  |
| التعليقات | DELETE /posts/KuLJqLR3Sb19q7V3b0eZ/comments/CP7F0m9wv6z6oNG71kYo | 200 | 200 {"ok":true} | نجح |  |
| المنشورات | POST /communities/nnSDaUIKK5Y9v0ltALNh/posts | 201 | 201 {"post":{"id":"KdbUiKsIywq5rRqVuk0a","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"image","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424321,"likesCount":0,"commentsCount":0,"title":"Delete aba6cb5a69464bc7"}} | نجح |  |
| المنشورات | DELETE /posts/KdbUiKsIywq5rRqVuk0a | 403 | 403 {"error":{"code":"posts/not-authorized","message":"Only the author or a community leader can delete this post"}} | نجح |  |
| المنشورات | DELETE /posts/KdbUiKsIywq5rRqVuk0a | 200 | 200 {"ok":true} | نجح |  |
| منشورات عضو المنتدى | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/posts | 200 | 200 {"posts":[{"id":"eBxqzTLilMcwra6ejbYZ","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"blog","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424154,"likesCount":0,"commentsCount":0,"title":"Blog aba6cb5a69464bc7"},{"id | نجح | جلب منشورات عضو المنتدى |
| منشورات عضو المنتدى | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/posts?pageSize=1 | 200 | 200 {"posts":[{"id":"eBxqzTLilMcwra6ejbYZ","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"blog","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424154,"likesCount":0,"commentsCount":0,"title":"Blog aba6cb5a69464bc7"}],"ne | نجح | ترقيم صفحات منشورات عضو المنتدى |
| منشورات عضو المنتدى | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/posts?cursor=1796930424154_eBxqzTLilMcwra6ejbYZ&pageSize=1 | 200 | 200 {"posts":[{"id":"7VcOEhYSXCfkVYklYSsh","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"poll","authorId":"3a97Egtv3ceLPgTUS8lQ","createdAt":1796930424146,"likesCount":0,"commentsCount":0,"title":"Poll aba6cb5a69464bc7"}],"ne | نجح | متابعة ترقيم صفحات منشورات العضو بالمؤشر المركب |
| منشورات عضو المنتدى | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/posts | 200 | 200 {"posts":[],"nextCursor":null} | نجح | منشورات عضو لم ينشر بعد |
| منشورات عضو المنتدى | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/posts?pageSize=0 | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Too small: expected number to be >0"}} | نجح | pageSize غير صالح |
| منشورات عضو المنتدى | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/posts?cursor=invalid | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid cursor format"}} | نجح | cursor نصي تالف مرفوض |
| منشورات عضو المنتدى | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/posts?cursor=123.45 | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid cursor format"}} | نجح | cursor عشري مرفوض |
| منشورات عضو المنتدى | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/posts?cursor=Infinity | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid cursor format"}} | نجح | cursor لا نهائي مرفوض |
| منشورات عضو المنتدى | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/posts?cursor=-100 | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid cursor format"}} | نجح | cursor سالب مرفوض |
| منشورات عضو المنتدى | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/posts?cursor=123_ | 400 | 400 {"error":{"code":"posts/invalid-input","message":"Invalid cursor format"}} | نجح | cursor مركب ناقص المعرف مرفوض |
| حائط بروفايل العضو | POST /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall | 201 | 201 {"comment":{"id":"Cae49kYdvO2gDVRmC1pR","communityId":"nnSDaUIKK5Y9v0ltALNh","profileUserId":"3a97Egtv3ceLPgTUS8lQ","authorId":"H5UlIuEwmvZvEjapPNrM","text":"Wall comment 1 by B aba6cb5a69464bc7","createdAt":179693042436 | نجح | عضو يكتب تعليقاً أول على حائط عضو آخر |
| حائط بروفايل العضو | POST /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Too small: expected string to have >=1 characters"}} | نجح | نص فارغ مرفوض |
| حائط بروفايل العضو | POST /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Too small: expected string to have >=1 characters"}} | نجح | نص مسافات فقط مرفوض بعد trim |
| حائط بروفايل العضو | POST /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall | 201 | 201 {"comment":{"id":"SHC04Hsf8dMzn6mepfob","communityId":"nnSDaUIKK5Y9v0ltALNh","profileUserId":"3a97Egtv3ceLPgTUS8lQ","authorId":"H5UlIuEwmvZvEjapPNrM","text":"Wall comment 2 by B aba6cb5a69464bc7","createdAt":179693042438 | نجح | عضو يكتب تعليقاً ثانياً على الحائط |
| حائط بروفايل العضو | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall | 200 | 200 {"comments":[{"id":"SHC04Hsf8dMzn6mepfob","communityId":"nnSDaUIKK5Y9v0ltALNh","profileUserId":"3a97Egtv3ceLPgTUS8lQ","authorId":"H5UlIuEwmvZvEjapPNrM","text":"Wall comment 2 by B aba6cb5a69464bc7","createdAt":1796930424 | نجح | جلب تعليقات حائط العضو كاملة |
| حائط بروفايل العضو | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall?pageSize=1 | 200 | 200 {"comments":[{"id":"SHC04Hsf8dMzn6mepfob","communityId":"nnSDaUIKK5Y9v0ltALNh","profileUserId":"3a97Egtv3ceLPgTUS8lQ","authorId":"H5UlIuEwmvZvEjapPNrM","text":"Wall comment 2 by B aba6cb5a69464bc7","createdAt":1796930424 | نجح | ترقيم صفحات تعليقات الحائط الصفحة الأولى |
| حائط بروفايل العضو | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall?cursor=1796930424383_SHC04Hsf8dMzn6mepfob&pageSize=1 | 200 | 200 {"comments":[{"id":"Cae49kYdvO2gDVRmC1pR","communityId":"nnSDaUIKK5Y9v0ltALNh","profileUserId":"3a97Egtv3ceLPgTUS8lQ","authorId":"H5UlIuEwmvZvEjapPNrM","text":"Wall comment 1 by B aba6cb5a69464bc7","createdAt":1796930424 | نجح | ترقيم صفحات تعليقات الحائط الصفحة الثانية بالمؤشر المركب |
| حائط بروفايل العضو | ASSERT cursor pagination integrity | Two distinct comments across page 1 and page 2 | page1=SHC04Hsf8dMzn6mepfob, page2=Cae49kYdvO2gDVRmC1pR | نجح | المؤشر المركب جلب تعليقاً مختلفاً دون تكرار أو تفويت |
| حائط بروفايل العضو | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall?cursor=invalid | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Invalid cursor format"}} | نجح | cursor حائط غير صالح مرفوض |
| حائط بروفايل العضو | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall?cursor=123.45 | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Invalid cursor format"}} | نجح | cursor حائط عشري مرفوض |
| حائط بروفايل العضو | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall?cursor=Infinity | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Invalid cursor format"}} | نجح | cursor حائط لا نهائي مرفوض |
| حائط بروفايل العضو | GET /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall?cursor=0 | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Invalid cursor format"}} | نجح | cursor حائط بصفر مرفوض |
| حائط بروفايل العضو | DELETE /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall/Cae49kYdvO2gDVRmC1pR | 200 | 200 {"ok":true} | نجح | صاحب البروفايل يستطيع حذف أي تعليق على حائطه |
| حائط بروفايل العضو | DELETE /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall/SHC04Hsf8dMzn6mepfob | 200 | 200 {"ok":true} | نجح | كاتب التعليق يستطيع حذف تعليقه الخاص |
| حائط بروفايل العضو | DELETE /communities/nnSDaUIKK5Y9v0ltALNh/members/3a97Egtv3ceLPgTUS8lQ/wall/aba6cb5a69464bc7-missing | 404 | 404 {"error":{"code":"communities/comment-not-found","message":"Wall comment not found"}} | نجح | تعليق حائط غير موجود |
| الدردشة العامة | POST /communities/nnSDaUIKK5Y9v0ltALNh/chats | 201 | 201 {"chat":{"id":"YEaEbZkherXKIrNNzpWb","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"public","name":"Public aba6cb5a69464bc7","bio":"","coverUrl":"","iconUrl":"","createdBy":"3a97Egtv3ceLPgTUS8lQ"}} | نجح |  |
| الدردشة العامة | POST /communities/nnSDaUIKK5Y9v0ltALNh/chats | 400 | 400 {"error":{"code":"chat/invalid-input","message":"Too small: expected string to have >=1 characters"}} | نجح |  |
| الدردشة العامة | GET /communities/nnSDaUIKK5Y9v0ltALNh/chats | 200 | 200 {"chats":[{"id":"YEaEbZkherXKIrNNzpWb","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"public","name":"Public aba6cb5a69464bc7","bio":"","coverUrl":"","iconUrl":"","createdBy":"3a97Egtv3ceLPgTUS8lQ"}],"nextCursor":null} | نجح |  |
| الدردشة | GET /chats/YEaEbZkherXKIrNNzpWb | 200 | 200 {"chat":{"id":"YEaEbZkherXKIrNNzpWb","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"public","name":"Public aba6cb5a69464bc7","bio":"","coverUrl":"","iconUrl":"","createdBy":"3a97Egtv3ceLPgTUS8lQ"}} | نجح |  |
| الدردشة | GET /chats/aba6cb5a69464bc7-missing | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح |  |
| الدردشة | POST /chats/YEaEbZkherXKIrNNzpWb/join | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | POST /chats/YEaEbZkherXKIrNNzpWb/join | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| الدردشة العامة | PATCH /chats/YEaEbZkherXKIrNNzpWb | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | POST /chats/YEaEbZkherXKIrNNzpWb/messages | 201 | 201 {"message":{"id":"z9bkiRWOBJlxMxmKr8Nj","type":"public","kind":"text","senderId":"3a97Egtv3ceLPgTUS8lQ","text":"Message aba6cb5a69464bc7","createdAt":1796930424468}} | نجح |  |
| الدردشة والرد | POST /chats/YEaEbZkherXKIrNNzpWb/messages | 201 | 201 {"message":{"id":"M06pYZJ6kKm7ZFuaTMQ6","type":"public","kind":"text","senderId":"H5UlIuEwmvZvEjapPNrM","text":"Reply aba6cb5a69464bc7","createdAt":1796930424477,"replyToId":"z9bkiRWOBJlxMxmKr8Nj","replyToSenderName":"sm | نجح |  |
| الدردشة والرد | POST /chats/YEaEbZkherXKIrNNzpWb/messages | 201 | 201 {"message":{"id":"pEMqXh1RHUZkbQNjBsT6","type":"public","kind":"text","senderId":"H5UlIuEwmvZvEjapPNrM","text":"Reply empty sender aba6cb5a69464bc7","createdAt":1796930424485,"replyToId":"z9bkiRWOBJlxMxmKr8Nj","replyToTe | نجح | senderName فارغ |
| الدردشة والرد | POST /chats/YEaEbZkherXKIrNNzpWb/messages | 201 | 201 {"message":{"id":"Rj5fF6ezv2HqpTtMkN81","type":"public","kind":"text","senderId":"H5UlIuEwmvZvEjapPNrM","text":"Reply missing sender aba6cb5a69464bc7","createdAt":1796930424492,"replyToId":"z9bkiRWOBJlxMxmKr8Nj","replyTo | نجح | senderName غائب |
| الدردشة الإدارية | POST /chats/YEaEbZkherXKIrNNzpWb/co-hosts/H5UlIuEwmvZvEjapPNrM/invite | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/YEaEbZkherXKIrNNzpWb/co-hosts/accept | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | DELETE /chats/YEaEbZkherXKIrNNzpWb/co-hosts/H5UlIuEwmvZvEjapPNrM | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/YEaEbZkherXKIrNNzpWb/co-hosts/H5UlIuEwmvZvEjapPNrM/invite | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/YEaEbZkherXKIrNNzpWb/co-hosts/decline | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/YEaEbZkherXKIrNNzpWb/host | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/YEaEbZkherXKIrNNzpWb/claim-ownership | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | GET /chats/YEaEbZkherXKIrNNzpWb/messages/older?beforeCreatedAt=1796930484535 | 200 | 200 {"messages":[{"id":"Rj5fF6ezv2HqpTtMkN81","type":"public","kind":"text","senderId":"H5UlIuEwmvZvEjapPNrM","text":"Reply missing sender aba6cb5a69464bc7","createdAt":1796930424492,"replyToId":"z9bkiRWOBJlxMxmKr8Nj","reply | نجح |  |
| الدردشة | GET /chats/YEaEbZkherXKIrNNzpWb/messages/older | 400 | 400 {"error":{"code":"chat/invalid-input","message":"Invalid input: expected number, received NaN"}} | نجح |  |
| الدردشة | GET /chats/YEaEbZkherXKIrNNzpWb/membership | 200 | 200 {"membership":{"uid":"H5UlIuEwmvZvEjapPNrM","joinedAt":1796930424452,"pinned":false,"backgroundUrl":"","isCoHost":false,"coHostInvitePending":false}} | نجح |  |
| الدردشة | PATCH /chats/YEaEbZkherXKIrNNzpWb/membership | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | GET /chats/YEaEbZkherXKIrNNzpWb/members | 200 | 200 {"members":[{"uid":"3a97Egtv3ceLPgTUS8lQ","joinedAt":1796930424425,"isCoHost":false,"coHostInvitePending":false},{"uid":"H5UlIuEwmvZvEjapPNrM","joinedAt":1796930424452,"isCoHost":false,"coHostInvitePending":false}],"next | نجح |  |
| الدردشة | GET /chats/YEaEbZkherXKIrNNzpWb/members?pageSize=0 | 400 | 400 {"error":{"code":"chat/invalid-input","message":"Too small: expected number to be >0"}} | نجح |  |
| الدردشة | GET /chats/YEaEbZkherXKIrNNzpWb/members/preview | 200 | 200 {"members":[{"uid":"3a97Egtv3ceLPgTUS8lQ","joinedAt":1796930424425,"isCoHost":false},{"uid":"H5UlIuEwmvZvEjapPNrM","joinedAt":1796930424452,"isCoHost":false}]} | نجح |  |
| الدردشة | GET /communities/nnSDaUIKK5Y9v0ltALNh/my-chats | 200 | 200 {"chats":[{"id":"YEaEbZkherXKIrNNzpWb","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"public","name":"Public updated aba6cb5a69464bc7","bio":"updated","coverUrl":"","iconUrl":"","createdBy":"3a97Egtv3ceLPgTUS8lQ"}],"pinned | نجح |  |
| الدردشة | POST /chats/YEaEbZkherXKIrNNzpWb/messages/image | 201 | 201 {"message":{"id":"FjHzsQQ8n0v1v0uVd2QU","type":"public","kind":"image","senderId":"H5UlIuEwmvZvEjapPNrM","text":"","createdAt":1796930424576,"imageUrl":"https://example.invalid/image.png"}} | نجح |  |
| الدردشة | POST /chats/YEaEbZkherXKIrNNzpWb/messages/audio | 201 | 201 {"message":{"id":"4Y84Nyh6ElN7OseebtgY","type":"public","kind":"audio","senderId":"H5UlIuEwmvZvEjapPNrM","text":"","createdAt":1796930424583,"audioUrl":"https://example.invalid/audio.ogg","durationSec":1}} | نجح |  |
| الدردشة | DELETE /chats/YEaEbZkherXKIrNNzpWb/messages/z9bkiRWOBJlxMxmKr8Nj | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الخاصة | POST /communities/nnSDaUIKK5Y9v0ltALNh/private-chats | 201 | 201 {"chat":{"id":"3UIOXXaum35gxBXauvx0","communityId":"nnSDaUIKK5Y9v0ltALNh","type":"private","name":"","bio":"","coverUrl":"","iconUrl":"","createdBy":"3a97Egtv3ceLPgTUS8lQ"}} | نجح |  |
| الدردشة الخاصة | POST /communities/nnSDaUIKK5Y9v0ltALNh/private-chats | 400 | 400 {"error":{"code":"chat/cannot-message-self","message":"Cannot start a private chat with yourself"}} | نجح | لا يسمح بمراسلة النفس |
| الدردشة الخاصة | POST /chats/3UIOXXaum35gxBXauvx0/accept-request | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الخاصة | POST /chats/3UIOXXaum35gxBXauvx0/leave-with-notice | 200 | 200 {"ok":true} | نجح |  |
| البحث | GET /search?tab=communities&q=Smoke%20aba6cb5a69464bc7 | 200 | 200 {"results":[{"id":"nnSDaUIKK5Y9v0ltALNh","type":"community","title":"Smoke aba6cb5a69464bc7","subtitle":"Amino ID: nnSDaUIKK5","extraInfo":"2 أعضاء \| English","description":"Test community aba6cb5a69464bc7","photoURL":"h | نجح |  |
| البحث | GET /search?tab=invalid&q=test | 400 | 400 {"error":{"code":"search/invalid-input","message":"Invalid option: expected one of \"communities\"\|\"users\"\|\"chats\"\|\"others\""}} | نجح |  |
| SSE trigger | POST /communities/nnSDaUIKK5Y9v0ltALNh/members/H5UlIuEwmvZvEjapPNrM/kick | 200 | 200 {"ok":true} | نجح |  |
| SSE trigger | POST /communities/nnSDaUIKK5Y9v0ltALNh/join | 200 | 200 {"ok":true} | نجح |  |
| SSE المجتمعات | GET /me/communities/stream (SSE) | 200, CORS allow-origin http://localhost:3000, credentials true, initial + communities:changed after user 2 action | 200 initial=[{"community":{"id":"nnSDaUIKK5Y9v0ltALNh","name":"Smoke aba6cb5a69464bc7","nameLower":"smoke aba6cb update=communities:changed; ACAO=http://localhost:3000; ACAC=true | نجح | تحقق من الحالة الابتدائية والتحديث وCORS؛ موضع الاشتباه عند فشل الترويسات: backend/src/realtime/stream.ts:25-28 |
| SSE trigger | POST /chats/YEaEbZkherXKIrNNzpWb/messages | 201 | 201 {"message":{"id":"YTQ0WYwKAHNNLCCE1f9X","type":"public","kind":"text","senderId":"H5UlIuEwmvZvEjapPNrM","text":"SSE message aba6cb5a69464bc7","createdAt":1796930424681}} | نجح |  |
| SSE الرسائل | GET /chats/YEaEbZkherXKIrNNzpWb/messages/stream (SSE) | 200, CORS allow-origin http://localhost:3000, credentials true, initial + message:new after user 2 action | 200 initial=[{"id":"4Y84Nyh6ElN7OseebtgY","type":"public","kind":"audio","senderId":"H5UlIuEwmvZvEjapPNrM","text update=message:new; ACAO=http://localhost:3000; ACAC=true | نجح | تحقق من الحالة الابتدائية والتحديث وCORS؛ موضع الاشتباه عند فشل الترويسات: backend/src/realtime/stream.ts:25-28 |
| الدردشة | POST /chats/YEaEbZkherXKIrNNzpWb/leave | 200 | 200 {"ok":true} | نجح |  |
| الدردشة | POST /chats/YEaEbZkherXKIrNNzpWb/join | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/YEaEbZkherXKIrNNzpWb/members/H5UlIuEwmvZvEjapPNrM/kick | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | POST /chats/YEaEbZkherXKIrNNzpWb/members/H5UlIuEwmvZvEjapPNrM/ban | 200 | 200 {"ok":true} | نجح |  |
| الدردشة الإدارية | GET /chats/YEaEbZkherXKIrNNzpWb/members/H5UlIuEwmvZvEjapPNrM/ban | 200 | 200 {"ban":{"uid":"H5UlIuEwmvZvEjapPNrM","bannedBy":"3a97Egtv3ceLPgTUS8lQ","bannedAt":1796930424712,"bannedUntil":1796934024712}} | نجح |  |
| الدردشة | DELETE /chats/YEaEbZkherXKIrNNzpWb | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | POST /auth/change-password | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | POST /auth/login | 200 | 200 {"user":{"uid":"3a97Egtv3ceLPgTUS8lQ","displayName":"smoke-aba6cb5a69464bc7-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| المصادقة | DELETE /auth/account | 401 | 401 {"error":{"code":"auth/wrong-password","message":"Current password is incorrect"}} | نجح |  |
| المنتديات | POST /communities/nnSDaUIKK5Y9v0ltALNh/leave | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | DELETE /auth/account | 200 | 200 {"ok":true} | نجح | حذف حساب الاختبار الثاني وبياناته التي أنشأها هذا التشغيل فقط |
| المصادقة | POST /auth/logout | 200 | 200 {"ok":true} | نجح |  |
| المصادقة | GET /auth/me | 401 | 401 {"error":{"code":"auth/missing-access-token","message":"Unauthorized"}} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"wT9JnliRLlwFsmXdK8GR","displayName":"sm-aba6cb5a69464bc7-desc","photoURL":null,"authProvider":"password"}} | نجح |  |
| المنتديات - وصف اختياري | POST /communities | 201 | 201 {"community":{"id":"JHuAUFu487DGUZz04YoS","name":"Smoke description empty aba6cb5a69464bc7","nameLower":"smoke description empty aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl | نجح | جسم الواجهة الفعلي؛ الوصف الفارغ مقبول |
| المنتديات - وصف اختياري | POST /communities | community.description matches expected value | 201 community.description="" | نجح | الوصف الفارغ يُعاد كسلسلة فارغة |
| المنتديات - وصف اختياري | POST /communities | 201 | 201 {"community":{"id":"FEUz7bHjLQvYZKaXaFMv","name":"Smoke description missing aba6cb5a69464bc7","nameLower":"smoke description missing aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","cove | نجح | الوصف غير موجود |
| المنتديات - وصف اختياري | POST /communities | community.description matches expected value | 201 community.description="" | نجح | غياب الوصف يستخدم القيمة الافتراضية |
| المنتديات - وصف اختياري | POST /communities | 201 | 201 {"community":{"id":"zu7xnBeCDpy8AObN2dRV","name":"Smoke description whitespace aba6cb5a69464bc7","nameLower":"smoke description whitespace aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png" | نجح | الوصف المكوّن من مسافات يُقصّ إلى سلسلة فارغة |
| المنتديات - وصف اختياري | POST /communities | community.description matches expected value | 201 community.description="" | نجح | الوصف بعد trim يُعاد كسلسلة فارغة |
| المنتديات - وصف اختياري | POST /communities | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Too big: expected string to have <=2000 characters"}} | نجح | يتجاوز الحد الأقصى 2000 حرف |
| المنتديات - وصف اختياري | POST /communities | 400 | 400 {"error":{"code":"communities/invalid-input","message":"Too small: expected string to have >=1 characters"}} | نجح | الاسم الفارغ يظل مرفوضاً |
| المنتديات - وصف اختياري | DELETE /auth/account | 200 | 200 {"ok":true} | نجح | حذف حساب الحالات يزيل المنتديات التجريبية التي أنشأها هذا التشغيل |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"8YHQxNLx2RNF4MnDvE0B","displayName":"sm-aba6cb5a69464bc7-owner-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"sTbXbMNlN83bUQXw2FMq","displayName":"sm-aba6cb5a69464bc7-member-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /communities | 201 | 201 {"community":{"id":"d4dggGo5Z9AhneT9vfzq","name":"Smoke owner-delete aba6cb5a69464bc7","nameLower":"smoke owner-delete aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https:/ | نجح |  |
| حذف حساب مالك المنتدى | POST /communities/d4dggGo5Z9AhneT9vfzq/join | 200 | 200 {"ok":true} | نجح |  |
| حذف حساب مالك المنتدى | POST /communities/d4dggGo5Z9AhneT9vfzq/posts | 201 | 201 {"post":{"id":"SgiXodptewk59qRZq9n6","communityId":"d4dggGo5Z9AhneT9vfzq","type":"image","authorId":"8YHQxNLx2RNF4MnDvE0B","createdAt":1796930425094,"likesCount":0,"commentsCount":0,"title":"Owned post aba6cb5a69464bc7"} | نجح |  |
| حذف حساب مالك المنتدى | POST /posts/SgiXodptewk59qRZq9n6/comments | 201 | 201 {"comment":{"id":"F8uqwBgnWTrfch4bDHIN","postId":"SgiXodptewk59qRZq9n6","authorId":"sTbXbMNlN83bUQXw2FMq","text":"Member comment aba6cb5a69464bc7","createdAt":1796930425103}} | نجح |  |
| حذف حساب مالك المنتدى | POST /communities/d4dggGo5Z9AhneT9vfzq/chats | 201 | 201 {"chat":{"id":"3k5N97uhEHDtA9hwepvo","communityId":"d4dggGo5Z9AhneT9vfzq","type":"public","name":"Owner public aba6cb5a69464bc7","bio":"","coverUrl":"","iconUrl":"","createdBy":"8YHQxNLx2RNF4MnDvE0B"}} | نجح |  |
| حذف حساب مالك المنتدى | POST /chats/3k5N97uhEHDtA9hwepvo/join | 200 | 200 {"ok":true} | نجح |  |
| حذف حساب مالك المنتدى | POST /chats/3k5N97uhEHDtA9hwepvo/messages | 201 | 201 {"message":{"id":"znp3s2bmkncEegUZSh3l","type":"public","kind":"text","senderId":"sTbXbMNlN83bUQXw2FMq","text":"Member public message aba6cb5a69464bc7","createdAt":1796930425133}} | نجح |  |
| حذف حساب مالك المنتدى | POST /communities/d4dggGo5Z9AhneT9vfzq/private-chats | 201 | 201 {"chat":{"id":"IAfB7hBIaweWC4KwG6mx","communityId":"d4dggGo5Z9AhneT9vfzq","type":"private","name":"","bio":"","coverUrl":"","iconUrl":"","createdBy":"8YHQxNLx2RNF4MnDvE0B"}} | نجح |  |
| حذف حساب مالك المنتدى | POST /chats/IAfB7hBIaweWC4KwG6mx/accept-request | 200 | 200 {"ok":true} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"5z9tfl2YQmAG40XoCUBZ","displayName":"sm-aba6cb5a69464bc7-outsider-a","photoURL":null,"authProvider":"password"}} | نجح |  |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx | error.code matches expected value | 404 error.code="chat/not-found" | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx | error.code matches expected value | 404 error.code="chat/not-found" | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx | 200 | 200 {"chat":{"id":"IAfB7hBIaweWC4KwG6mx","communityId":"d4dggGo5Z9AhneT9vfzq","type":"private","name":"","bio":"","coverUrl":"","iconUrl":"","createdBy":"8YHQxNLx2RNF4MnDvE0B"}} | نجح | الطرف الأول |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx | 200 | 200 {"chat":{"id":"IAfB7hBIaweWC4KwG6mx","communityId":"d4dggGo5Z9AhneT9vfzq","type":"private","name":"","bio":"","coverUrl":"","iconUrl":"","createdBy":"8YHQxNLx2RNF4MnDvE0B"}} | نجح | الطرف الثاني |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx/members/preview | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx/members/preview | error.code matches expected value | 404 error.code="chat/not-found" | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx/members/preview | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx/members/preview | error.code matches expected value | 404 error.code="chat/not-found" | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx/members/preview | 200 | 200 {"members":[{"uid":"8YHQxNLx2RNF4MnDvE0B","joinedAt":1796930425143,"isCoHost":false},{"uid":"sTbXbMNlN83bUQXw2FMq","joinedAt":1796930425143,"isCoHost":false}]} | نجح | الطرف الأول |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx/members/preview | 200 | 200 {"members":[{"uid":"8YHQxNLx2RNF4MnDvE0B","joinedAt":1796930425143,"isCoHost":false},{"uid":"sTbXbMNlN83bUQXw2FMq","joinedAt":1796930425143,"isCoHost":false}]} | نجح | الطرف الثاني |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx/members?pageSize=10 | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx/members?pageSize=10 | error.code matches expected value | 404 error.code="chat/not-found" | نجح | بلا جلسة |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx/members?pageSize=10 | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx/members?pageSize=10 | error.code matches expected value | 404 error.code="chat/not-found" | نجح | مستخدم ليس طرفاً |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx/members?pageSize=10 | 200 | 200 {"members":[{"uid":"8YHQxNLx2RNF4MnDvE0B","joinedAt":1796930425143,"isCoHost":false,"coHostInvitePending":false},{"uid":"sTbXbMNlN83bUQXw2FMq","joinedAt":1796930425143,"isCoHost":false,"coHostInvitePending":false}],"next | نجح | الطرف الأول |
| خصوصية الدردشة الخاصة | GET /chats/IAfB7hBIaweWC4KwG6mx/members?pageSize=10 | 200 | 200 {"members":[{"uid":"8YHQxNLx2RNF4MnDvE0B","joinedAt":1796930425143,"isCoHost":false,"coHostInvitePending":false},{"uid":"sTbXbMNlN83bUQXw2FMq","joinedAt":1796930425143,"isCoHost":false,"coHostInvitePending":false}],"next | نجح | الطرف الثاني |
| قراءة دردشة عامة بلا جلسة | GET /chats/3k5N97uhEHDtA9hwepvo | 200 | 200 {"chat":{"id":"3k5N97uhEHDtA9hwepvo","communityId":"d4dggGo5Z9AhneT9vfzq","type":"public","name":"Owner public aba6cb5a69464bc7","bio":"","coverUrl":"","iconUrl":"","createdBy":"8YHQxNLx2RNF4MnDvE0B"}} | نجح |  |
| قراءة دردشة عامة بلا جلسة | GET /chats/3k5N97uhEHDtA9hwepvo/members/preview | 200 | 200 {"members":[{"uid":"8YHQxNLx2RNF4MnDvE0B","joinedAt":1796930425110,"isCoHost":false},{"uid":"sTbXbMNlN83bUQXw2FMq","joinedAt":1796930425119,"isCoHost":false}]} | نجح |  |
| قراءة دردشة عامة بلا جلسة | GET /chats/3k5N97uhEHDtA9hwepvo/members?pageSize=10 | 200 | 200 {"members":[{"uid":"8YHQxNLx2RNF4MnDvE0B","joinedAt":1796930425110,"isCoHost":false,"coHostInvitePending":false},{"uid":"sTbXbMNlN83bUQXw2FMq","joinedAt":1796930425119,"isCoHost":false,"coHostInvitePending":false}],"next | نجح |  |
| حذف حساب مالك المنتدى | DELETE /auth/account | 200 | 200 {"ok":true} | نجح |  |
| حذف حساب مالك المنتدى وSSE | GET /me/communities/stream (SSE) | 200, CORS allow-origin http://localhost:3000, credentials true, initial + communities:changed after user 2 action | 200 initial=[{"community":{"id":"d4dggGo5Z9AhneT9vfzq","name":"Smoke owner-delete aba6cb5a69464bc7","nameLower": update=communities:changed; ACAO=http://localhost:3000; ACAC=true | نجح | تحقق من الحالة الابتدائية والتحديث وCORS؛ موضع الاشتباه عند فشل الترويسات: backend/src/realtime/stream.ts:25-28 |
| حذف حساب مالك المنتدى | GET /communities/d4dggGo5Z9AhneT9vfzq | 404 | 404 {"error":{"code":"communities/not-found","message":"Community not found"}} | نجح |  |
| حذف حساب مالك المنتدى | GET /posts/SgiXodptewk59qRZq9n6 | 404 | 404 {"error":{"code":"posts/not-found","message":"Post not found"}} | نجح |  |
| حذف حساب مالك المنتدى | GET /chats/3k5N97uhEHDtA9hwepvo | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | اختفاء الدردشة العامة التابعة للمنتدى المحذوف |
| حذف حساب مالك المنتدى | GET /chats/IAfB7hBIaweWC4KwG6mx | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح | اختفاء الدردشة الخاصة التابعة للمنتدى المحذوف |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"Zr39gkZ4mNr8eqSHfWcT","displayName":"sm-aba6cb5a69464bc7-owner-b","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"cqwEuzzIXrCHOTou5cCF","displayName":"sm-aba6cb5a69464bc7-member-b","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"vFruD2vDu1kGhYMNCFBD","displayName":"sm-aba6cb5a69464bc7-survivor-b","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /communities | 201 | 201 {"community":{"id":"0vXq8CObg7Nh8xpB7Erk","name":"Smoke counter-check aba6cb5a69464bc7","nameLower":"smoke counter-check aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/0vXq8CObg7Nh8xpB7Erk/join | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/0vXq8CObg7Nh8xpB7Erk/join | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/0vXq8CObg7Nh8xpB7Erk/posts | 201 | 201 {"post":{"id":"qi3rta0zv24yvrRUmRF7","communityId":"0vXq8CObg7Nh8xpB7Erk","type":"image","authorId":"Zr39gkZ4mNr8eqSHfWcT","createdAt":1796930425408,"likesCount":0,"commentsCount":0,"title":"Counter post aba6cb5a69464bc7 | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/0vXq8CObg7Nh8xpB7Erk/posts | 201 | 201 {"post":{"id":"RVrsdjU0TkgI8XlZc8q9","communityId":"0vXq8CObg7Nh8xpB7Erk","type":"poll","authorId":"Zr39gkZ4mNr8eqSHfWcT","createdAt":1796930425414,"likesCount":0,"commentsCount":0,"title":"Counter poll aba6cb5a69464bc7" | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/0vXq8CObg7Nh8xpB7Erk/chats | 201 | 201 {"chat":{"id":"YkJbbGS7xZuCW9N9g0ES","communityId":"0vXq8CObg7Nh8xpB7Erk","type":"public","name":"Counter chat aba6cb5a69464bc7","bio":"","coverUrl":"","iconUrl":"","createdBy":"Zr39gkZ4mNr8eqSHfWcT"}} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /chats/YkJbbGS7xZuCW9N9g0ES/join | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /chats/YkJbbGS7xZuCW9N9g0ES/join | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /chats/YkJbbGS7xZuCW9N9g0ES/messages | 201 | 201 {"message":{"id":"p52QEHkNrYqYx2hYEbc8","type":"public","kind":"text","senderId":"Zr39gkZ4mNr8eqSHfWcT","text":"Surviving message aba6cb5a69464bc7","createdAt":1796930425452}} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /chats/YkJbbGS7xZuCW9N9g0ES/messages | 201 | 201 {"message":{"id":"xICErRYge2ET2yAnhvL1","type":"public","kind":"text","senderId":"cqwEuzzIXrCHOTou5cCF","text":"Deleted last message aba6cb5a69464bc7","createdAt":1796930425462}} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/qi3rta0zv24yvrRUmRF7/like | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/qi3rta0zv24yvrRUmRF7/comments | 201 | 201 {"comment":{"id":"Dt0hxaA6C0HtvBxFENvj","postId":"qi3rta0zv24yvrRUmRF7","authorId":"cqwEuzzIXrCHOTou5cCF","text":"Comment cqwEuzzIXrCHOTou5cCF aba6cb5a69464bc7","createdAt":1796930425482}} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/RVrsdjU0TkgI8XlZc8q9/vote | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/qi3rta0zv24yvrRUmRF7/like | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/qi3rta0zv24yvrRUmRF7/comments | 201 | 201 {"comment":{"id":"ubClnp41btLwgNFYBGBL","postId":"qi3rta0zv24yvrRUmRF7","authorId":"vFruD2vDu1kGhYMNCFBD","text":"Comment vFruD2vDu1kGhYMNCFBD aba6cb5a69464bc7","createdAt":1796930425507}} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/RVrsdjU0TkgI8XlZc8q9/vote | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /posts/qi3rta0zv24yvrRUmRF7/comments | 201 | 201 {"comment":{"id":"WXp7Gfg6rv4PDVAiTJf5","postId":"qi3rta0zv24yvrRUmRF7","authorId":"Zr39gkZ4mNr8eqSHfWcT","text":"Owner comment aba6cb5a69464bc7","createdAt":1796930425524}} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /users/vFruD2vDu1kGhYMNCFBD/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /users/vFruD2vDu1kGhYMNCFBD/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /users/cqwEuzzIXrCHOTou5cCF/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /users/Zr39gkZ4mNr8eqSHfWcT/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /users/Zr39gkZ4mNr8eqSHfWcT/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/0vXq8CObg7Nh8xpB7Erk/members/vFruD2vDu1kGhYMNCFBD/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/0vXq8CObg7Nh8xpB7Erk/members/vFruD2vDu1kGhYMNCFBD/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/0vXq8CObg7Nh8xpB7Erk/members/cqwEuzzIXrCHOTou5cCF/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/0vXq8CObg7Nh8xpB7Erk/members/Zr39gkZ4mNr8eqSHfWcT/follow | 200 | 200 {"ok":true} | نجح |  |
| حذف مستخدم عادي - تجهيز | POST /communities/0vXq8CObg7Nh8xpB7Erk/members/Zr39gkZ4mNr8eqSHfWcT/follow | 200 | 200 {"ok":true} | نجح |  |
| عدادات قبل الحذف | GET /posts/qi3rta0zv24yvrRUmRF7 | 200 | 200 {"post":{"id":"qi3rta0zv24yvrRUmRF7","communityId":"0vXq8CObg7Nh8xpB7Erk","type":"image","authorId":"Zr39gkZ4mNr8eqSHfWcT","createdAt":1796930425408,"likesCount":2,"commentsCount":3,"title":"Counter post aba6cb5a69464bc7 | نجح |  |
| عدادات قبل الحذف | GET /posts/qi3rta0zv24yvrRUmRF7/likers | 200 | 200 {"userIds":["cqwEuzzIXrCHOTou5cCF","vFruD2vDu1kGhYMNCFBD"]} | نجح |  |
| عدادات قبل الحذف | GET /posts/qi3rta0zv24yvrRUmRF7/comments?pageSize=50 | 200 | 200 {"comments":[{"id":"WXp7Gfg6rv4PDVAiTJf5","postId":"qi3rta0zv24yvrRUmRF7","authorId":"Zr39gkZ4mNr8eqSHfWcT","text":"Owner comment aba6cb5a69464bc7","createdAt":1796930425524},{"id":"ubClnp41btLwgNFYBGBL","postId":"qi3rta | نجح |  |
| عدادات قبل الحذف | GET /posts/qi3rta0zv24yvrRUmRF7 | likesCount equals listed-row COUNT | 200 likesCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات قبل الحذف | GET /posts/qi3rta0zv24yvrRUmRF7 | commentsCount equals listed-row COUNT | 200 commentsCount=3; COUNT=3 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات التصويت قبل الحذف | GET /posts/RVrsdjU0TkgI8XlZc8q9 | 200 | 200 {"post":{"id":"RVrsdjU0TkgI8XlZc8q9","communityId":"0vXq8CObg7Nh8xpB7Erk","type":"poll","authorId":"Zr39gkZ4mNr8eqSHfWcT","createdAt":1796930425414,"likesCount":0,"commentsCount":0,"title":"Counter poll aba6cb5a69464bc7" | نجح |  |
| عدادات التصويت قبل الحذف | GET /me/post-states?postIds=RVrsdjU0TkgI8XlZc8q9&pollPostIds=RVrsdjU0TkgI8XlZc8q9 | 200 | 200 {"likedIds":[],"savedIds":[],"votes":{"RVrsdjU0TkgI8XlZc8q9":"yes-aba6cb5a69464bc7"}} | نجح |  |
| عدادات التصويت قبل الحذف | GET /posts/RVrsdjU0TkgI8XlZc8q9 | votesTotal matches expected value | 200 votesTotal=2 | نجح | العدد يطابق الأصوات التي أُنشئت عبر API |
| عدادات التصويت قبل الحذف | GET /posts/RVrsdjU0TkgI8XlZc8q9 | optionVotes.yes-aba6cb5a69464bc7 matches expected value | 200 optionVotes.yes-aba6cb5a69464bc7=2 | نجح | العدد يطابق أصوات الخيار عبر API |
| عدادات التصويت قبل الحذف | GET /me/post-states?postIds=RVrsdjU0TkgI8XlZc8q9&pollPostIds=RVrsdjU0TkgI8XlZc8q9 | surviving voter option matches expected value | 200 surviving voter option="yes-aba6cb5a69464bc7" | نجح | تأكد بقاء تصويت العضو الآخر بعد حذف المستخدم |
| عدادات قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk | 200 | 200 {"community":{"id":"0vXq8CObg7Nh8xpB7Erk","name":"Smoke counter-check aba6cb5a69464bc7","nameLower":"smoke counter-check aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https | نجح |  |
| عدادات قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members?pageSize=50 | 200 | 200 {"members":[{"uid":"cqwEuzzIXrCHOTou5cCF","joinedAt":1796930425395},{"uid":"vFruD2vDu1kGhYMNCFBD","joinedAt":1796930425402},{"uid":"Zr39gkZ4mNr8eqSHfWcT","joinedAt":1796930425388}],"nextCursor":null} | نجح |  |
| عدادات قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk | membersCount equals listed-row COUNT | 200 membersCount=3; COUNT=3 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات قبل الحذف | GET /chats/YkJbbGS7xZuCW9N9g0ES | 200 | 200 {"chat":{"id":"YkJbbGS7xZuCW9N9g0ES","communityId":"0vXq8CObg7Nh8xpB7Erk","type":"public","name":"Counter chat aba6cb5a69464bc7","bio":"","coverUrl":"","iconUrl":"","createdBy":"Zr39gkZ4mNr8eqSHfWcT"}} | نجح |  |
| عدادات قبل الحذف | GET /chats/YkJbbGS7xZuCW9N9g0ES/members/preview | 200 | 200 {"members":[{"uid":"Zr39gkZ4mNr8eqSHfWcT","joinedAt":1796930425422,"isCoHost":false},{"uid":"cqwEuzzIXrCHOTou5cCF","joinedAt":1796930425433,"isCoHost":false},{"uid":"vFruD2vDu1kGhYMNCFBD","joinedAt":1796930425444,"isCoHo | نجح |  |
| عدادات قبل الحذف | GET /chats/YkJbbGS7xZuCW9N9g0ES | membersCount equals listed-row COUNT | 200 membersCount=3; COUNT=3 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| آخر رسالة قبل الحذف | GET /chats/YkJbbGS7xZuCW9N9g0ES/messages/older?beforeCreatedAt=1796930485636&pageSize=50 | 200 | 200 {"messages":[{"id":"xICErRYge2ET2yAnhvL1","type":"public","kind":"text","senderId":"cqwEuzzIXrCHOTou5cCF","text":"Deleted last message aba6cb5a69464bc7","createdAt":1796930425462},{"id":"p52QEHkNrYqYx2hYEbc8","type":"pub | نجح |  |
| آخر رسالة قبل الحذف | GET /chats/YkJbbGS7xZuCW9N9g0ES | lastMessageText matches expected value | 200 lastMessageText="Deleted last message aba6cb5a69464bc7" | نجح | قورنت قيمة الملخص بأحدث رسالة باقية في قائمة الرسائل |
| عدادات متابعة قبل الحذف | GET /me/profile | 200 | 200 {"profile":{"id":"Zr39gkZ4mNr8eqSHfWcT","username":"sm-aba6cb5a69464bc7-owner-b","aminoId":"smaba6cb5a69464_kfpdi","avatarUrl":"","bannerUrl":"","bio":"","level":1,"xp":0}} | نجح |  |
| قوائم متابعة قبل الحذف | GET /users/Zr39gkZ4mNr8eqSHfWcT/followers | 200 | 200 {"userIds":["vFruD2vDu1kGhYMNCFBD","cqwEuzzIXrCHOTou5cCF"]} | نجح |  |
| قوائم متابعة قبل الحذف | GET /users/Zr39gkZ4mNr8eqSHfWcT/following | 200 | 200 {"userIds":["vFruD2vDu1kGhYMNCFBD"]} | نجح |  |
| عدادات متابعة قبل الحذف | GET /me/profile | followersCount equals listed-row COUNT | 200 followersCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة قبل الحذف | GET /me/profile | followingCount equals listed-row COUNT | 200 followingCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/Zr39gkZ4mNr8eqSHfWcT/membership | 200 | 200 {"membership":{"communityId":"0vXq8CObg7Nh8xpB7Erk","role":"owner","joinedAt":1796930425388,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/Zr39gkZ4mNr8eqSHfWcT/followers | 200 | 200 {"userIds":["vFruD2vDu1kGhYMNCFBD","cqwEuzzIXrCHOTou5cCF"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/Zr39gkZ4mNr8eqSHfWcT/following | 200 | 200 {"userIds":["vFruD2vDu1kGhYMNCFBD"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/Zr39gkZ4mNr8eqSHfWcT/membership | followersCount equals listed-row COUNT | 200 followersCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/Zr39gkZ4mNr8eqSHfWcT/membership | followingCount equals listed-row COUNT | 200 followingCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة قبل الحذف | GET /me/profile | 200 | 200 {"profile":{"id":"vFruD2vDu1kGhYMNCFBD","username":"sm-aba6cb5a69464bc7-survivor-b","aminoId":"smaba6cb5a69464_pbhwq","avatarUrl":"","bannerUrl":"","bio":"","level":1,"xp":0}} | نجح |  |
| قوائم متابعة قبل الحذف | GET /users/vFruD2vDu1kGhYMNCFBD/followers | 200 | 200 {"userIds":["cqwEuzzIXrCHOTou5cCF","Zr39gkZ4mNr8eqSHfWcT"]} | نجح |  |
| قوائم متابعة قبل الحذف | GET /users/vFruD2vDu1kGhYMNCFBD/following | 200 | 200 {"userIds":["cqwEuzzIXrCHOTou5cCF","Zr39gkZ4mNr8eqSHfWcT"]} | نجح |  |
| عدادات متابعة قبل الحذف | GET /me/profile | followersCount equals listed-row COUNT | 200 followersCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة قبل الحذف | GET /me/profile | followingCount equals listed-row COUNT | 200 followingCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/vFruD2vDu1kGhYMNCFBD/membership | 200 | 200 {"membership":{"communityId":"0vXq8CObg7Nh8xpB7Erk","role":"member","joinedAt":1796930425402,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/vFruD2vDu1kGhYMNCFBD/followers | 200 | 200 {"userIds":["cqwEuzzIXrCHOTou5cCF","Zr39gkZ4mNr8eqSHfWcT"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/vFruD2vDu1kGhYMNCFBD/following | 200 | 200 {"userIds":["cqwEuzzIXrCHOTou5cCF","Zr39gkZ4mNr8eqSHfWcT"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/vFruD2vDu1kGhYMNCFBD/membership | followersCount equals listed-row COUNT | 200 followersCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى قبل الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/vFruD2vDu1kGhYMNCFBD/membership | followingCount equals listed-row COUNT | 200 followingCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| حذف مستخدم عادي | DELETE /auth/account | 200 | 200 {"ok":true} | نجح | عضو عادي له إعجابات وتعليقات وعضوية ومنشورات دردشة ومتابعات |
| عدادات بعد الحذف | GET /posts/qi3rta0zv24yvrRUmRF7 | 200 | 200 {"post":{"id":"qi3rta0zv24yvrRUmRF7","communityId":"0vXq8CObg7Nh8xpB7Erk","type":"image","authorId":"Zr39gkZ4mNr8eqSHfWcT","createdAt":1796930425408,"likesCount":1,"commentsCount":2,"title":"Counter post aba6cb5a69464bc7 | نجح |  |
| عدادات بعد الحذف | GET /posts/qi3rta0zv24yvrRUmRF7/likers | 200 | 200 {"userIds":["vFruD2vDu1kGhYMNCFBD"]} | نجح |  |
| عدادات بعد الحذف | GET /posts/qi3rta0zv24yvrRUmRF7/comments?pageSize=50 | 200 | 200 {"comments":[{"id":"WXp7Gfg6rv4PDVAiTJf5","postId":"qi3rta0zv24yvrRUmRF7","authorId":"Zr39gkZ4mNr8eqSHfWcT","text":"Owner comment aba6cb5a69464bc7","createdAt":1796930425524},{"id":"ubClnp41btLwgNFYBGBL","postId":"qi3rta | نجح |  |
| عدادات بعد الحذف | GET /posts/qi3rta0zv24yvrRUmRF7 | likesCount equals listed-row COUNT | 200 likesCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات بعد الحذف | GET /posts/qi3rta0zv24yvrRUmRF7 | commentsCount equals listed-row COUNT | 200 commentsCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات التصويت بعد الحذف | GET /posts/RVrsdjU0TkgI8XlZc8q9 | 200 | 200 {"post":{"id":"RVrsdjU0TkgI8XlZc8q9","communityId":"0vXq8CObg7Nh8xpB7Erk","type":"poll","authorId":"Zr39gkZ4mNr8eqSHfWcT","createdAt":1796930425414,"likesCount":0,"commentsCount":0,"title":"Counter poll aba6cb5a69464bc7" | نجح |  |
| عدادات التصويت بعد الحذف | GET /me/post-states?postIds=RVrsdjU0TkgI8XlZc8q9&pollPostIds=RVrsdjU0TkgI8XlZc8q9 | 200 | 200 {"likedIds":[],"savedIds":[],"votes":{"RVrsdjU0TkgI8XlZc8q9":"yes-aba6cb5a69464bc7"}} | نجح |  |
| عدادات التصويت بعد الحذف | GET /posts/RVrsdjU0TkgI8XlZc8q9 | votesTotal matches expected value | 200 votesTotal=1 | نجح | العدد يطابق الأصوات التي أُنشئت عبر API |
| عدادات التصويت بعد الحذف | GET /posts/RVrsdjU0TkgI8XlZc8q9 | optionVotes.yes-aba6cb5a69464bc7 matches expected value | 200 optionVotes.yes-aba6cb5a69464bc7=1 | نجح | العدد يطابق أصوات الخيار عبر API |
| عدادات التصويت بعد الحذف | GET /me/post-states?postIds=RVrsdjU0TkgI8XlZc8q9&pollPostIds=RVrsdjU0TkgI8XlZc8q9 | surviving voter option matches expected value | 200 surviving voter option="yes-aba6cb5a69464bc7" | نجح | تأكد بقاء تصويت العضو الآخر بعد حذف المستخدم |
| عدادات بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk | 200 | 200 {"community":{"id":"0vXq8CObg7Nh8xpB7Erk","name":"Smoke counter-check aba6cb5a69464bc7","nameLower":"smoke counter-check aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https | نجح |  |
| عدادات بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members?pageSize=50 | 200 | 200 {"members":[{"uid":"vFruD2vDu1kGhYMNCFBD","joinedAt":1796930425402},{"uid":"Zr39gkZ4mNr8eqSHfWcT","joinedAt":1796930425388}],"nextCursor":null} | نجح |  |
| عدادات بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk | membersCount equals listed-row COUNT | 200 membersCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات بعد الحذف | GET /chats/YkJbbGS7xZuCW9N9g0ES | 200 | 200 {"chat":{"id":"YkJbbGS7xZuCW9N9g0ES","communityId":"0vXq8CObg7Nh8xpB7Erk","type":"public","name":"Counter chat aba6cb5a69464bc7","bio":"","coverUrl":"","iconUrl":"","createdBy":"Zr39gkZ4mNr8eqSHfWcT"}} | نجح |  |
| عدادات بعد الحذف | GET /chats/YkJbbGS7xZuCW9N9g0ES/members/preview | 200 | 200 {"members":[{"uid":"Zr39gkZ4mNr8eqSHfWcT","joinedAt":1796930425422,"isCoHost":false},{"uid":"vFruD2vDu1kGhYMNCFBD","joinedAt":1796930425444,"isCoHost":false}]} | نجح |  |
| عدادات بعد الحذف | GET /chats/YkJbbGS7xZuCW9N9g0ES | membersCount equals listed-row COUNT | 200 membersCount=2; COUNT=2 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| آخر رسالة بعد الحذف | GET /chats/YkJbbGS7xZuCW9N9g0ES/messages/older?beforeCreatedAt=1796930485754&pageSize=50 | 200 | 200 {"messages":[{"id":"p52QEHkNrYqYx2hYEbc8","type":"public","kind":"text","senderId":"Zr39gkZ4mNr8eqSHfWcT","text":"Surviving message aba6cb5a69464bc7","createdAt":1796930425452}]} | نجح |  |
| آخر رسالة بعد الحذف | GET /chats/YkJbbGS7xZuCW9N9g0ES | lastMessageText matches expected value | 200 lastMessageText="Surviving message aba6cb5a69464bc7" | نجح | قورنت قيمة الملخص بأحدث رسالة باقية في قائمة الرسائل |
| عدادات متابعة بعد الحذف | GET /me/profile | 200 | 200 {"profile":{"id":"Zr39gkZ4mNr8eqSHfWcT","username":"sm-aba6cb5a69464bc7-owner-b","aminoId":"smaba6cb5a69464_kfpdi","avatarUrl":"","bannerUrl":"","bio":"","level":1,"xp":0}} | نجح |  |
| قوائم متابعة بعد الحذف | GET /users/Zr39gkZ4mNr8eqSHfWcT/followers | 200 | 200 {"userIds":["vFruD2vDu1kGhYMNCFBD"]} | نجح |  |
| قوائم متابعة بعد الحذف | GET /users/Zr39gkZ4mNr8eqSHfWcT/following | 200 | 200 {"userIds":["vFruD2vDu1kGhYMNCFBD"]} | نجح |  |
| عدادات متابعة بعد الحذف | GET /me/profile | followersCount equals listed-row COUNT | 200 followersCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة بعد الحذف | GET /me/profile | followingCount equals listed-row COUNT | 200 followingCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/Zr39gkZ4mNr8eqSHfWcT/membership | 200 | 200 {"membership":{"communityId":"0vXq8CObg7Nh8xpB7Erk","role":"owner","joinedAt":1796930425388,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/Zr39gkZ4mNr8eqSHfWcT/followers | 200 | 200 {"userIds":["vFruD2vDu1kGhYMNCFBD"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/Zr39gkZ4mNr8eqSHfWcT/following | 200 | 200 {"userIds":["vFruD2vDu1kGhYMNCFBD"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/Zr39gkZ4mNr8eqSHfWcT/membership | followersCount equals listed-row COUNT | 200 followersCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/Zr39gkZ4mNr8eqSHfWcT/membership | followingCount equals listed-row COUNT | 200 followingCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة بعد الحذف | GET /me/profile | 200 | 200 {"profile":{"id":"vFruD2vDu1kGhYMNCFBD","username":"sm-aba6cb5a69464bc7-survivor-b","aminoId":"smaba6cb5a69464_pbhwq","avatarUrl":"","bannerUrl":"","bio":"","level":1,"xp":0}} | نجح |  |
| قوائم متابعة بعد الحذف | GET /users/vFruD2vDu1kGhYMNCFBD/followers | 200 | 200 {"userIds":["Zr39gkZ4mNr8eqSHfWcT"]} | نجح |  |
| قوائم متابعة بعد الحذف | GET /users/vFruD2vDu1kGhYMNCFBD/following | 200 | 200 {"userIds":["Zr39gkZ4mNr8eqSHfWcT"]} | نجح |  |
| عدادات متابعة بعد الحذف | GET /me/profile | followersCount equals listed-row COUNT | 200 followersCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة بعد الحذف | GET /me/profile | followingCount equals listed-row COUNT | 200 followingCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/vFruD2vDu1kGhYMNCFBD/membership | 200 | 200 {"membership":{"communityId":"0vXq8CObg7Nh8xpB7Erk","role":"member","joinedAt":1796930425402,"xp":0,"level":1,"nickname":null,"avatarUrl":null,"bannerUrl":null}} | نجح |  |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/vFruD2vDu1kGhYMNCFBD/followers | 200 | 200 {"userIds":["Zr39gkZ4mNr8eqSHfWcT"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/vFruD2vDu1kGhYMNCFBD/following | 200 | 200 {"userIds":["Zr39gkZ4mNr8eqSHfWcT"]} | نجح |  |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/vFruD2vDu1kGhYMNCFBD/membership | followersCount equals listed-row COUNT | 200 followersCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| عدادات متابعة أعضاء المنتدى بعد الحذف | GET /communities/0vXq8CObg7Nh8xpB7Erk/members/vFruD2vDu1kGhYMNCFBD/membership | followingCount equals listed-row COUNT | 200 followingCount=1; COUNT=1 | نجح | مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"rqf199mZuKfNGLDig4Ku","displayName":"sm-aba6cb5a69464bc7-owner-c","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /auth/register | 200 | 200 {"user":{"uid":"BTBGX8KGskZagoywwuPO","displayName":"sm-aba6cb5a69464bc7-host-c","photoURL":null,"authProvider":"password"}} | نجح |  |
| حذف الحساب - تجهيز | POST /communities | 201 | 201 {"community":{"id":"edopXrsp50puyP1hfNIB","name":"Smoke host-delete aba6cb5a69464bc7","nameLower":"smoke host-delete aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://e | نجح |  |
| حذف مضيف دردشة عامة - تجهيز | POST /communities/edopXrsp50puyP1hfNIB/join | 200 | 200 {"ok":true} | نجح |  |
| حذف مضيف دردشة عامة | POST /communities/edopXrsp50puyP1hfNIB/chats | 201 | 201 {"chat":{"id":"cMgvqwIIiFdN1JtHlkxG","communityId":"edopXrsp50puyP1hfNIB","type":"public","name":"Hosted chat aba6cb5a69464bc7","bio":"","coverUrl":"","iconUrl":"","createdBy":"rqf199mZuKfNGLDig4Ku"}} | نجح |  |
| حذف مضيف دردشة عامة | POST /chats/cMgvqwIIiFdN1JtHlkxG/join | 200 | 200 {"ok":true} | نجح |  |
| حذف مضيف دردشة عامة | POST /chats/cMgvqwIIiFdN1JtHlkxG/host | 200 | 200 {"ok":true} | نجح |  |
| حذف مضيف دردشة عامة | DELETE /auth/account | 200 | 200 {"ok":true} | نجح |  |
| حذف مضيف دردشة عامة | GET /chats/cMgvqwIIiFdN1JtHlkxG | 404 | 404 {"error":{"code":"chat/not-found","message":"Chat not found"}} | نجح |  |
| حذف مضيف دردشة عامة | GET /communities/edopXrsp50puyP1hfNIB | 200 | 200 {"community":{"id":"edopXrsp50puyP1hfNIB","name":"Smoke host-delete aba6cb5a69464bc7","nameLower":"smoke host-delete aba6cb5a69464bc7","typeId":"general","iconUrl":"https://example.invalid/icon.png","coverUrl":"https://e | نجح | يُحذف chat المستضاف وحده ويبقى المنتدى |

## الأعطال حسب الخطورة

لم تُسجَّل إخفاقات ضمن الحالات التي نفذها هذا السكربت.

## لم يُنفَّذ

- تأكيد إعادة تعيين كلمة المرور بنجاح: لا يوجد reset token قابل للاسترجاع عبر API، ولم يُقرأ البريد أو الإعدادات السرية.
- تدفق OAuth ناجح: يتطلب اعتماداً خارجياً من Google؛ اقتصر الاختبار على redirect المحلي وحالة callback غير الصالحة.
