# تحرير الملف الشخصي والمتابعة العامة

## الوظائف

- جلب ملف المستخدم الحالي أو ملف مستخدم عام.
- تحديث بيانات الملف وحقول التعريف/النبذة.
- التحقق من توفر معرّف Amino قبل حفظه، ومعالجة القيم المكررة/غير الصالحة.
- متابعة مستخدم وإلغاء متابعته والتحقق من حالة المتابعة.
- جلب قوائم المتابعين والمتابَعين وتجميع بيانات ملفات المستخدمين للعرض.
- مشاركة الملف عبر أدوات المشاركة/نسخ الرابط.

## ملفات التنفيذ

`src/features/profile/components/EditProfilePage.tsx`، `EditBioPage.tsx`، `ProfileEditRoute.tsx`، `ProfileEditBioRoute.tsx`، `FollowListPage.tsx`، `ShareProfileSheet.tsx`، `src/features/profile/hooks/`، `src/features/profile/services/profileService.ts`، `src/core/services/userProfileService.ts`.

## المسارات

المسارات الفعلية ضمن `backend/src/modules/profile/routes.ts`: ملف المستخدم الحالي، تحديثه، التحقق من توفر Amino ID، البحث عن المستخدمين، الملف العام، المتابعون، المتابَعون، المتابعة وإلغاء المتابعة. القائمة الدقيقة في `docs/features/_generated/api-routes.md`.

## الاختبارات

حالات الملف الشخصي والمتابعة والتحقق من المعرّف موجودة في `tests/api-smoke.mjs`. أضف اختباراً للحالة السلبية عند إضافة قيود جديدة على تحديث الملف أو المتابعة.
