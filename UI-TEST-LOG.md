# تقرير اختبار واجهة Amino

الإجمالي: 3 تدفقاً — نجح: 0، فشل: 2، لم يُنفَّذ: 1.
ضجيج معروف مستبعد من الإخفاقات: GET /auth/me returned 401 before authentication.

| التدفق | الخطوات | المتوقع | الفعلي | النتيجة | الدليل |
|---|---|---|---|---|---|
| 1. الحساب الأول: التسجيل والخروج والدخول | فتح التسجيل، إنشاء مستخدم فريد، تسجيل الخروج ثم الدخول بالبريد وكلمة المرور. | إنشاء الحساب ثم العودة لشاشة الدخول بعد الخروج ثم دخول ناجح. | تعذر إكمال الخطوات: expect(locator).toBeVisible() failed<br><br>Locator: getByRole('button', { name: 'User Profile' })<br>Expected: visible<br>Timeout: 12000ms<br>Error: element(s) not found<br><br>Call log:<br>  - Expect "toBeVisible" getByRole('button', { name: 'User Profile' }) with timeout 12000ms<br>  - waiting for getByRole('button', { name: 'User Profile' })<br> | فشل | HTTP 400: POST http://localhost:8080/auth/refresh; console.error: Failed to load resource: the server responded with a status of 400 (Bad Request); HTTP 429: POST http://localhost:8080/auth/register; console.error: Failed to load resource: the server responded with a status of 429 (Too Many Requests)؛ لقطة: tests/ui/artifacts/1-1795719989751.png |
| 2. إنشاء منتدى | الانتقال إلى «منتديات»، اختيار إنشاء منتدى مخصص، رفع أيقونة اختبار داخل المتصفح، وإرسال النموذج. | ظهور المنتدى الجديد وفتح صفحته. | تعذر إكمال الخطوات: locator.click: Timeout 10000ms exceeded.<br>Call log:<br>  - waiting for getByRole('button', { name: 'منتديات', exact: true })<br> | فشل | HTTP 400: POST http://localhost:8080/auth/refresh; console.error: Failed to load resource: the server responded with a status of 400 (Bad Request)؛ لقطة: tests/ui/artifacts/2-1795720000161.png |
| 3. المنشورات والتفاعل | إنشاء أنواع المنشورات النشطة، الإعجاب والتعليق. | إنشاء منشورات والتفاعل معها. | لم يُنفَّذ: تعذّر إنشاء المنتدى prerequisite. | لم يُنفَّذ | لم يُنفَّذ: تعذّر إنشاء المنتدى prerequisite. |

## الأعطال مرتبة بالخطورة

1. **1. الحساب الأول: التسجيل والخروج والدخول** — الخطورة: مرتفعة؛ الشاشة/الخطوة: فتح التسجيل، إنشاء مستخدم فريد، تسجيل الخروج ثم الدخول بالبريد وكلمة المرور.. الفعلي: تعذر إكمال الخطوات: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: 'User Profile' })
Expected: visible
Timeout: 12000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('button', { name: 'User Profile' }) with timeout 12000ms
  - waiting for getByRole('button', { name: 'User Profile' })
. الدليل: HTTP 400: POST http://localhost:8080/auth/refresh; console.error: Failed to load resource: the server responded with a status of 400 (Bad Request); HTTP 429: POST http://localhost:8080/auth/register; console.error: Failed to load resource: the server responded with a status of 429 (Too Many Requests)؛ لقطة: tests/ui/artifacts/1-1795719989751.png. الملف المشتبه به: غير محدد من اختبار المتصفح.
2. **2. إنشاء منتدى** — الخطورة: متوسطة؛ الشاشة/الخطوة: الانتقال إلى «منتديات»، اختيار إنشاء منتدى مخصص، رفع أيقونة اختبار داخل المتصفح، وإرسال النموذج.. الفعلي: تعذر إكمال الخطوات: locator.click: Timeout 10000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'منتديات', exact: true })
. الدليل: HTTP 400: POST http://localhost:8080/auth/refresh; console.error: Failed to load resource: the server responded with a status of 400 (Bad Request)؛ لقطة: tests/ui/artifacts/2-1795720000161.png. الملف المشتبه به: غير محدد من اختبار المتصفح.

## ضجيج معروف

- GET /auth/me returned 401 before authentication.
