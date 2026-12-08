# الرسائل والردود والوسائط

## الوظائف الموجودة

- إرسال رسالة نصية مع دعم الرد على رسالة سابقة.
- إرسال صورة وملف صوتي/رسالة صوتية.
- استقبال تحديثات رسائل الغرفة عبر SSE للغرفة النشطة، وجلب الرسائل الأقدم بترقيم تاريخي منفصل.
- حذف رسالة وفق صلاحية الخادم.
- تشغيل الرسائل الصوتية مع إبقاء مشغل واحد نشطاً من خلال حالة الأب.
- إظهار حالات رفع محلية مؤقتة قبل اكتمال الإرسال.

## ملفات التنفيذ

- الشاشة والمنطق: `src/features/chat/components/ChatRoomPage.tsx`، `VoiceMessageBubble.tsx`، `AttachMenuSheet.tsx`، `MessageActionsSheet.tsx`.
- الهوكس: `src/features/chat/hooks/useChatRoom.ts`، `useMessageGestures.ts`، `useVoiceRecorder.ts`.
- الخدمة: `src/features/chat/services/chatService.ts`.
- طبقة SSE: `src/core/config/sse.ts`.
- رفع الوسائط: `src/core/services/mediaService.ts`.
- الخادم: `backend/src/modules/chat/routes.ts`، `messages.ts`، `service.ts`، `readAccess.ts`.

## الاعتماديات والعقد

- النص والرد يمران عبر `POST /chats/:chatId/messages`.
- الصورة والصوت لهما مساران منفصلان، وحذف الرسالة عبر `DELETE /chats/:chatId/messages/:messageId`.
- البث اللحظي عبر `GET /chats/:chatId/messages/stream`، والتاريخ عبر `GET /chats/:chatId/messages/older`.
- الوسائط ترفع أولاً عبر نقطة `mediaService` ثم تُرسل بياناتها وفق عقد الدردشة؛ لا تنشئ رفعاً مباشراً داخل مكوّن جديد.

## الاختبارات

اختبارات API الخاصة بالرسائل والصورة والصوت والحذف والرد وSSE داخل `tests/api-smoke.mjs`. اختبار UI للدردشة العامة والخاصة وتبادل الرسائل والرد داخل `tests/ui/workflows.spec.ts`.
