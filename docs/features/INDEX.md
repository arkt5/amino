# سجل وظائف Amino

> هذا السجل يصف **ما هو موجود في نسخة الكود الحالية**، وليس قائمة أمنيات أو خطة مستقبلية. مصدر الحقيقة التنفيذي هو الكود الفعلي؛ ويُولّد `docs/features/_generated/` جرد الملفات ومسارات API مباشرة منه.

## طريقة القراءة

- ابدأ بصفحة `overview.md` الخاصة بالقسم لفهم حدود الوظائف وعلاقاتها.
- افتح ملف الوظيفة المتخصص عند تعديل تدفق بعينه، مثل إرسال الرسائل أو إدارة المضيفين.
- استخدم [جرد الملفات المولّد](./_generated/source-inventory.md) لمعرفة الملفات الموجودة فعلاً، و[سجل مسارات API المولّد](./_generated/api-routes.md) لمعرفة ما سجّله الباكند فعلياً.
- سجلات التشغيل الفعلية موجودة في `TEST-LOG.md` و`UI-TEST-LOG.md`. وجود حالة اختبار في الشفرة لا يعني أنها نجحت في آخر تشغيل.

## الأقسام

| القسم | صفحة النظرة العامة | ملفات الوظائف |
|---|---|---|
| المصادقة والحساب | [auth/overview.md](./auth/overview.md) | [session-and-account.md](./auth/session-and-account.md) |
| المنتديات والأعضاء | [communities/overview.md](./communities/overview.md) | [membership-and-members.md](./communities/membership-and-members.md) · [member-profiles-and-wall.md](./communities/member-profiles-and-wall.md) |
| الاستكشاف | [discover/overview.md](./discover/overview.md) | — |
| البحث | [search/overview.md](./search/overview.md) | [search-history-and-results.md](./search/search-history-and-results.md) |
| الدردشات | [chat/overview.md](./chat/overview.md) | [messaging-and-media.md](./chat/messaging-and-media.md) · [roles-and-moderation.md](./chat/roles-and-moderation.md) |
| المنشورات | [posts/overview.md](./posts/overview.md) | [creation-and-feed.md](./posts/creation-and-feed.md) · [interactions-and-comments.md](./posts/interactions-and-comments.md) |
| الملف الشخصي | [profile/overview.md](./profile/overview.md) | [editing-and-following.md](./profile/editing-and-following.md) |
| الإعدادات | [settings/overview.md](./settings/overview.md) | [preferences-and-blocking.md](./settings/preferences-and-blocking.md) |
| الحضور والأونلاين | [presence/overview.md](./presence/overview.md) | — |
| البنية المشتركة | [core/overview.md](./core/overview.md) | — |

## خريطة العلاقات بين الأقسام

- **المصادقة** تهيئ هوية المستخدم والجلسة التي تعتمد عليها العمليات المحمية في بقية الأقسام.
- **المنتدى** هو نطاق العضوية والصلاحيات؛ وتُعرض داخله المنشورات والدردشات والحضور.
- **المنشورات** تعتمد على المنتدى والعضوية، وتستعين ببيانات الملف الشخصي لعرض المؤلفين.
- **الدردشات** تعتمد على المنتدى والعضوية والمصادقة وملفات الأعضاء، وعلى إعداد «من يستطيع بدء دردشة خاصة» من الإعدادات.
- **الملف الشخصي** يوفّر بيانات عامة ومتابعة المستخدمين؛ وتظهر نسخة ملف عضو المنتدى من داخل قسم المنتديات.
- **الحضور** مرتبط بمنتدى واحد في كل مرة، ويغذي قوائم الأعضاء الأونلاين دون اشتراك لحظي لقائمة الأونلاين.
- **الاستكشاف** يستخدم قائمة المنتديات العامة، بينما **البحث** يمر عبر نقطة النهاية العامة `/search` وسجل محلي منفصل لكل تبويب.

## قواعد تحديث السجل

1. لا توثّق ميزة على أنها مكتملة لمجرد وجود زر أو صفحة؛ تحقّق من المكوّن والهوك والخدمة ونقطة النهاية أو وضّح أنها واجهة شكلية/مؤجلة.
2. عند تغيير تدفق، حدّث ملف الوظيفة المتخصص وصفحة القسم إن تغيّرت علاقاته أو حدوده.
3. أضف أو حدّث اختبار API و/أو Playwright وفق نوع التغيير، ثم افحص `TEST-LOG.md` أو `UI-TEST-LOG.md` بعد التشغيل.
4. لا تنسخ قائمة الملفات ومسارات API يدوياً إلى هذا السجل. حدّث الجرد المولّد بالأمر `npm run docs:features:update`، ثم تحقق عبر `npm run check:feature-docs`.
5. استخدم علامات واضحة: **موجود**، **جزئي**، **مؤجل**، **غير منفّذ**. لا تخلط المقترحات المستقبلية مع السلوك الحالي.

## الاختبارات الحالية

- `tests/api-smoke.mjs`: اختبار API تسلسلي شامل يعتمد على بيانات ينشئها أثناء التشغيل، ويكتب نتائجه إلى `TEST-LOG.md`.
- `tests/ui/workflows.spec.ts`: رحلة متصفح متسلسلة تشمل الحساب والمنتدى والمنشورات والدردشة والملف الشخصي والبحث وإعادة تعيين كلمة المرور. يكتب التقرير إلى `UI-TEST-LOG.md`.
- أوامر التشغيل والاشتراطات موثقة في [دليل الاختبارات](../testing.md).
