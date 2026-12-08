# الاستكشاف — نظرة عامة

## السلوك الموجود حالياً

صفحة الاستكشاف تعرض منتديات عامة وفق لغة/نوع المحتوى المختار، وتتيح تصفية محلية بالاسم. `discoverService` يجلب قائمة المنتديات من `globalCommunitiesService.getAllCommunities()` ثم يفلترها في الواجهة ويقسم النتائج إلى قسمين: `teams-picks` و`recommended`.

**مهم:** التقسيم الحالي ليس خوارزمية توصية شخصية ولا نتيجة ترتيب مخصص من الخادم؛ هو تقسيم لقائمة المنتديات المفلترة إلى نصفين. لا توثّقه أو تطوره على أنه نظام توصية ذكي قبل بناء ذلك فعلياً.

## الملفات

- الشاشة: `src/features/discover/components/DiscoverPage.tsx`، `DiscoverHeader.tsx`، `CommunitySection.tsx`، `CommunityCard.tsx`.
- الحالة: `src/features/discover/hooks/useDiscover.ts`.
- المنطق: `src/features/discover/services/discoverService.ts`.
- الأنواع: `src/features/discover/types/discover.types.ts`.
- مصدر بيانات المنتديات: `src/core/services/globalCommunitiesService.ts`.

## الارتباطات

- يعتمد على سياق نوع/لغة المجتمع في `src/core/context/CommunityFilterContext.tsx`.
- فتح بطاقة منتدى ينقل المستخدم إلى وظائف المنتدى في `src/features/communities/`.
- لا توجد وحدة Backend مستقلة باسم discover ولا نقطة نهاية مخصصة له في النسخة الحالية؛ مصدر القائمة هو وحدة `communities`.

## الاختبارات

لا توجد حالياً رحلة UI مستقلة للاستكشاف في `tests/ui/workflows.spec.ts`. أضف اختباراً مستقلاً عندما يتغير منطق التصفية أو الأقسام أو ترتيب النتائج.
