# المنتديات والأعضاء — نظرة عامة

## المسؤولية

إدارة قائمة المنتديات العامة، إنشاء المنتدى وصفحته، الانضمام والمغادرة، تحرير ملف المنتدى، عرض الأعضاء والقادة، متابعة أعضاء المنتدى، وقوائم منتدياتي. قسم المنتدى هو نطاق العضوية الذي تعتمد عليه الدردشات والمنشورات والحضور.

## التدفق والملفات الرئيسية

- الشاشات: `src/features/communities/components/CommunitiesPage.tsx`، `CommunityPage.tsx`، `YourCommunitiesPage.tsx`، `CommunityMembersPage.tsx`، `CommunityMemberRow.tsx`، `CommunityDrawer.tsx`، `CreateCommunityFormPage.tsx`، `CommunityTypeSelectPage.tsx`.
- الهوكس: `src/features/communities/hooks/useCommunity.ts`، `useCommunitiesHub.ts`، `useCreateCommunity.ts`، `useJoinedCommunities.ts`، `useUserCommunities.ts`، `useCommunityMembers.ts`، `useCommunityMember.ts`، `useCommunityFollowList.ts`.
- الخدمات: `src/features/communities/services/communitiesService.ts` و`communityMembersService.ts`، إضافة إلى `src/core/services/globalCommunitiesService.ts` و`communityXpService.ts` و`permissionsService.ts`.
- الخادم: `backend/src/modules/communities/`.

## العلاقات

- يحتوي المنتدى على واجهة المنشورات من `src/features/posts/` وعلى الدردشات من `src/features/chat/`.
- العضوية والصلاحيات تؤثر في النشر والتفاعل والدردشة والإدارة.
- ملف عضو المنتدى والحائط ومنشوراته مرتبطة أيضاً بمسارات داخل وحدتي `communities` و`posts` في الباكند.
- مؤشرات الأعضاء الأونلاين موثّقة مستقلاً في [الحضور](../presence/overview.md).

## الاختبارات

- API: `tests/api-smoke.mjs` يغطي إنشاء المنتديات والعضوية والأعضاء والمتابعة وقائمة منتدياتي وتدفق SSE والحائط.
- UI: `tests/ui/workflows.spec.ts`، التدفقات 2 و4 و5.
