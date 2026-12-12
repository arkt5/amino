# البنية المشتركة — نظرة عامة

## دور الطبقة

توفّر `src/core/` خدمات مشتركة لا ينبغي تكرارها داخل أقسام الميزات: عميل API، SSE، جلسة المستخدم، سياق اللغة والترجمات، التوجيه، الوسائط، ملفات المستخدمين، الصلاحيات، والحضور.

## نقاط الدخول المهمة

- عميل REST والجلسات: `src/core/config/api.ts`.
- اشتراكات Server-Sent Events: `src/core/config/sse.ts`.
- التوجيه وحماية الصفحات: `src/core/routes/AppRoutes.tsx`، `routes.ts`، `ProtectedRoute.tsx`.
- سياقات المستخدم واللغة والإشعارات: `src/core/context/AuthContext.tsx`، `LocaleContext.tsx`، `ToastContext.tsx`، `CommunityFilterContext.tsx`.
- خدمات مشتركة: `src/core/services/authService.ts`، `globalCommunitiesService.ts`، `userProfileService.ts`، `permissionsService.ts`، `communityXpService.ts`، `mediaService.ts`، `presenceService.ts`، `xpService.ts`.
- الترجمات: `src/core/i18n/translations/` (العربية والإنجليزية والروسية).

## قواعد الربط

- المكونات والهوكس لا تتصل بالخادم مباشرة؛ استخدم الخدمات و`apiFetch`/`subscribeSSE` وفق نمط المشروع.
- ارفع الصور والصوت عبر `mediaService`، لا عبر تنفيذ رفع مكرر في الميزة.
- عند تغيير مفاتيح الترجمة، حافظ على توازن `ar` و`en` و`ru` وشغّل `npm run check:translations`.
- عند تغيير مسارات الخادم، راجع `docs/features/_generated/api-routes.md` بعد تحديثه.

## ملاحظة على الوثائق القديمة

`docs/architecture.md` يصف المعمارية الحالية، بينما `docs/archive/architecture-firebase-era.md` و`docs/backend-migration.md` يحتويان أجزاء تاريخية تصف مرحلة Firebase/Firestore السابقة. لا تعتبر تلك الأوصاف المؤرشفة دليلاً على أن Firebase ما زال مصدر البيانات الحالي؛ راجع `CLAUDE.md` والكود الحي ووثائق الأقسام في هذا السجل قبل اتخاذ قرار تنفيذي.
