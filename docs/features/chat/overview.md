# الدردشات — نظرة عامة

## المسؤولية

قوائم الدردشات العامة و«دردشاتي»، إنشاء الدردشة العامة والخاصة، غرفة الرسائل، الرسائل النصية والوسائط والردود، طلبات الدردشة الخاصة، عضوية الدردشة، المضيف والمضيف المشارك، وإدارة أعضاء الدردشة.

## الملفات المحورية

- الشاشات: `src/features/chat/components/ChatHubPage.tsx`، `CommunityMyChatsPage.tsx`، `ChatListPage.tsx`، `ChatCreatePage.tsx`، `ChatRoomPage.tsx`، `ChatInfoPage.tsx`، `ChatEditPage.tsx`.
- الهوكس: `src/features/chat/hooks/useChatHub.ts`، `useChatList.ts`، `useCreateChat.ts`، `useChatRoom.ts`، `useStartPrivateChat.ts`، `useChatInfo.ts`، `useChatEdit.ts`.
- الخدمة: `src/features/chat/services/chatService.ts`.
- الخادم: `backend/src/modules/chat/`.

## العلاقات

- تحتاج الدردشة إلى جلسة مستخدم، وترتبط بدردشة عامة داخل منتدى محدد أو دردشة خاصة بين عضوين.
- قرار السماح بطلب الدردشة الخاصة يأتي من إعداد المستخدم في `src/features/settings/`.
- ملفات الأعضاء تأتي من `src/core/services/userProfileService.ts`، ورفع الوسائط يمر عبر `src/core/services/mediaService.ts`.
- الحضور في المنتدى مستقل عن عضوية غرفة الدردشة؛ راجع `../presence/overview.md`.

## ملفات تفصيلية

- [الرسائل والوسائط](./messaging-and-media.md)
- [الأدوار والإشراف](./roles-and-moderation.md)

## الاختبارات

- API: `tests/api-smoke.mjs` يغطي الدردشة العامة والخاصة والرسائل والردود والوسائط والعضوية والأدوار والحظر وSSE.
- UI: `tests/ui/workflows.spec.ts`، التدفقان 4 و5.
