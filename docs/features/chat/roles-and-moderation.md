# إنشاء الدردشة والأدوار والإشراف

## الوظائف

- إنشاء وتعديل وحذف دردشة عامة.
- بدء دردشة خاصة وطلب الانضمام إليها وقبول الطلب أو مغادرتها برسالة نظام.
- تثبيت الدردشة وإدارة إعدادات العضوية الشخصية.
- تعيين المضيف أو المطالبة بالملكية، ودعوة مضيف مشارك وقبول/رفض الدعوة وإزالته.
- طرد عضو أو حظره بمدة، وقراءة حالة الحظر.
- عرض معلومات الدردشة والأعضاء ومعاينة الأعضاء.

## ملفات الواجهة

`src/features/chat/components/ChatCreatePage.tsx`، `ChatEditPage.tsx`، `ChatInfoPage.tsx`، `ChatTransferOwnershipPage.tsx`، `ChatCoHostsPage.tsx`، `ChatCoHostInviteBanner.tsx`، `ChatModerationSheet.tsx`، `ChatPrivateSettingsSheet.tsx`، `ChatRequestSheet.tsx`، `BanDurationModal.tsx`، `PrivateChatInviteModal.tsx`.

## ملفات الحالة والخادم

- الهوكس: `src/features/chat/hooks/useCreateChat.ts`، `useChatEdit.ts`، `useChatHost.ts`، `useChatCoHosts.ts`، `useChatTransferOwnership.ts`، `useChatMembersList.ts`، `useStartPrivateChat.ts`.
- الخدمة: `src/features/chat/services/chatService.ts`.
- الخادم: `backend/src/modules/chat/routes.ts` مع وحدات `membership.ts` و`privateChat.ts` و`ownership.ts` و`chatMembers.ts` و`readAccess.ts`.

## علاقة الإعدادات

سياسة استقبال طلبات الدردشة الخاصة (`all` / `following` / `off`) محفوظة في إعداد المستخدم، ويجب اختبارها مع إنشاء طلب دردشة خاصة؛ تغيير الواجهة وحدها لا يثبت تطبيق السياسة.

## نقاط مؤجلة يجب عدم عرضها كمكتملة

في `ChatPrivateSettingsSheet.tsx` توجد خيارات واجهة «عدم الإزعاج» و«شكل فقاعة الدردشة» دون سلوك حفظ/تنفيذ مكتمل بحسب التعليق الموجود في المصدر. علّمها **مؤجل** إلى أن تكتمل الخدمة والاختبارات.

## الاختبارات

`tests/api-smoke.mjs` يغطي طلبات الملكية والمضيف المشارك والطرد والحظر والدردشة الخاصة. رحلة UI تغطي إنشاء غرفة عامة وخاصة وقبول الطلب وتبادل الرسائل، ولا تغطي كل أفعال الإشراف بصرياً حتى الآن.
