# التفضيلات والمستخدمون المحظورون

## الوظائف المنفذة

- قراءة إعدادات المستخدم.
- تشغيل/إيقاف الإشعارات.
- تعديل سياسة طلبات الدردشة الخاصة إلى `all` أو `following` أو `off`.
- قراءة قائمة الحظر ضمن بيانات الإعدادات، وإزالة مستخدم منها (رفع الحظر).

## الملفات

`src/features/settings/components/AppSettingsPage.tsx`، `BlockedUsersPage.tsx`، `SettingsBlockedRoute.tsx`، `src/features/settings/hooks/useUserSettings.ts`، `src/features/settings/services/settingsService.ts`، `backend/src/modules/settings/routes.ts`، `backend/src/modules/settings/service.ts`، `backend/src/modules/settings/schema.ts`.

## فجوة تنفيذية يجب إبقاؤها ظاهرة

في نسخة الباكند الحالية توجد نقطة نهاية `DELETE /me/settings/blocked-users/:userId` لرفع الحظر، لكن لا يوجد مسار `POST` لإضافة مستخدم إلى قائمة الحظر ضمن `backend/src/modules/settings/routes.ts`. لذلك لا تصف «حظر مستخدم جديد» على أنه وظيفة مكتملة استناداً إلى صفحة قائمة المحظورين فقط. يلزم تنفيذ العقد الخلفي واختباره قبل إغلاق هذه الفجوة.

## العلاقات والاختبارات

تفضيل `chatRequestPolicy` يؤثر في إنشاء الدردشات الخاصة داخل `backend/src/modules/chat/`. حالات API الخاصة بالإعدادات موجودة في `tests/api-smoke.mjs`. أضف اختبارات لصلاحية إضافة الحظر وإزالته وعدم السماح بتعديل قائمة مستخدم آخر عند استكمال الميزة.
