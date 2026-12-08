# الحضور والأعضاء الأونلاين

## السلوك الموجود

الحضور مربوط بمنتدى واحد؛ يرسل المستخدم heartbeat عند تفعيل الخيار في الصفحة، ويُجدد كل 90 ثانية داخل الهوك. عند مغادرة السياق يحاول حذف heartbeat. قائمة الأعضاء الأونلاين تُجلب مرة واحدة ثم تُحوّل إلى بيانات أعضاء للعرض؛ ليست قناة بث لحظي مستقلة لقائمة الأونلاين.

## الملفات

- الهوك: `src/features/communities/hooks/useCommunityPresence.ts`.
- الخدمة: `src/core/services/presenceService.ts`.
- الواجهات: `src/features/communities/components/OnlineMembersPage.tsx`، `OnlineActivitySheet.tsx`، `src/features/chat/components/OnlineMembersBadge.tsx`.
- الخادم: `backend/src/modules/presence/routes.ts`، `service.ts`، `schema.ts`.
- قاعدة البيانات: `backend/src/db/schema/presence.ts`.

## عقد API

- `POST /communities/:communityId/presence/heartbeat` لتحديث حضور المستخدم الحالي.
- `DELETE /communities/:communityId/presence` لمسح حضوره.
- `GET /communities/:communityId/presence/online` لجلب المعرفات النشطة.

## العلاقات

يعتمد على الجلسة ومعرّف المنتدى، ويستخدم `userProfileService` لجلب بطاقات الأعضاء. لا تخلط وجود المستخدم أونلاين في المنتدى مع عضويته في دردشة معينة.

## الاختبارات

`tests/api-smoke.mjs` يحتوي فحوص حضور المنتدى. لا يوجد حالياً تدفق UI منفصل مخصص لاختبار دورة heartbeat كاملة.
