# ملف عضو المنتدى وحائطه ومنشوراته

## الوظيفة وحدودها

هذه صفحة عضو **داخل منتدى محدد** وليست بديلاً عن الملف الشخصي العام. تجمع معلومات العضو وعضويته ومتابعته ومنشوراته وتعليقات الحائط التابعة لذلك المنتدى.

## الملفات

- الواجهة: `src/features/communities/components/CommunityMemberProfilePage.tsx`، `CommunityMemberEditPage.tsx`، `MemberFollowButton.tsx`، `CommunityFollowListPage.tsx`.
- الهوكس: `src/features/communities/hooks/useCommunityMember.ts`، `useCommunityMembers.ts`، `useCommunityFollowList.ts`.
- بروفايلات الأعضاء: `src/core/services/userProfileService.ts`.
- الخادم: `backend/src/modules/communities/routes.ts` ووحدات `profile.ts` و`members.ts` و`follow.ts`، و`backend/src/modules/posts/routes.ts` لقائمة منشورات العضو.

## وظائف مرتبطة

- متابعة عضو داخل المنتدى تستخدم مسارات متابعة المنتدى؛ متابعة المستخدم العامة في `src/features/profile/` منفصلة.
- منشورات العضو تُجلب عبر مسار منشورات الأعضاء في وحدة `posts`.
- تعليقات الحائط تُدار عبر مسارات الحائط في وحدة `communities`.
- حذف تعليق الحائط يجب أن يبقى خاضعاً لقواعد صاحب التعليق/صاحب الملف كما يفرضها الخادم؛ لا تعتمد على إخفاء الزر في الواجهة.

## الاختبارات

`tests/api-smoke.mjs` يحتوي تغطية إنشاء/قراءة/ترقيم/حذف تعليقات الحائط، ومنشورات عضو المنتدى، وحالات cursor غير الصالحة. لا تُعتبر حماية الواجهة بديلاً عن اختبار الصلاحيات عبر API.
