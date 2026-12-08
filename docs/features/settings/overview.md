# الإعدادات — نظرة عامة

## المسؤولية

إعدادات الحساب والتطبيق، تفضيلات الإشعارات، سياسة من يستطيع بدء دردشة خاصة، عرض المستخدمين المحظورين/رفع الحظر، تغيير كلمة المرور، حذف الحساب، وتسجيل الخروج.

## الملفات

- الصفحات: `src/features/settings/components/AccountMenuPage.tsx`، `AccountDetailsPage.tsx`، `AppSettingsPage.tsx`، `BlockedUsersPage.tsx`، `ChangePasswordPage.tsx`، `DeleteAccountPage.tsx`، `LogoutPage.tsx`، `LanguageSelectionView.tsx`.
- الهوكس: `src/features/settings/hooks/useUserSettings.ts`، `useAuthProvider.ts`.
- الخدمة: `src/features/settings/services/settingsService.ts`.
- الخادم: `backend/src/modules/settings/`، مع ارتباط بتغيير كلمة المرور وحذف الحساب في وحدة `auth`.

## العلاقات

- إعداد سياسة طلبات الدردشة الخاصة يُستهلك في إنشاء الدردشة الخاصة بقسم `chat`.
- تغيير كلمة المرور وحذف الحساب يستخدمان خدمات المصادقة المشتركة.
- اختيار اللغة يحدّث سياق الترجمة المشترك.

## الاختبارات

API يغطي قراءة الإعدادات وتحديث الإشعارات وسياسة الدردشة ورفع الحظر. UI يختبر تعديل إعداد ظاهر ضمن التدفق 6.
