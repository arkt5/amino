# نتائج البحث وسجل البحث

## الوظائف

- تنفيذ البحث بعد تنظيف النص وإرساله إلى الخادم.
- عرض النتائج وفق التبويب الحالي، ومعالجة حالات عدم وجود نتائج.
- إضافة مصطلح البحث إلى أعلى السجل، وإزالة التكرار غير الحساس لحالة الأحرف.
- الاحتفاظ بحد أقصى 15 مصطلحاً لكل تبويب، وإزالة عنصر أو مسح السجل.
- التعامل مع بيانات `localStorage` التالفة دون كسر الشاشة.

## ملفات التنفيذ

`src/features/search/hooks/useSearch.ts`، `src/features/search/services/searchService.ts`، `src/features/search/services/searchHistoryService.ts`، `src/features/search/components/SearchPage.tsx`، `SearchResultCard.tsx`، `src/features/search/types/search.types.ts`.

## عقد الخادم

`GET /search?tab=...&q=...`، ومخطط التبويب في `backend/src/modules/search/schema.ts`. راجع `docs/features/_generated/api-routes.md` للمسار المسجل.

## ملاحظات

- البحث الفارغ يعيد قائمة فارغة دون طلب API.
- أخطاء البحث تُلتقط داخل الخدمة وتُرجع نتائج فارغة؛ لذلك يجب أن يراقب اختبار الواجهة أخطاء Console أيضاً، لا أن يكتفي بظهور حالة فارغة.
- سجل البحث محلي على الجهاز/المتصفح؛ لا تفترض مزامنته بين الأجهزة.
