# البحث — نظرة عامة

## المسؤولية

البحث داخل أنواع النتائج التي يدعمها التبويب، عرض النتائج والتنقل منها، وتخزين سجل حديث محلي منفصل لكل تبويب.

## الملفات

- الواجهة: `src/features/search/components/SearchPage.tsx`، `SearchPageRoute.tsx`، `SearchResultCard.tsx`.
- الحالة: `src/features/search/hooks/useSearch.ts`.
- تنفيذ البحث: `src/features/search/services/searchService.ts`.
- السجل المحلي: `src/features/search/services/searchHistoryService.ts`.
- الأنواع: `src/features/search/types/search.types.ts`.
- الخادم: `backend/src/modules/search/routes.ts` و`service.ts` و`schema.ts`.

## العلاقات

- البحث عن المنتديات والمستخدمين يمر عبر `GET /search` في الخلفية.
- سجل البحث محفوظ في `localStorage` عبر مفتاح مستقل لكل تبويب، وليس في قاعدة بيانات المستخدم.
- الاستكشاف له تصفية محلية مستقلة؛ لا تخلط بين البحث العام وصفحة Discover.

## الاختبارات

- API: `tests/api-smoke.mjs` يختبر بحث المنتديات وصحة قيمة التبويب.
- UI: `tests/ui/workflows.spec.ts`، التدفق 7.
