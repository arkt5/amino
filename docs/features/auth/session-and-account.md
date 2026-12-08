# الجلسة ودورة حياة الحساب

## ما تنفذه الوظيفة

1. التسجيل عبر البريد/اسم المستخدم وكلمة المرور، وتسجيل الدخول.
2. استعادة المستخدم الحالي وتجديد الجلسة عبر كوكيز HTTP-only.
3. تسجيل الخروج وإبطال الجلسة.
4. تدفق Google OAuth عند إعداد بيانات الاعتماد.
5. طلب رابط إعادة تعيين كلمة المرور وتأكيده، والتحقق من كلمة المرور الحالية، وتغييرها.
6. حذف الحساب مع فحوص كلمة المرور/المزوّد وإزالة علاقاته وفق منطق الباكند.

## ملفات التنفيذ

- الواجهة: `src/features/auth/components/LoginForm.tsx`، `src/features/auth/components/RegisterForm.tsx`، `src/features/auth/components/AuthModal.tsx`.
- حالة المستخدم: `src/features/auth/hooks/useAuth.ts`، `src/core/context/AuthContext.tsx`.
- الخدمات: `src/core/services/authService.ts` و`src/core/config/api.ts`.
- الخادم: `backend/src/modules/auth/routes.ts`، `backend/src/modules/auth/schema.ts`، `backend/src/modules/auth/service.ts`، `backend/src/modules/auth/middleware.ts`، `backend/src/modules/auth/passwordReset.ts`، `backend/src/modules/auth/google.ts`.

## عقد API

المسارات الفعلية المعرّفة في `backend/src/modules/auth/routes.ts` تشمل التسجيل والدخول والتجديد والخروج وقراءة المستخدم وGoogle OAuth وطلب/تأكيد إعادة التعيين وتغيير كلمة المرور والتحقق منها وحذف الحساب. القائمة الحرفية المولّدة موجودة في `docs/features/_generated/api-routes.md`.

## علاقات واختبارات

- كل خدمة محمية تستخدم جلسة `apiFetch`؛ لا تنشئ جلسة موازية داخل أي Feature.
- اختبار API يغطي الحالات الصحيحة والخاطئة والجلسات والحدود، لكنه لا يستطيع حالياً إنشاء reset token صالحاً بنفسه.
- اختبار UI يتحقق من التسجيل والخروج والدخول، وحالات رمز إعادة تعيين غير صالح، وحذف الحساب. التحقق عبر البريد الحقيقي مشروط بتوفر Mailpit.

## قيود تشغيلية

تأكد من إعداد `DATABASE_URL` و`CORS_ORIGIN` وملفات SMTP. إعداد OAuth اختياري للتطوير، لكنه يعني أن مسار Google لا يُعدّ مختبراً لمجرد وجوده في الواجهة.
