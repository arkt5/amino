# تقرير اختبار واجهة Amino

الإجمالي: 10 تدفقاً — نجح: 10، فشل: 0، لم يُنفَّذ: 0.
ضجيج معروف مستبعد من الإخفاقات: GET /auth/me returned 401 before authentication.؛ POST /auth/refresh returned 400 before authentication (no refresh cookie yet — expected).؛ Known API-test placeholder icon failed to load.؛ Generic resource-load console errors occurred alongside the known placeholder-icon failures.؛ Membership SSE requests were aborted while navigating away from their subscribed pages.؛ GET /chats/<uid>__<uid> returned 404: the private-chat existence probe correctly found no conversation yet.؛ POST /auth/password-reset/confirm returned 401 for the deliberately fake token.؛ POST /auth/login returned 401 in a flow that expects the rejected login.

| التدفق | الخطوات | المتوقع | الفعلي | النتيجة | الدليل |
|---|---|---|---|---|---|
| 1. الحساب الأول: التسجيل والخروج والدخول | فتح التسجيل، إنشاء مستخدم فريد، تسجيل الخروج ثم الدخول بالبريد وكلمة المرور. | إنشاء الحساب ثم العودة لشاشة الدخول بعد الخروج ثم دخول ناجح. | نجح التسجيل والخروج والدخول للمستخدم ui8acda4cea. | نجح | HTTP 400: POST http://localhost:8080/auth/refresh |
| 2. إنشاء منتدى | الانتقال إلى «منتديات»، اختيار إنشاء منتدى مخصص، رفع أيقونة اختبار داخل المتصفح، وإرسال النموذج. | ظهور المنتدى الجديد وفتح صفحته. | أعاد POST /communities HTTP 201؛ فُتحت صفحة المنتدى «UI Forum 8acda4ce» في http://localhost:3000/community/rnm0E4bG39ElgFYrZGV7. | نجح | لا توجد أخطاء مسجلة |
| 3. المنشورات والتفاعل | فتح قائمة «+»، إنشاء الأنواع النشطة (صورة، سؤال، استطلاع، مدونة)، ثم الإعجاب والتعليق. | إنشاء كل نوع فعلي متاح، وتسجيل إعجاب وتعليق ظاهرين. | أُنشئت الأنواع: UI صورة 8acda4ce 0، UI سؤال 8acda4ce 1، UI استطلاع 8acda4ce 2، UI مدونة 8acda4ce 3 مع إعجاب وتعليق. | نجح | لا توجد أخطاء مسجلة |
| 4. انضمام المستخدم الثاني والدردشة العامة عبر SSE | تسجيل المستخدم الثاني في سياق مستقل، فتح المنتدى، الانضمام، إنشاء دردشة عامة وإرسال رسالة، ومراقبتها من سياق المستخدم الثاني المفتوح دون إعادة تحميل. | ظهور الرسالة الجديدة فوراً لدى المستخدم الثاني عبر اتصال المتصفح اللحظي. | اتصال SSE أعاد HTTP 200، وظهرت «SSE UI 8acda4ce» في المسار نفسه دون إعادة تحميل. | نجح | HTTP 400: POST http://localhost:8080/auth/refresh |
| 5. دردشة خاصة وتبادل وردّ | فتح ملف المستخدم الآخر من قائمة أعضاء المنتدى، بدء دردشة خاصة، قبول الطلب من المستخدم الثاني، تبادل رسالة ثم الرد عليها. | تظهر رسائل الطرفين والرد المقتبس لدى الطرفين. | ظهرت رسالة المستخدم الثاني «Private reply 8acda4ce» ورد المستخدم الأول «Reply UI 8acda4ce» في الدردشة الخاصة. | نجح | لا توجد أخطاء مسجلة |
| 6. الملف الشخصي والإعدادات | فتح الملف الشخصي، تعديل حقل ظاهر، ثم تعديل إعداد تطبيق ظاهر. | حفظ التغييرات وإظهار القيمة الجديدة دون أخطاء. | حُفظت السيرة الذاتية وتغيّر إعداد طلبات الدردشة إلى «أعضاء أتابعهم». | نجح | لا توجد أخطاء مسجلة |
| 7. البحث عن المنتديات والمستخدمين | فتح البحث والبحث عن اسم المنتدى ثم اسم المستخدم الثاني. | ظهور المنتدى والمستخدم ضمن نتائج البحث. | ظهر المنتدى «UI Forum 8acda4ce» وظهر المستخدم ui8acda4ceb في نتائج البحث. | نجح | لا توجد أخطاء مسجلة |
| 8. إعادة تعيين كلمة المرور | زيارة /reset-password دون token ثم مع token مزيّف، إرسال كلمة مرور جديدة. | النموذج المناسب لكل حالة، إزالة token من الرابط، ورسالة رمز غير صالح. | ظهر نموذج طلب البريد بلا token، ونموذج كلمة المرور مع token؛ أزيل token وأظهرت الصفحة رفض الرمز المزيّف. | نجح | HTTP 401: POST http://localhost:8080/auth/password-reset/confirm |
| 8ب. إعادة تعيين حقيقية عبر Mailpit | تسجيل الخروج، طلب إعادة التعيين للعنوان التجريبي، قراءة رسالة Mailpit وفتح رابطها، تغيير كلمة المرور ثم تسجيل الدخول بها. | وصول الرسالة إلى Mailpit، قبول الرابط الحقيقي، ثم نجاح تسجيل الدخول بكلمة المرور الجديدة. | وصلت رسالة Mailpit، فُتح رابط الإعادة الحقيقي، ثم نجح الدخول بكلمة المرور الجديدة للمستخدم ui8acda4cea. | نجح | HTTP 400: POST http://localhost:8080/auth/refresh; HTTP 400: POST http://localhost:8080/auth/refresh; HTTP 400: POST http://localhost:8080/auth/refresh |
| 9. حذف الحساب ومحاولة الدخول | حذف الحساب الأول، ثم تسجيل خروج المستخدم الثاني ومحاولة دخول الحساب المحذوف في سياق مستقل. | العودة لتسجيل الدخول وفشل الدخول للحساب المحذوف مع HTTP 401. | حُذف الحساب، وأعاد تسجيل الدخول بالبريد وكلمة المرور الحالية HTTP 401. | نجح | HTTP 401: POST http://localhost:8080/auth/login |

## الأعطال مرتبة بالخطورة

لم تُسجّل أعطال تدفقات.

## ضجيج معروف

- GET /auth/me returned 401 before authentication.
- POST /auth/refresh returned 400 before authentication (no refresh cookie yet — expected).
- Known API-test placeholder icon failed to load.
- Generic resource-load console errors occurred alongside the known placeholder-icon failures.
- Membership SSE requests were aborted while navigating away from their subscribed pages.
- GET /chats/<uid>__<uid> returned 404: the private-chat existence probe correctly found no conversation yet.
- POST /auth/password-reset/confirm returned 401 for the deliberately fake token.
- POST /auth/login returned 401 in a flow that expects the rejected login.
