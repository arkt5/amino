# إنشاء المنشورات وموجز المنتدى

## الوظائف

- إنشاء منشور صورة.
- إنشاء سؤال مع وصف/وسائط بحسب عقد النموذج.
- إنشاء استطلاع بخيارات ومدة.
- إنشاء مدونة عبر محرر بنيوي، ثم عرض محتواها.
- جلب موجز المنشورات داخل المنتدى وفتح التفاصيل.

## ملفات التنفيذ

- الصفحات: `src/features/posts/components/CreateImagePostPage.tsx`، `CreateQuestionPostPage.tsx`، `CreatePollPostPage.tsx`، `CreateBlogPostPage.tsx`.
- المحرر والعرض: `BlogEditor.tsx`، `BlogRenderer.tsx`، `BlogDetailBody.tsx`، `src/features/posts/utils/parseBlogEditor.ts`، `blogSnippet.ts`.
- الموجز والعرض: `PostFeed.tsx`، `PostListView.tsx`، `PostCard.tsx`، `PostDetailPage.tsx`، `PostImageCarousel.tsx`، `PostImagePicker.tsx`.
- الحالة والخدمة: `src/features/posts/hooks/useCommunityFeed.ts`، `useCreateImagePost.ts`، `useCreateQuestionPost.ts`، `useCreatePollPost.ts`، `useCreateBlogPost.ts`، `src/features/posts/services/postService.ts`.

## الخادم والعلاقات

الإنشاء والقراءة في `backend/src/modules/posts/routes.ts` و`service.ts` و`schema.ts`. الإنشاء مرتبط بمعرّف المنتدى وعضوية المستخدم؛ لا تنشئ أنواع منشورات جديدة في الواجهة دون تحديث schema والخادم والاختبارات.

## الاختبارات

`tests/api-smoke.mjs` يختبر إنشاء وقراءة أنواع المنشورات بما فيها شروط الاستطلاع. اختبار UI ينشئ الأنواع النشطة التي يجدها في قائمة الإنشاء، ثم يتفاعل مع منشور.
