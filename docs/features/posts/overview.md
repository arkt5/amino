# المنشورات — نظرة عامة

## المسؤولية

عرض موجز منشورات المنتدى، فتح تفاصيل المنشور، إنشاء الأنواع المدعومة، التفاعل معها، التعليقات، التصويت، الحفظ، وقائمة المنشورات المحفوظة.

## الملفات المحورية

- الواجهات: `src/features/posts/components/PostFeed.tsx`، `PostListView.tsx`، `PostCard.tsx`، `PostDetailPage.tsx`، `SavedPostsPage.tsx`.
- الإنشاء: `CreateImagePostPage.tsx`، `CreateQuestionPostPage.tsx`، `CreatePollPostPage.tsx`، `CreateBlogPostPage.tsx`.
- الهوكس: `src/features/posts/hooks/`.
- الخدمة: `src/features/posts/services/postService.ts`.
- الخادم: `backend/src/modules/posts/`.

## الأنواع والعلاقات

الأنواع الموجودة في الواجهة: صورة، سؤال، استطلاع، ومدونة. المنشورات جزء من مجتمع/منتدى، لذلك تحقق العضوية وصلاحية التفاعل يجب أن يبقيا في الخادم. ملف المؤلف يُعرض عبر خدمات الملف الشخصي، ورفع الصور عبر `src/core/services/mediaService.ts`.

## ملفات تفصيلية

- [إنشاء المنشورات والموجز](./creation-and-feed.md)
- [التفاعل والتعليقات](./interactions-and-comments.md)

## الاختبارات

- API: `tests/api-smoke.mjs` يغطي الإنشاء والقراءة والإعجاب والحفظ والتصويت والتعليقات والصلاحيات والترقيم.
- UI: `tests/ui/workflows.spec.ts`، التدفق 3.
