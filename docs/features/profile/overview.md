# الملف الشخصي العام — نظرة عامة

## المسؤولية

عرض ملف المستخدم العام، تحرير بيانات الملف الشخصي والنبذة، مشاركة رابط الملف، عرض قوائم المتابعين والمتابَعين، ومتابعة المستخدمين/إلغاء متابعتهم.

## الملفات

- الواجهات: `src/features/profile/components/ProfilePage.tsx`، `ProfileHeader.tsx`، `ProfileBio.tsx`، `ProfileTopBar.tsx`، `EditProfilePage.tsx`، `EditBioPage.tsx`، `FollowListPage.tsx`، `ShareProfileSheet.tsx`.
- الهوكس: `src/features/profile/hooks/useProfile.ts`، `useEditProfile.ts`، `useFollowStatus.ts`، `useFollowActions.ts`، `useFollowList.ts`.
- خدمات القسم: `src/features/profile/services/profileService.ts`.
- الخدمات المشتركة: `src/core/services/userProfileService.ts` و`xpService.ts`.
- الخادم: `backend/src/modules/profile/`.

## العلاقات

- يعتمد على جلسة المستخدم للملف الخاص وتعديل بياناته.
- ملف عضو المنتدى داخل منتدى معين موثّق في `../communities/member-profiles-and-wall.md`، وليس نفس نطاق هذه الصفحة.
- خدمات بروفايل المستخدم تُستخدم أيضاً لعرض مرسلي الرسائل وأعضاء المنتدى.

## الاختبارات

API يغطي الملف الشخصي والمتابعة والتحقق من المعرّف؛ UI التدفق 6 يغير حقلاً ظاهراً من الملف الشخصي والإعدادات.
