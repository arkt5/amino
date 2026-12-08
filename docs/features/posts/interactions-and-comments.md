# التفاعل والتعليقات والحفظ

## الوظائف

- الإعجاب وإلغاء الإعجاب، وقراءة قائمة المعجبين.
- حفظ المنشور وإلغاء حفظه وجلب المنشورات المحفوظة.
- التصويت في الاستطلاع والتحقق من صحة الخيار.
- إضافة تعليق وجلب التعليقات وحذف تعليق وفق الصلاحية.
- حذف المنشور وجلب حالات المستخدم الحالية للمنشورات.

## ملفات الواجهة

`src/features/posts/components/PostCardActions.tsx`، `PostActionsLayer.tsx`، `PostActionsSheet.tsx`، `PostCommentsSection.tsx`، `PollView.tsx`، `SavedPostsPage.tsx`.

## الهوكس والخدمات

`src/features/posts/hooks/usePostDetail.ts`، `usePostComments.ts`، `useSavedPosts.ts`، `usePostViews.ts`، `src/features/posts/services/postService.ts`.

## الخادم والأمان

المسارات مسجلة في `backend/src/modules/posts/routes.ts`. افحص العضوية وصاحب المورد والتحقق من المدخلات في الخادم. لا تعتبر إخفاء أزرار الإعجاب أو التعليق أو الحذف ضمان صلاحية.

## الاختبارات

`tests/api-smoke.mjs` يتضمن حالات للرفض عند عدم الصلاحية، التصويت بخيار غير صحيح، التعليقات، الحفظ، والإعجاب. أضف اختباراً لأي قاعدة صلاحيات جديدة قبل اعتبارها مكتملة.
