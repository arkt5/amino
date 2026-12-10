# تقرير اختبار واجهة Amino

الإجمالي: 9 تدفقاً — نجح: 5، فشل: 1، لم يُنفَّذ: 3.

| التدفق | الخطوات | المتوقع | الفعلي | النتيجة | الدليل |
|---|---|---|---|---|---|
| 1. الحساب الأول: التسجيل والخروج والدخول | فتح التسجيل، إنشاء مستخدم فريد، تسجيل الخروج ثم الدخول بالبريد وكلمة المرور. | إنشاء الحساب ثم العودة لشاشة الدخول بعد الخروج ثم دخول ناجح. | نجح التسجيل والخروج والدخول للمستخدم uiddc343b9a. | نجح | HTTP 401: GET http://localhost:8080/auth/me; console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized); HTTP 401: GET http://localhost:8080/auth/me; console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized) |
| 2. إنشاء منتدى | الانتقال إلى «منتديات»، اختيار إنشاء منتدى مخصص، رفع أيقونة اختبار داخل المتصفح، وإرسال النموذج. | ظهور المنتدى الجديد وفتح صفحته. | تعذر إكمال الخطوات: expect(locator).toBeVisible() failed<br><br>Locator: getByText('UI Forum ddc343b9', { exact: true })<br>Expected: visible<br>Timeout: 30000ms<br>Error: element(s) not found<br><br>Call log:<br>  - Expect "toBeVisible" getByText('UI Forum ddc343b9', { exact: true }) with timeout 30000ms<br>  - waiting for getByText('UI Forum ddc343b9', { exact: true })<br> | فشل | requestfailed: GET https://example.invalid/icon.png: net::ERR_TUNNEL_CONNECTION_FAILED; console.error: Failed to load resource: net::ERR_TUNNEL_CONNECTION_FAILED; HTTP 400: POST http://localhost:8080/communities; console.error: Failed to load resource: the server responded with a status of 400 (Bad Request); console.error: Community creation failed: ApiClientError: String must contain at least 1 character(s)<br>    at apiFetch (http://localhost:3000/src/core/config/api.ts:49:11)<br>    at async Object.createCommunity (http://localhost:3000/src/features/communities/services/communitiesService.ts:36:27)<br>    at async createCommunity (http://localhost:3000/src/features/communities/hooks/useCreateCommunity.ts:41:28)<br>    at async handleSubmit (http://localhost:3000/src/features/communities/components/CreateCommunityFormPage.tsx:76:5)؛ لقطة: tests/ui/artifacts/2-1791825185890.png |
| 3. المنشورات والتفاعل | إنشاء أنواع المنشورات النشطة، الإعجاب والتعليق. | إنشاء منشورات والتفاعل معها. | لم يُنفَّذ: تعذّر إنشاء المنتدى prerequisite. | لم يُنفَّذ | لم يُنفَّذ: تعذّر إنشاء المنتدى prerequisite. |
| 4. انضمام المستخدم الثاني والدردشة العامة عبر SSE | تسجيل مستخدم ثانٍ، الانضمام للمنتدى، إنشاء دردشة عامة وإرسال رسالة ومراقبة SSE. | وصول الرسالة فوراً في السياق الثاني. | لم يُنفَّذ: سُجّل المستخدم الثاني في سياق مستقل، لكن تعذّر إنشاء المنتدى اللازم للانضمام والدردشة. | لم يُنفَّذ | لم يُنفَّذ: سُجّل المستخدم الثاني في سياق مستقل، لكن تعذّر إنشاء المنتدى اللازم للانضمام والدردشة. |
| 5. دردشة خاصة | بدء دردشة خاصة بين المستخدمين وتبادل رسالة. | تظهر الرسالة لدى الطرفين. | لم يُنفَّذ: تعذّر إنشاء المنتدى prerequisite. | لم يُنفَّذ | لم يُنفَّذ: تعذّر إنشاء المنتدى prerequisite. |
| 6. الملف الشخصي والإعدادات | فتح الملف الشخصي، تعديل حقل ظاهر، ثم تعديل إعداد تطبيق ظاهر. | حفظ التغييرات وإظهار القيمة الجديدة دون أخطاء. | حُفظت السيرة الذاتية وتغيّر إعداد طلبات الدردشة إلى «أعضاء أتابعهم». | نجح | لا توجد أخطاء مسجلة |
| 7. البحث عن المنتديات والمستخدمين | فتح البحث والبحث عن اسم المنتدى ثم اسم المستخدم الثاني. | ظهور المنتدى والمستخدم ضمن نتائج البحث. | ظهرت نتائج البحث للمنتديات باستعلام Smoke وللمستخدم uiddc343b9b. | نجح | requestfailed: GET https://example.invalid/icon.png: net::ERR_TUNNEL_CONNECTION_FAILED; console.error: Failed to load resource: net::ERR_TUNNEL_CONNECTION_FAILED |
| 8. إعادة تعيين كلمة المرور | زيارة /reset-password دون token ثم مع token مزيّف، إرسال كلمة مرور جديدة. | النموذج المناسب لكل حالة، إزالة token من الرابط، ورسالة رمز غير صالح. | ظهر نموذج طلب البريد بلا token، ونموذج كلمة المرور مع token؛ أزيل token وأظهرت الصفحة رفض الرمز المزيّف. | نجح | HTTP 401: POST http://localhost:8080/auth/password-reset/confirm; console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized); console.error: Confirm password reset error: Error: This reset link is invalid or has expired<br>    at mapError (http://localhost:3000/src/core/services/authService.ts:10:25)<br>    at Object.confirmPasswordReset (http://localhost:3000/src/core/services/authService.ts:112:7)<br>    at async handleConfirm (http://localhost:3000/src/core/components/ResetPasswordPage.tsx:73:7) |
| 9. حذف الحساب ومحاولة الدخول | من شاشة الحساب اختيار حذف الحساب، تأكيد كلمة المرور والحذف، ثم محاولة الدخول بالحساب المحذوف. | العودة لتسجيل الدخول وفشل الدخول للحساب المحذوف. | حُذف حساب المستخدم، ثم رُفض الدخول بالبريد وكلمة المرور نفسيهما. | نجح | HTTP 401: POST http://localhost:8080/auth/login; console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized) |

## الأعطال مرتبة بالخطورة

1. **2. إنشاء منتدى** — الخطورة: متوسطة؛ الشاشة/الخطوة: الانتقال إلى «منتديات»، اختيار إنشاء منتدى مخصص، رفع أيقونة اختبار داخل المتصفح، وإرسال النموذج.. الفعلي: تعذر إكمال الخطوات: expect(locator).toBeVisible() failed

Locator: getByText('UI Forum ddc343b9', { exact: true })
Expected: visible
Timeout: 30000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('UI Forum ddc343b9', { exact: true }) with timeout 30000ms
  - waiting for getByText('UI Forum ddc343b9', { exact: true })
. الدليل: requestfailed: GET https://example.invalid/icon.png: net::ERR_TUNNEL_CONNECTION_FAILED; console.error: Failed to load resource: net::ERR_TUNNEL_CONNECTION_FAILED; HTTP 400: POST http://localhost:8080/communities; console.error: Failed to load resource: the server responded with a status of 400 (Bad Request); console.error: Community creation failed: ApiClientError: String must contain at least 1 character(s)
    at apiFetch (http://localhost:3000/src/core/config/api.ts:49:11)
    at async Object.createCommunity (http://localhost:3000/src/features/communities/services/communitiesService.ts:36:27)
    at async createCommunity (http://localhost:3000/src/features/communities/hooks/useCreateCommunity.ts:41:28)
    at async handleSubmit (http://localhost:3000/src/features/communities/components/CreateCommunityFormPage.tsx:76:5)؛ لقطة: tests/ui/artifacts/2-1791825185890.png. الملف المشتبه به: src/features/communities/hooks/useCreateCommunity.ts (يرسل description فارغاً ويعود API بخطأ 400).

Mailpit: لم يُنفَّذ استكمال إعادة تعيين كلمة المرور عبر البريد؛ الخدمة غير متاحة على `http://localhost:8025` وقت الاختبار.
