# العضوية والأعضاء والمتابعة داخل المنتدى

## الوظائف

- إنشاء منتدى وإظهار بياناته العامة.
- الانضمام والمغادرة، وقوائم منتدياتي وأدوار العضوية.
- عرض الأعضاء والقادة والأعضاء الجدد، وفتح صفحة العضو.
- متابعة عضو داخل المنتدى وإلغاء متابعته، وقراءة قوائم المتابعين/المتابَعين.
- تعديل معلومات المنتدى، وإدارة أعضاء المنتدى وفق صلاحيات الخادم.

## ملفات الواجهة والخدمات

- الشاشات: `src/features/communities/components/CreateCommunityFormPage.tsx`، `CommunityPage.tsx`، `YourCommunitiesPage.tsx`، `CommunityMembersPage.tsx`، `CommunityFollowListPage.tsx`، `OnlineMembersPage.tsx`.
- الهوكس: `src/features/communities/hooks/useCreateCommunity.ts`، `useCommunity.ts`، `useUserCommunities.ts`، `useJoinedCommunities.ts`، `useCommunityMembers.ts`، `useCommunityFollowList.ts`، `useEditCommunityMember.ts`.
- الخدمات: `src/features/communities/services/communitiesService.ts`، `communityMembersService.ts`، `src/core/services/communityXpService.ts`، `permissionsService.ts`، `globalCommunitiesService.ts`.

## الارتباطات الخلفية

تُسجّل نقاط النهاية ضمن `backend/src/modules/communities/routes.ts`؛ وتشمل إنشاء/قراءة المنتدى والبحث عنه، العضوية، إدارة الأعضاء، المتابعة، قوائم المتابعة، و`/me/communities` مع قناة SSE لتغيّر العضويات. راجع الجدول المولّد في `docs/features/_generated/api-routes.md` للمسارات الدقيقة.

## نقاط اختبار مهمة

اختبر صلاحية العضو والمالك/المشرف، والرفض عند محاولة عضو عادي تنفيذ إجراء إداري، وعدم تكرار الانضمام، وتحديث القوائم بعد حدث SSE. حالات API ذات الصلة موجودة في `tests/api-smoke.mjs` تحت تسميات المنتدى/المتابعة/حائط البروفايل.
