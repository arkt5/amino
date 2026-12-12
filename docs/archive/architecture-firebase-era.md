> **مؤرشف (٢٠٢٦-١٢-١١):** هذه لقطة معمارية مرحلة Firebase/Firestore السابقة، محفوظة للاطلاع التاريخي على مسار الانتقال. المعمارية الحالية موثقة بـ`docs/architecture.md` — لا تعتمد على مسارات هذا الملف لأي تغيير تنفيذي.
>
> لقطة تاريخية من CLAUDE.md بتاريخ ٢٠٢٦-٠٩-٢٠. **ليست خريطة موثوقة للكود الحالي بعد انتقال مصدر البيانات إلى الباكند الخاص.** قد تصف أقساماً وخدمات Firebase/Firestore من المرحلة السابقة. للمسؤوليات والملفات الحالية راجع `docs/features/INDEX.md` والجرد المولّد في `docs/features/_generated/`، وللقواعد التنفيذية الحالية راجع `CLAUDE.md` والكود. لا تُجرِ تغييرات اعتماداً على مسار قديم هنا قبل التحقق من وجوده.
>
> **تحديث P5.2 (٢٠٢٦-١٢-٠٦)**: تحقَّق فعلياً من وجود `docs/features/INDEX.md`
> و`docs/features/_generated/` (`api-routes.md`، `source-inventory.md`) — الإحالة
> أعلاه صحيحة وغير معطَّلة. تصحيح واحد معروف بهذا الملف: أي إشارة لـ
> `core/config/firebase.ts` أدناه عفا عليها الزمن — الملف الفعلي الحالي
> `core/config/api.ts` (انظر P1.4). بقية الملف لم تُراجَع سطراً بسطر لمطابقة
> الكود الحالي؛ اعتبره دليل بنية عامة تقريبية، لا مرجعاً دقيقاً 100%.

## البنية الحالية

```
src/
  core/
    components/   Spinner ErrorState EmptyState ConfirmModal Toast
                  AppHeader BottomNav PlaceholderTab
                  LanguageSelectModal CommunityTypeModal ResetPasswordPage
    config/       firebase.ts
    context/      AuthContext LocaleContext ToastContext CommunityFilterContext
    hooks/        useCommunityPermissions useSafeGoBack
                  useProfilesMap (نمط "اجمع معرّفات ← ادمج بلا تكرار ← اجلب بدفعات
                    ← ابنِ خريطة" المشترك بين هوكس عدة فيتشرز — كاش Set مرجعي
                    بعمر الهوك، loading مشتق لا state منفصل. راجع "قرارات
                    معمارية مقصودة" #١٤ لأي هوك استُثني من التحويل وسببه)
                  useLongPress (٢٠٢٦-٠٩-١٧، جديد — بدائي ضغط-مطوّل مستقل، لا
                    يُدمَج مع useMessageGestures الخاص بفقاعات الرسائل (القرار
                    #١٥ لا يزال قائماً لذاك الهوك تحديداً — هذا هوك مختلف
                    أصغر، بلا منطق سحب/offset، فقط مؤقّت + إلغاء عند حركة
                    >١٠px). يستهلكه ChatHubRow.tsx لصف الدردشة بقائمة "دردشاتي")
    i18n/         translations.ts (شيم إعادة تصدير رفيع فقط، `export * from
                    './translations/index.ts'` — بقي حتى لا يتغيّر مسار أي من
                    الاستيرادات الإحدى عشرة الحالية له)
                  translations/  types.ts (TranslationDict وSupportedLocale)
                                 common.ts auth.ts profile.ts communities.ts
                                 chat.ts settings.ts search.ts discover.ts
                                 posts.ts (٢٠٢٦-٠٩-١٩، جديد — شريط المنتدى السفلي وقائمة "+" ولوحة
                                 أونلاين ونظام المنشورات؛ يستخدم PostsStrings المعرَّفة بـtypes.ts
                                 وتُوسَّع منها TranslationDict، لا Pick بقائمة مفاتيح طويلة)
                                 (كل ملف: Record<SupportedLocale,
                                 Pick<TranslationDict, ...>> لمفاتيحه فقط —
                                 المفتاح المشترك بين أكثر من نطاق بـcommon.ts)
                                 index.ts (يدمج الثمانية بالترتيب نفسه لكل لغة
                                 ويُصدِّر translations/SupportedLocale/
                                 TranslationDict بنفس الشكل النهائي)
    routes/       routes.ts  AppRoutes.tsx (تعريف مسارات وتركيب فقط — بلا
                    استدعاء هوك بيانات؛ useProfile/useUserSettings انتقلا
                    لمكوّنات Route حاوية بفيتشرها، انظر profile/settings أدناه)
                  ProtectedRoute.tsx
    services:     authService communityXpService (+ getCommunityFollowingIds/
                    getCommunityFollowersIds — قوائم متابعة محلية بمنتدى، استعلام
                    واحد بحد اختياري، لصفحة كل الأعضاء وCommunityFollowListPage)
                  globalCommunitiesService
                  mediaService permissionsService userProfileService xpService
                  presenceService (٢٠٢٦-٠٩-١٧، جديد — حضور الأعضاء أونلاين):
                    writeHeartbeat/clearPresence (كتابة/حذف heartbeat المستخدم
                    الحالي فقط، أفضل-جهد، تبتلع الأخطاء داخلياً بلا رمي —
                    لا حلقة تغذية راجعة UI لعملية خلفية)، getOnlineUserIds
                    (جلب لمرة واحدة، استعلام مدى مباشر lastActiveAt > عتبة،
                    لا جلب كل الأعضاء ثم فلترة — انظر docs/backend-migration.md
                    قسم ١٢). محصور بمنتدى واحد (communities/{id}/presence/{uid})
                    عمداً لا حقل عام على users/{uid} — نفس السبب
    types/        community.types.ts  auth.types.ts
    utils/        detectTextLocale.ts  generateId.ts  formatRelativeTime.ts
                  copyToClipboard.ts (Clipboard API + fallback execCommand
                    عبر textarea مخفي — مستخرج من ShareProfileSheet، يستهلكه
                    الآن هو وChatRoomPage معاً بلا تكرار)
  features/
    auth/         useAuth
    chat/         فيتشر مستقل عن communities (انظر "قرارات معمارية مقصودة" #١٣)
                  components: CommunityMyChatsPage (دردشاتي بمنتدى واحد من الدرج،
                                             مسار COMMUNITY_MY_CHATS — نُقلت هنا
                                             لا communities لأن منطقها بالكامل
                                             عبر useChatHub المشترك مع ChatHubPage)
                               ChatCreatePage (إنشاء دردشة عامة، مسار COMMUNITY_CHAT_CREATE،
                                             بلا خطوة غلاف — تُضاف لاحقاً عبر ChatEditPage
                                             فقط، انظر القرار #١٢ المُحدَّث)
                               ChatListPage (قائمة الدردشات العامة، مسار COMMUNITY_CHATS)
                               ChatRoomPage (غرفة الدردشة، مسار COMMUNITY_CHAT_ROOM، جذرها
                                             h-dvh لا h-screen (100vh لا يتفاعل مع
                                             تقلّص لوحة المفاتيح، أصلح اختفاء الرسائل
                                             خلفها) + مستمع
                                             visualViewport.resize يعيد التمرير لآخر رسالة
                                             عند فتح/إغلاق لوحة المفاتيح؛ مستمع لحظي واحد +
                                             ترقيم تاريخي بجلب لمرة واحدة، + فروع شرطية
                                             لدردشة خاصة؛ + خلفية الدردشة الفعلية خلف
                                             الرسائل من coverUrl (قراءة فقط — لا زر تعديل
                                             بالغرفة، انظر القرار #١٢ المُحدَّث: يُعدَّل
                                             عبر ChatEditPage حصراً)؛ + ضغط مطوّل يفتح
                                             MessageActionsSheet (نسخ/حذف)، سحب أفقي يفعّل
                                             الرد (useMessageGestures)، شريط رد فوق الإدخال
                                             + اقتباس بالفقاعة، زر إرسال/ميكروفون ديناميكي
                                             (useVoiceRecorder)، زر «+» يفتح AttachMenuSheet
                                             (معرض الصور فقط)، فقاعة صوتية VoiceMessageBubble
                                             بمشغّل واحد فقط (playingMessageId محلي)، نافذة
                                             تكبير صورة بسيطة، وفقاعة "رفع محلي" (Spinner
                                             بلا رابط بعد) عبر addUploadingPlaceholder/
                                             removeUploadingPlaceholder بالهوك؛ + ترويسة
                                             موحَّدة لعامة وخاصة معاً (٢٠٢٦-٠٩-١١، القرار
                                             #١٨): زر «X» ينقل صراحة لـCOMMUNITY_MY_CHATS
                                             بـ{replace:true} (لا useSafeGoBack)، زر ترس
                                             بنفس الأيقونة — خاصة: يفتح
                                             ChatPrivateSettingsSheet محلياً؛ عامة: ينقل
                                             لـChatInfoPage المُعاد تصميمها (انظر أدناه)؛
                                             + لدردشة خاصة تحديداً: خلفية الغرفة من
                                             myBackgroundUrl الشخصي لا coverUrl المشترك،
                                             وفقاعة رسالة نظام (kind='system') وسط الشاشة
                                             بلا أفاتار لإعلان المغادرة)
                               ChatPrivateSettingsSheet (لوحة إعدادات الدردشة الخاصة —
                                             تصميم ب، نافذة سفلية حافة-لحافة — نمط سادس
                                             موثَّق بالقسم ٥، مختلفة عن MessageActionsSheet/
                                             AttachMenuSheet (أطول، صفوف تبديل لا قائمة
                                             أزرار قصيرة). أربعة عناصر: «عدم الإزعاج»
                                             و«شكل فقاعة الدردشة» ميتان بلا onClick (انظر
                                             «متبقٍ مؤجل»)، «ثبّت إلى دردشاتي» يكتب
                                             pinned على عضوية المستخدم نفسه، «تغيير
                                             الخلفية» يرفع صورة عبر mediaService إلى
                                             backgroundUrl لنفس العضوية — كلاهما شخصي
                                             للمستخدم فقط، لا يُشارَك مع الطرف الآخر،
                                             انظر القرار #١٧)
                               MessageActionsSheet (ضغط مطوّل — نسخ النص لرسائل النص
                                             فقط (canCopy)، حذف لصاحب الرسالة فقط ولرسالة
                                             محفوظة فعلياً بفيرستور (لا معرّف pending-/
                                             uploading- محلي)، نافذة سفلية — نمط خامس
                                             موثَّق بالقسم ٥)
                               AttachMenuSheet (زر «+» — عنصر واحد فقط: معرض الصور، نفس
                                             هيكل MessageActionsSheet بلا تعميم قسري بينهما)
                               VoiceMessageBubble (فقاعة صوتية: تشغيل/إيقاف + شريط تقدّم +
                                             مدة، مُتحكَّم بها من الخارج isPlaying/onTogglePlay
                                             لا حالة تشغيل داخلية — يسمح بمشغّل واحد فقط؛ +
                                             onPlaybackEnded (٢٠٢٦-٠٩-١١) يُبلغ الأب بانتهاء
                                             التشغيل تلقائياً فيمسح playingMessageId — قبله
                                             كانت الحالة الداخلية تُصفَّر لكن الأب يبقى يظن
                                             التشغيل مستمراً، فيحتاج المستخدم نقرتين لإعادة
                                             التشغيل بدل نقرة واحدة)
                               ChatInfoPage (معلومات الدردشة + انضمام/مغادرة/دخول للتعديل،
                                             مسار COMMUNITY_CHAT_INFO، بلا مستمع لحظي،
                                             + أفاتار أعضاء قابل للنقر؛ + إعادة تصميم
                                             ٢٠٢٦-٠٩-١١ (design أ بـpublic-chat-settings-
                                             design.html): ترويسة X (رجوع للغرفة، نفس
                                             goBack السابقة، أيقونة فقط تغيّرت) + زر
                                             مشاركة (يفتح ShareProfileSheet المعمَّمة من
                                             profile/index.ts بـshareUrl لمسار الغرفة
                                             الحالية — لا تكرار كود مشاركة)؛ بانر أعلى
                                             الصفحة يعرض الآن chat.iconUrl (لا كان يعرض
                                             شيئاً من قبل — كان تدرّجاً زخرفياً ثابتاً بلا
                                             مصدر صورة إطلاقاً) بتراكب تدرّج داكن يتلاشى
                                             للأسفل، محصور بهذه الشاشة فقط — لا علاقة له
                                             بـcoverUrl ولا شاشتَي الإنشاء/التعديل؛ قسم
                                             المضيف أصبح مركزياً بأفاتار أكبر (٦٤px) وشارة
                                             ذهبية «مضيف» (t.chatHostLabel، لم تكن موجودة
                                             سابقاً)، منفصل بصرياً عن MemberAvatar المشترك
                                             (صار يقبل className لتخصيص القياس — الشبكة
                                             تمرّر w-full)؛ قائمة الأعضاء تحوّلت من شريط
                                             أفقي قابل للتمرير لشبكة ٤ أعمدة؛ + قسم إجراءات
                                             بأسفل الصفحة أصبح صفوفاً (design أ) بدل زر
                                             واحد مشروط: مضيف ← صف "تعديل الدردشة" (شيفرون)
                                             + صف "حذف الدردشة" (أحمر)؛ عضو غير مضيف ← صف
                                             "مغادرة الدردشة" فقط؛ غير عضو ← زر "انضم"
                                             الأساسي كما كان بلا تغيير؛ + حذف الدردشة
                                             (٢٠٢٦-٠٩-١١، مضيف فقط، design ج): ConfirmModal
                                             تحذير («لا يمكن التراجع») ثم chatService.deleteChat
                                             (حذف نهائي لوثيقة الدردشة فقط، بلا حذف تراجعي
                                             للمجموعتين الفرعيتين — انظر القرار المعماري
                                             بـdocs/backend-migration.md قسم ١١)، ثم نقل
                                             فوري لـCOMMUNITY_MY_CHATS بـ{replace:true}؛ +
                                             إعادة تصميم ثانية (٢٠٢٦-٠٩-١٧، بطلب صريح
                                             وصورة مرجعية فعلية من تطبيق Amino الأصلي —
                                             نفس منطق القرار #١٩ المعماري لمصداقية المرجع
                                             البصري بلا ملف تصميم مرفق): بانر أطول
                                             (h-44 بدل h-28) وتراكب أفاتار أكبر (-mt-10
                                             بدل -mt-8) — الحجم فقط تغيّر، لا مصدر الصورة
                                             ولا شكل التدرّج؛ نص وصف ثابت جديد تحت شارة
                                             «مضيف» (t.chatInfoHostDescription، ترجمة لا
                                             بيانات مستخدم)؛ شبكة الأعضاء الرباعية بقيت
                                             بلا تغيير عمداً (لا زر «+» دعوة — ميزة غير
                                             موجودة)؛ أسفل الشبكة، لأعضاء الدردشة الحاليين
                                             فقط (isMember): ثلاثة صفوف بنفس تصميم/ترجمات
                                             ChatPrivateSettingsSheet حرفياً — «رجاء عدم
                                             الإزعاج» و«شكل فقاعة الدردشة» ميتان (انظر
                                             «متبقٍ مؤجل» #٥/#٦)، و«ثبّت إلى دردشاتي»
                                             **شغّال فعلياً** عبر togglePinned/pinned
                                             الجديدتين بـuseChatInfo (نفس حقل/دالة
                                             chatService.updateMembership التي كانت
                                             محصورة بالدردشة الخاصة فقط — لا قيد نوع
                                             بالخدمة أصلاً، الناقص كان الواجهة هنا)؛ ثم
                                             صف «إعلان» ميت جديد يظهر للجميع بلا شرط
                                             عضوية (انظر «متبقٍ مؤجل» #٧)؛ + useChatInfo.load
                                             يستبدل isChatMember (حُذفت من chatService،
                                             بلا مستهلك آخر) بـgetMembership لقراءة
                                             pinned بنفس الجلبة بلا قراءة إضافية؛ لا أيقونة
                                             علم بالترويسة — بقيت زر مشاركة فقط كما كانت)
                               ChatEditPage (تعديل الدردشة، مضيف فقط، مسار COMMUNITY_CHAT_EDIT،
                                             + حقل غلاف (٢٠٢٦-٠٩-١١، القرار #١٢ المُحدَّث) —
                                             نفس تصميم حقل الأيقونة (صندوق رفع+معاينة)،
                                             مجلد chat_covers، يُكتب عبر updateChatCover
                                             منفصلة عن updateChat (اسم/بايو/أيقونة) بنفس
                                             الحفظ — هذه الشاشة هي المصدر الوحيد لتعديل
                                             الغلاف الآن، لا زر بالغرفة)
                               ChatTransferOwnershipPage (٢٠٢٦-٠٩-١٨، جديد — نقل الملكية
                                             طوعاً، شاشة كاملة، مسار COMMUNITY_CHAT_TRANSFER_
                                             OWNERSHIP، يفتحها المضيف فقط وفقط إن كان قائداً
                                             بالمنتدى أيضاً (canTransferOwnership بـuseChatInfo):
                                             قائمة أعضاء الدردشة نفسها (لا كل أعضاء المنتدى)
                                             بترقيم عبر useChatMembersList المشترك، ضغط عضو
                                             ← ConfirmModal ← chatService.setChatHost فورياً
                                             بلا حاجة لموافقة المستلِم — قرار صريح من المستخدم،
                                             راجع "قرارات معمارية مقصودة" #٢٠)
                               ChatCoHostsPage (٢٠٢٦-٠٩-١٨، جديد — إدارة المضيفين
                                             المشاركين، شاشة كاملة، مسار COMMUNITY_CHAT_COHOSTS،
                                             مضيف فقط: قسم "الحاليون" (زر X لكل مضيف مشارك،
                                             ConfirmModal للإزالة عبر chatService.removeCoHost)
                                             ثم قسم "الأعضاء" أسفله (ضغط عضو غير مضيف مشارك ←
                                             ConfirmModal ← chatService.inviteCoHost يكتب
                                             coHostInvitePending فقط، لا isCoHost مباشرة —
                                             ينتظر قبول المدعو من غرفة الدردشة). كلا القسمين
                                             من نفس جلب useChatMembersList الواحد، لا قراءة
                                             إضافية — قد لا يظهر مضيف مشارك تجاوز أول صفحة
                                             محمَّلة بقائمة "الأعضاء" حتى يُمرَّر لصفحته، قيد
                                             مقبول يطابق نمط useCommunityMembers الحالي)
                               ChatModerationSheet (٢٠٢٦-٠٩-١٨، جديد — قائمة سياق ضغط مطوّل
                                             على أفاتار عضو آخر بغرفة الدردشة، نفس نمط
                                             MessageActionsSheet البصري بالضبط، صفّان: طرد /
                                             طرد وحظر)
                               BanDurationModal (٢٠٢٦-٠٩-١٨، جديد — نافذة مدمجة لا شاشة كاملة
                                             ولا ConfirmModal عادي، عنصر تحكّم واحد (ستيبر
                                             ساعات ١-٧٢٠) + تأكيد/إلغاء — نمط سابع مضاف لقائمة
                                             الاستثناءات بالقسم ٥، راجع "قرارات معمارية
                                             مقصودة" #٢١)
                               ChatCoHostInviteBanner (٢٠٢٦-٠٩-١٨، جديد — بانر غير معيق
                                             أعلى قائمة الرسائل بغرفة الدردشة، يظهر فقط للعضو
                                             المدعو حديثاً لمنصب مضيف مشارك، لا fixed/backdrop —
                                             نفس منطق ChatRequestSheet's "peek" التوثيقي
                                             بالقسم ٥ نقطة ٧: العضو مدعو أصلاً وناشط بالدردشة،
                                             حجب الرسائل/حقل الإدخال عنه بلا داعٍ)
                               PrivateChatInviteModal (دعوة دردشة خاصة، منبثقة — يستهلكها
                                             communities/CommunityMemberProfilePage عبر
                                             chat/index.ts العام، لا استيراد داخلي)
                               ChatRequestSheet (٢٠٢٦-٠٩-١٧، جديد — نافذة سفلية غير قابلة
                                             للإغلاق بالخلفية، تحل محل نموذج إرسال الرسالة
                                             بـChatRoomPage حصراً حين useChatRoom.isPendingForMe
                                             (المستلِم، لا المُرسِل، لدردشة خاصة status='pending')؛
                                             قائمة الرسائل فوقها تبقى قابلة للتمرير كاملة
                                             "peek" — القبول/الرفض فقط ممنوعان لا القراءة)
                               ChatHubPage (مركز الدردشات بتبويب «دردشات» بالشريط السفلي،
                                             شريط منتديات + قائمة مدمجة، مسار CHAT)
                               ChatHubRow (صف دردشة مشترك بين ChatHubPage وCommunityMyChatsPage؛
                                             + onLongPress إلزامي (٢٠٢٦-٠٩-١٧) عبر
                                             core/hooks/useLongPress — يفتح
                                             ChatRowActionsSheet بالصفحة الحاوية)
                               ChatRowActionsSheet (٢٠٢٦-٠٩-١٧، جديد — قائمة سياق ضغط
                                             مطوّل لصف "دردشاتي"، نفس نمط
                                             MessageActionsSheet البصري (بطاقة عائمة +
                                             صندوق إلغاء منفصل)، صفّان فقط: تثبيت/
                                             إلغاء تثبيت (يعمل لأي نوع دردشة — pinned
                                             حقل عضوية عام لا خاص بالخاصة فقط) وحذف
                                             (نفس وظيفة مغادرة الدردشة حرفياً، خلف
                                             ConfirmModal بالصفحة الحاوية لأنه إجراء
                                             تدميري). **لا صف "غير مقروء"** — لا يوجد
                                             نموذج بيانات لتتبّع القراءة بهذا المشروع
                                             إطلاقاً، فلا شيء يُربط به الزر)
                               OnlineMembersBadge (٢٠٢٦-٠٩-١٧، جديد — شارة عائمة
                                             أسفل يمين/يسار الشاشة، مشتركة بين
                                             ChatHubPage وCommunityMyChatsPage، تختفي
                                             كلياً (بلا حجز مساحة) عند onlineCount=0
                                             لا حالة فارغة مرئية؛ تستهلك
                                             communities/useCommunityPresence مباشرة
                                             — بلا قراءة إضافية، نفس استدعاء
                                             heartbeat الذي تحتاجه الصفحة أصلاً)
                  hooks: useCreateChat useChatList useChatRoom (+ يستهلك
                                             core/hooks/useProfilesMap لبروفايلات
                                             المرسلين — النمط المرجعي الذي استُخرج منه؛
                                             + deleteMessage/deletingMessageId، +
                                             replyTarget/startReply/cancelReply
                                             (المقتطف بحد MAX_REPLY_EXCERPT_LENGTH=80
                                             حرفاً، لا الرسالة الأصلية كاملة)، +
                                             sendVoiceMessage/sendImageMessage (كتابة
                                             فقط — الرفع الفعلي بالمكوّن، انظر الاستثناء
                                             الوحيد الموثَّق برفع الوسائط)، +
                                             addUploadingPlaceholder/
                                             removeUploadingPlaceholder لفقاعة "رفع
                                             محلي" مشتركة بين الصوت والصورة؛ + إعدادات
                                             الدردشة الخاصة (لا هوك منفصل — بيانات الغرفة
                                             نفسها مطلوبة، انظر القرار #١٧): myPinned/
                                             togglePinned، myBackgroundUrl/
                                             updateMyBackgroundUrl، وتسلسل مغادرة الدردشة
                                             الخاصة confirmLeavePrivateChat (رسالة نظام
                                             أولاً ثم حذف العضوية — ترتيب أمني إلزامي لا
                                             اختياري، انظر docs/backend-migration.md
                                             قسم ١٠؛ + تراجع بحذف رسالة النظام لو فشلت
                                             leaveChat بعدها — **التسلسل والتراجع
                                             انتقلا لـchatService.leavePrivateChatWithNotice
                                             (٢٠٢٦-٠٩-١٧)**، هذا الهوك يبني نص الرسالة
                                             فقط الآن (اسم المستخدم + الترجمة) ويستدعي
                                             الدالة المشتركة — نفس السلوك حرفياً، فقط
                                             استُخرج ليُستخدم أيضاً من useChatHub.
                                             confirmDeleteChat بلا تكرار)؛ +
                                             مستمع الرسائل اللحظي الوحيد يعتمد على
                                             chat?.type فقط لا كائن chat كاملاً (تدقيق
                                             ٢٠٢٦-٠٩-١١) — كان يُعاد فتحه بلا داعٍ عند كل
                                             setChat (مثل تغيير الغلاف)، رغم أن نوع
                                             الدردشة نفسه لا يتغيّر أبداً بعد إنشائها؛ +
                                             isPendingForMe/accepting/acceptChatRequest/
                                             declining/declineChatRequest (٢٠٢٦-٠٩-١٧، جديد
                                             — طلب/قبول الدردشة الخاصة): isPendingForMe
                                             مشتق محلياً (chat.type==='private' &&
                                             chat.status==='pending' && المستخدم الحالي
                                             ليس createdBy) لا حالة منفصلة؛ القبول تحديث
                                             تفاؤلي لحقل status عبر chatService.
                                             acceptChatRequest؛ الرفض (خلف declineConfirmOpen/
                                             openDeclineConfirm/closeDeclineConfirm —
                                             ConfirmModal إلزامي، إجراء تدميري لا تراجع
                                             عنه، انظر «قرارات معمارية» بـChatRequestSheet
                                             أعلاه) chatService.leaveChat مباشرة بلا رسالة
                                             نظام (خلافاً لـ
                                             confirmLeavePrivateChat أدناه — المستلِم لم
                                             ينضم فعلياً بعد فلا معنى لبث "غادر المحادثة"))؛ +
                                             نظام صلاحيات الدردشات العامة (٢٠٢٦-٠٩-١٨، جديد):
                                             myIsCoHost/myCoHostInvitePending/banStatus/
                                             coHostIds (الثلاثة الأخيرة عامة فقط، تُتخطى
                                             كلياً لدردشة خاصة أو حين المستخدم محظور فعلاً —
                                             لا قراءة زائدة)، isHostViewer/canModerate
                                             (chatService.getChatHostId(chat)===uid أو
                                             myIsCoHost)؛ acceptCoHostInvite/
                                             declineCoHostInvite للبانر غير المعيق؛ ودورة
                                             ضغط مطوّل على أفاتار عضو ← moderationTargetUid
                                             ← إما kickConfirmUid (chatService.kickMember،
                                             نفس آلية leaveChat حرفياً لكن يستهدف عضواً آخر
                                             بصلاحية إدارية) أو banTargetUid (chatService.
                                             banMember بعدد ساعات من BanDurationModal)؛ +
                                             مستمع الرسائل اللحظي يتوقف كلياً أثناء حظر
                                             نشط (isBanned بمصفوفة اعتماديات الاشتراك —
                                             لا اشتراك عبثاً لمستخدم مرفوضة قراءته أصلاً
                                             بقاعدة الأمان)
                         useChatInfo (بلا تحويل لـuseProfilesMap، انظر القرار #١٤؛ +
                                             deleting/deleteConfirmOpen/confirmDelete
                                             (٢٠٢٦-٠٩-١١، مضيف فقط، نفس نمط confirmLeave
                                             الموجود) — تُعيد boolean النجاح، الملاحة
                                             بعد الحذف من المكوّن لا الهوك؛ + isLeader/
                                             canTransferOwnership/canClaimOwnership
                                             (٢٠٢٦-٠٩-١٨، جديد — permissionsService.
                                             getUserRole يُجلب مرة واحدة بنفس load()) +
                                             claimConfirmOpen/confirmClaim (تولّي الملكية،
                                             يعيد تشغيل load() كاملة بعد النجاح بدل ترقيع
                                             كل حقل مشتق يدوياً — إجراء نادر يكفيه ذلك) +
                                             coHostIds لشارة "مضيف مشارك" الزرقاء بشبكة
                                             الأعضاء، من نفس getMembersPreview الموسَّعة
                                             الآن لتُرجع isCoHost أيضاً)
                         useChatEdit useStartPrivateChat (يُصدَّر بـchat/index.ts،
                                             يستهلكه communities/CommunityMemberProfilePage)
                         useChatMembersList (٢٠٢٦-٠٩-١٨، جديد — هوك مشترك: قائمة أعضاء
                                             دردشة واحدة مرقّمة بمؤشر (chatService.
                                             getMembersPage، أول قائمة أعضاء دردشة كاملة
                                             بترقيم بالمشروع — يحل فجوة "متبقٍ مؤجل" #٤
                                             سابقة كأثر جانبي) + بروفوايلات عبر
                                             core/hooks/useProfilesMap، يستهلكه
                                             useChatTransferOwnership وuseChatCoHosts معاً)
                         useChatHost (٢٠٢٦-٠٩-١٨، جديد — جلب مضيف الدردشة الحالي مرة
                                             واحدة (chatService.getChat + getChatHostId)،
                                             استُخرج بعد مراجعة كود من تكرار حرفي كان
                                             بين useChatTransferOwnership وuseChatCoHosts،
                                             يستهلكه كلاهما الآن)
                         useChatTransferOwnership (٢٠٢٦-٠٩-١٨، جديد — يستهلك useChatHost
                                             لاستبعاد المضيف من القائمة، وuseChatMembersList
                                             للقائمة نفسها، دورة تأكيد/تنفيذ نقل عبر
                                             chatService.setChatHost)
                         useChatCoHosts (٢٠٢٦-٠٩-١٨، جديد — يشتق الحاليين/المرشَّحين من
                                             نفس نتيجة useChatMembersList الواحدة (لا قراءة
                                             إضافية)، طبقة تفاؤلية محلية (pendingOverrides/
                                             coHostOverrides) فوق الحقول القادمة من الخادم
                                             لدعوة/إزالة فورية بالواجهة قبل أي refetch)
                         useChatHub (يستهلك useJoinedCommunities من
                                             communities/index.ts العام — الاستيراد
                                             المتبادل الوحيد بالاتجاه المعاكس؛ + يستهلك
                                             useProfilesMap، وloading مدموج يدوياً مع
                                             تحميل الدردشات ليطابق التوقيت المدمج السابق؛
                                             + قائمة سياق صف الدردشة (٢٠٢٦-٠٩-١٧، جديد):
                                             actionsChatId/openRowActions/closeRowActions،
                                             pinnedChatIds (من MyChatsResult، لا قراءة
                                             إضافية) + togglingPinnedChatId/
                                             toggleChatPinned (يعمل لأي نوع دردشة، إعادة
                                             ترتيب تفاؤلي محلي لنفس قاعدة الفرز بالخدمة —
                                             بلا refetch كامل)، deleteConfirmChatId/
                                             deletingChatId/openDeleteConfirm/
                                             closeDeleteConfirm/confirmDeleteChat (خاصة
                                             ← chatService.leavePrivateChatWithNotice
                                             بنص نظام مبنيّ هنا، عامة ← leaveChat
                                             مباشرة — نفس فرعَي useChatRoom's leave
                                             تماماً، لا منطق جديد اختُرع)؛ activeCommunityId
                                             محلي (lockedCommunityId||selectedCommunityId)
                                             يوحّد مصدر communityId لهذه الإجراءات بين
                                             وضعَي الهوك الاثنين)
                         useMessageGestures (recognizer واحد مُدمَج للضغط المطوّل +
                                             السحب الأفقي للرد على نفس تدفّق المؤشر/اللمس
                                             — لا هوكان منفصلان، انظر القرار #١٥؛ +
                                             تنظيف useEffect لمؤقّت الضغط المطوّل عند
                                             فك التركيب (٢٠٢٦-٠٩-١١) — بدونه، فقاعة تُحذف
                                             أثناء ضغط جارٍ (مثلاً حذفها من جلسة أخرى لحظياً)
                                             كانت تترك المؤقّت يطلق onLongPress لاحقاً على
                                             مرجع رسالة لم تعد بالقائمة)
                         useVoiceRecorder (تسجيل بالضغط المستمر عبر MediaRecorder، بدء
                                             فوري بلا مؤقّت — نموذج تفاعل مختلف عمداً عن
                                             useMessageGestures فلم يُدمَج معه؛ سحب رأسي
                                             للإلغاء، تنظيف stream tracks عند مغادرة
                                             الشاشة أثناء التسجيل)
                  services: chatService (+ updateChat لتعديل اسم/بايو/أيقونة/غلاف المضيف
                             معاً بكتابة واحدة (القرار #١٢ المُحدَّث: ChatEditPage
                             المصدر الوحيد للتعديل الآن، لا زر بالغرفة). **كانت مقسَّمة
                             لدالتين منفصلتين (updateChat + updateChatCover) بعد تدقيق
                             ٢٠٢٦-٠٩-١١** لمنع تسابق كتابة بين شاشتين مختلفتين وقتها —
                             أُعيدت لكتابة واحدة (٢٠٢٦-٠٩-١١، بعد code-review على مهمة
                             حذف الدردشة) لأن مصدر الكتابة أصبح واحداً فقط (هذه الشاشة)،
                             فالتقسيم لم يعد يمنع أي تسابق حقيقي وكان يُضيف نافذة فشل
                             جزئي بلا فائدة (كتابة تنجح والأخرى تفشل، برسالة خطأ عامة
                             تُخفي أن نصف التغيير نُفِّذ فعلاً) — updateChatCover حُذفت
                             كلياً، لا مستهلك آخر لها. + getMembersPreview
                             لمعاينة أعضاء الدردشة بلا ترقيم، + createPrivateChat/
                             privateChatId لدردشة ١-١ بمعرّف حتمي بلا تكرار (لا استعلام)،
                             + getMyChatsInCommunity لمركز الدردشات، + deleteMessage
                             (حذف نهائي حقيقي لصاحب الرسالة فقط + تحديث أفضل-جهد
                             منفصل — لا دفعة واحدة — لمعاينة lastMessageAt/
                             lastMessageText إن كانت الرسالة المحذوفة هي الأحدث، انظر
                             docs/backend-migration.md قسم ٩)، + sendAudioMessage/
                             sendImageMessage (نفس شكل دفعة sendMessage، kind
                             مختلف)، + sendSystemMessage (kind='system'، نص جاهز من
                             المستدعي لا مبنياً بالخدمة)، + getMembership/
                             updateMembership (سجل عضوية المستخدم نفسه فقط — pinned/
                             backgroundUrl، بلا قراءة إضافية عن isChatMember القديمة
                             بـuseChatRoom)، + getMyChatsInCommunity تفرز المثبَّت
                             أعلى القائمة بالذاكرة من نفس مستندات Collection Group
                             المجلوبة أصلاً (لا قراءة إضافية) — **تُرجع الآن
                             MyChatsResult{chats, pinnedChatIds} لا ChatEntity[]
                             مباشرة (٢٠٢٦-٠٩-١٧)**: pinnedChatIds مطلوبة بواجهة
                             قائمة "دردشاتي" الجديدة (شارة ثبّت/إلغاء تثبيت لكل
                             صف)، وpinned عمداً ليست حقلاً على ChatEntity نفسه —
                             تعيش بمستند العضوية الشخصي لا وثيقة الدردشة، انظر
                             تعليق النوع بـchat.types.ts؛ + leavePrivateChatWithNotice
                             (٢٠٢٦-٠٩-١٧، جديد) — استُخرجت من useChatRoom.
                             confirmLeavePrivateChat (تسلسل إرسال رسالة نظام ثم
                             مغادرة ثم تراجع عند الفشل، بلا تغيير بالمنطق نفسه)
                             لتُستخدم أيضاً من useChatHub.confirmDeleteChat —
                             "حذف" بصف دردشاتي لدردشة خاصة نفس تسلسل زر
                             المغادرة بالغرفة تماماً بطلب صريح من المستخدم،
                             نص الرسالة يبقى يُبنى بالهوك المستدعي (الخدمة لا
                             تعرف الترجمة)، + deleteChat (٢٠٢٦-٠٩-١١،
                             مضيف فقط) — deleteDoc واحدة لوثيقة الدردشة فقط، بلا حذف
                             تراجعي لـmembers/messages الفرعيتين عمداً (قرار معماري،
                             انظر docs/backend-migration.md قسم ١١) — الأمان مضمون رغم
                             ذلك بقاعدتَي قراءة members/messages المُصلَحتين (انظر
                             docs/security-spec.md، بما فيه اكتشاف تجريبي مهم: قاعدة
                             Collection Group لـmembers لا يصلح لها exists() ديناميكي
                             من متغيّر path — تحتاج نمط مطابقة حقل uid==auth.uid بدلاً)،
                             + acceptChatRequest (٢٠٢٦-٠٩-١٧، جديد — طلب/قبول الدردشة
                             الخاصة) updateDoc واحدة تقلب status من 'pending' لـ
                             'accepted'، قاعدة أمان منفصلة تحصرها بالمستلِم لا المُنشئ
                             (انظر docs/security-spec.md قسم ٨)؛ + createPrivateChat
                             تكتب status: 'pending' دائماً لكل دردشة خاصة جديدة (بصرف
                             النظر عن تجاوز قائد/مشرف لقيد chatRequestPolicy — ذاك يحكم
                             من يقدر يُنشئ لا هل يحتاج المستلِم يقبل)، والفرع القديم
                             (دردشة موجودة يُعاد استخدامها) يقرأ status كما هو محفوظاً
                             بلا تعديل. isChatMember حُذفت كلياً (٢٠٢٦-٠٩-١٧) بعد أن
                             حوّلها useChatInfo لـgetMembership بآخر مستهلك لها)؛ +
                             نظام صلاحيات الدردشات العامة (٢٠٢٦-٠٩-١٨، جديد):
                             getChatHostId(chat) دالة نقية (chat.hostId||chat.createdBy)
                             — كل مكان بالمشروع يحتاج "من المضيف؟" لدردشة عامة يمر بها
                             حصراً، لا مقارنة مباشرة بـcreatedBy بعد اليوم؛
                             setChatHost/claimOwnership (الأخيرة تنضم أولاً إن لزم ثم
                             تكتب hostId، كتابتان متتاليتان لا دفعة واحدة — انظر
                             docs/backend-migration.md قسم ١٣ لسبب القيد)؛
                             inviteCoHost/acceptCoHostInvite/declineCoHostInvite/
                             removeCoHost (دورة حياة بحقلين منفصلين، كل حقل يكتبه
                             طرف مختلف — لا يقدر المضيف منح isCoHost مباشرة)؛
                             kickMember (يستدعي leaveChat نفسها على uid آخر —
                             قاعدة الأمان الجديدة هي ما يسمح بذلك فعلياً، لا منطق
                             عميل إضافي)، banMember (معاملة واحدة: حذف عضوية +
                             كتابة chats/{id}/bans/{uid})، getActiveBan؛
                             getMembersPage (أول قائمة أعضاء دردشة كاملة بترقيم
                             بالمشروع، يحل فجوة "متبقٍ مؤجل" #٤ سابقة). getMembership/
                             getMembersPreview تُرجعان isCoHost/coHostInvitePending
                             الآن أيضاً)
                  types: chat.types.ts (ChatMessage: kind: 'text'|'image'|'audio'|'system'
                             — منفصل كلياً عن type المحجوز لنوع الدردشة، انظر القرار
                             #١٦؛ + imageUrl/audioUrl/durationSec/replyToId/
                             replyToSenderName/replyToText، كلها اختيارية وغائبة
                             على الرسائل القديمة — mapMessageDoc يُطبِّع kind
                             الغائب لـ'text' فلا ينكسر عرضها. ChatMember: + pinned؟/
                             backgroundUrl؟ اختياريان، شخصيان للمستخدم صاحب السجل.
                             ChatEntity: + status؟: 'pending'|'accepted' (٢٠٢٦-٠٩-١٧،
                             جديد، دردشات خاصة فقط) — غائب/'accepted' يُعامَلان كنفس
                             الشيء (كل الدردشات العامة والخاصة القديمة قبل هذا الحقل)،
                             بلا ترحيل كتابة رجعي، قراءة الخدمة فقط تطبِّع الغياب
                             لـ'accepted')، + MyChatsResult{chats, pinnedChatIds}
                             (٢٠٢٦-٠٩-١٧، جديد — نتيجة getMyChatsInCommunity؛
                             pinnedChatIds منفصل عمداً عن ChatEntity نفسه، انظر
                             تعليق النوع)
    communities/  components: CommunityDrawer
                               CommunityMembersPage (فعلية: قادة/جدد/الكل مرقّم؛
                                             بلا تحويل لـuseProfilesMap، انظر القرار #١٤؛
                                             + FollowButton المحلية استُخرجت
                                             (٢٠٢٦-٠٩-١٧) لـMemberFollowButton.tsx
                                             المشتركة بعد code-review — كانت مكرَّرة
                                             حرفياً بـOnlineMembersPage الجديدة)
                               MemberFollowButton (٢٠٢٦-٠٩-١٧، جديد — زر متابعة/إلغاء
                                             متابعة عضو، مشترك بين CommunityMembersPage
                                             وOnlineMembersPage، لا منطق خاص به، فقط
                                             العرض — كل هوك يدير حالة المتابعة بنفسه)
                               OnlineMembersPage (٢٠٢٦-٠٩-١٧، جديد — الأعضاء أونلاين
                                             الآن بهذا المنتدى فقط، مسار
                                             COMMUNITY_ONLINE_MEMBERS، نمط صف مطابق
                                             لـCommunityMembersPage لكن بنقطة اتصال
                                             خضراء على كل أفاتار، بلا leaderRole (نظام
                                             الحضور لا يقرأ أدوار المنتدى، انظر توثيق
                                             useCommunityPresence)، heartbeat={true}
                                             بنفسها أيضاً — فتح هذه الصفحة نفسه نشاط)
                               CommunityMemberProfilePage (+ متابعة محلية بالمنتدى، + زر
                                             دردشة/قائمة نقاط ثلاث حسب الملكية، + غلاف bannerUrl
                                             حقيقي كخلفية ثابتة (fixed inset-0 -z-10) خلف الصفحة
                                             كاملة بطبقة تعتيم bg-page/50 — لا صندوق مستطيل
                                             محصور أعلى الصفحة (انظر القرار #١٩ المُنقَّح)، مع
                                             شفافية شرطية للبطاقات المعلوماتية عند وجوده فقط،
                                             + شارة المستوى كشريط تقدّم أفقي من
                                             getLevelProgress(membership.xp)؛ يستورد
                                             useStartPrivateChat/PrivateChatInviteModal من
                                             chat/index.ts العام)
                               CommunityMemberEditPage (تعديل بروفايل العضو داخل المنتدى،
                                             لصاحبه فقط، مسار COMMUNITY_MEMBER_EDIT)
                               CommunityFollowListPage (قائمة متابِعي/متابَعي عضو محصورة
                                             بمنتدى واحد، مسارا COMMUNITY_MEMBER_FOLLOWERS/
                                             FOLLOWING، نفس تصميم FollowListPage العامة لكن
                                             تقرأ communityFollowers/communityFollowing —
                                             يبنيها useCommunityFollowList)
                               CommunityMemberRow (٢٠٢٦-٠٩-١٩ — صف عضو مع زر المتابعة، استُخرج
                                             من CommunityMembersPage لتشاركه OnlineActivitySheet
                                             بلا تكرار)
                               CommunityBottomBar (٢٠٢٦-٠٩-١٩، جديد — شريط عائم للأعضاء فقط
                                             على CommunityPage: أنا/دردشات/+/أونلاين/القائمة.
                                             الترتيب الفيزيائي ثابت (dir="ltr") كرَيل الدرج، لا
                                             ينعكس مع اللغة؛ z-30، ويرتفع z-50 أثناء فتح قائمة "+"
                                             ليبقى فوق الطبقة المعتمة z-40 ويصير زر "+" زر إغلاق)
                               CommunityCreateMenuSheet (٢٠٢٦-٠٩-١٩، جديد — قائمة "+" فوق الشريط،
                                             لوحات ٤ أعمدة. **قائمة العناصر يُضيف لها كل
                                             مرحلة نوعها فقط عند بنائه** (صورة/سؤال/استطلاع/مدونة)
                                             — لا زر ميت لم يُطلب. الميت بطلب صريح: اختبار،
                                             مقالة وكيبيديا، مسودات (بلا onClick وبلا عدّاد))
                               OnlineActivitySheet (٢٠٢٦-٠٩-١٩، جديد — لوحة "ماذا يحدث الآن!":
                                             متصلون + قادة + جدد + "شاهد كل الأعضاء" ⇒
                                             CommunityMembersPage. المتصلون وحالة المتابعة من نفس
                                             نسخة useCommunityPresence بـCommunityPage (صفر قراءة
                                             مكررة)، والقادة/الجدد كسولون عبر
                                             useOnlineActivitySheet عند أول فتح فقط)
                  hooks: useCommunity useUserCommunities useJoinedCommunities
                                             (يُصدَّر بـindex.ts العام، يستهلكه
                                             chat/useChatHub عبره حصراً)
                         useCommunityPresence (٢٠٢٦-٠٩-١٧، جديد — نظام الحضور، البند
                                             المؤجَّل سابقاً #٣ بُني الآن بطلب صريح.
                                             يُصدَّر بـindex.ts العام، يستهلكه
                                             chat/ChatHubPage وCommunityMyChatsPage
                                             وChatRoomPage عبره حصراً — نفس نمط
                                             useJoinedCommunities بالضبط، لا استيراد
                                             داخلي. خياران: heartbeat (كتابة/تحديث/
                                             مسح heartbeat المستخدم الحالي كل ٩٠ث
                                             طالما المكوّن مُركَّب) وloadList
                                             (افتراضي true — جلب قائمة الأعضاء
                                             أونلاين + حالة المتابعة؛ false لمستهلك
                                             يريد heartbeat فقط مثل CommunityPage/
                                             ChatRoomPage، يوفّر قراءتين لكل فتح
                                             صفحة). لا اشتراك لحظي إطلاقاً — قائمة
                                             الأونلاين جلب لمرة واحدة (refetch يدوي)،
                                             والheartbeat نفسه دورة periodic لا
                                             onSnapshot)
                         useOnlineActivitySheet (٢٠٢٦-٠٩-١٩، جديد — قادة + جدد للوحة أونلاين،
                                             كسول بـenabled ويُخزَّن لكل منتدى، لا اشتراك لحظي)
                         useCommunityMembers (متابعة القائمة تقرأ/تكتب النظام المحلي
                                             بالمنتدى عبر communityXpService — لا النظام
                                             العام؛ كانا منفصلين بالخطأ فيظهر الزر بلا
                                             تزامن مع بروفايل العضو، أُصلح ٢٠٢٦-٠٩-٠٥)
                         useCommunitiesHub useCreateCommunity
                         useCommunityMember (+ متابعة محلية بالمنتدى)
                         useCommunityFollowList (قائمة متابِعين/متابَعين محصورة بمنتدى،
                                             مطابقة لـuseFollowList العامة — كلاهما يستهلك
                                             الآن core/hooks/useProfilesMap لجلب البروفايلات)
                         useEditCommunityMember
                  services: communitiesService communityMembersService
    posts/        فيتشر جديد (٢٠٢٦-٠٩-١٩) مستقل عن communities وchat (نفس منطق
                    القرار #١٣) — أربعة أنواع منشورات بمجموعة Firestore واحدة
                    (posts/{id}.type: image|question|poll|blog)، يُستهلك من
                    CommunityPage عبر posts/index.ts حصراً (لا استيراد داخلي).
                  types: post.types.ts (PostEntity بحقول كل الأنواع معاً — اختيارية
                    لغير نوعها؛ CreatePostInput union مميَّز بـtype؛ BlogBlock union
                    (paragraph بـspans[]{text,bold?,italic?}+align؟ | image بـurl) —
                    العقد البنيوي الوحيد للمدونة، لا HTML مخزَّن إطلاقاً)
                  services: postService (createPost/getPost/getPostsPage بتبويبين
                    latest|featured بمؤشر PostsCursor من قيم عادية لا
                    DocumentSnapshot، deletePost، likePost/unlikePost + عدّاد مربوط
                    ثنائي الاتجاه (انظر docs/security-spec.md قسم ١١)، savePost/
                    unsavePost/getSavedPostsPage، votePoll، getMyPostStates (دفعات
                    documentId() in لحالة إعجاب/حفظ/تصويت المستخدم الحالي)،
                    addComment/deleteComment/getCommentsPage، getPostLikers)
                  hooks: usePostViews<C> (نواة مشتركة يبنى عليها الفيد وتفاصيل
                    منشورة واحدة والمحفوظات — تحميل صفحات، ترطيب حالة المستخدم،
                    إعجاب/حفظ/تصويت/حذف تفاؤلية مع تراجع عند الفشل)
                         useCommunityFeed / useSavedPosts (فوق usePostViews بـfetchPage
                    مختلف فقط) / usePostDetail (usePostViews على قائمة من عنصر واحد +
                    usePostComments + قائمة "من أعجبه" للمدونة)
                         usePostComments (تعليقات مسطّحة بلا ردود، ترقيم بمؤشر)
                         usePostImages (رفع صور متعددة متوازٍ عبر mediaService، مجلد
                    post_images، حد أقصى قابل للمعامل)
                         useCreateImagePost / useCreateQuestionPost / useCreatePollPost /
                    useCreateBlogPost (منطق كل شاشة إنشاء، الأخيرة تستدعي
                    parseBlogEditor.ts عند النشر فقط — لا حالة DOM بالهوك)
                  components: PostFeed/PostListView (فيد بتبويبين، أعلى منشورة بطاقة
                    كاملة والباقي شبكة عمودين بتبويب "معروضة")، PostCard/PostGridCard/
                    PostCardActions/PostAuthorRow/PostTypeBadge/PostImageCarousel،
                    PostDetailPage (شاشة كاملة لكل الأنواع، خلفية المدونة fixed
                    خلف الصفحة بنفس أسلوب القرار #١٩)، BlogDetailBody/BlogRenderer/
                    BlogEditor (محرر inline — انظر docs/backend-migration.md قسم ١٥)،
                    PostCommentsSection (تعليقات/إجابات بحسب النوع)، PollView/
                    PollDurationModal، BackgroundColorModal (خلفية السؤال، صف رموز
                    تصميم جاهز لا HSV)، PostActionsLayer/PostActionsSheet (نمط سفلي
                    كـMessageActionsSheet: مشاركة + حذف لصاحب/قائد)، PostImagePicker/
                    MediaSourceSheet (كاميرا/معرض فقط)، PostCreateHeader (رأس مشترك
                    لكل شاشات الإنشاء، زر معاينة ميت بطلب صريح)، SavedPostsPage
                    (منشوراتي المحفوظة، تُفتح من عنصر جديد بـCommunityDrawer)،
                    CreateImagePostPage/CreateQuestionPostPage/CreatePollPostPage/
                    CreateBlogPostPage
                  utils: parseBlogEditor.ts (DOM ← يُحوَّل وقت النشر فقط لـBlogBlock[]
                    — لا HTML يُخزَّن، انظر docs/backend-migration.md قسم ١٥)،
                    blogSnippet.ts (أول فقرة نصية لبطاقة الفيد)
    discover/     useDiscover
    profile/      useProfile useEditProfile useFollowStatus useFollowActions
                  useFollowList (يستهلك core/hooks/useProfilesMap)
                  ProfileEditRoute ProfileEditBioRoute (مكوّنات حاوية بمسار واحد
                    لكل منها، تملكان استدعاء useProfile — انتقلتا من AppRoutes.tsx
                    كي يبقى بلا استدعاء هوك بيانات؛ EditProfilePage/EditBioPage
                    بقيتا مكوّني عرض خالصَين، الحاوية فقط هي التي تحرّكت)
                  (ShareProfileSheet معمَّم بخاصية shareUrl بدل profileId — يُصدَّر
                   بـindex.ts العام، يستهلكه CommunityMemberProfilePage أيضاً)
    search/       useSearch
                  SearchPageRoute (حاوية توجيه لمسار /search — تحوّل useNavigate/
                    useLocation إلى props onBack/onSelectItem لـSearchPage الخالصة؛
                    لم يُدمَج داخل SearchPage نفسها لأن DiscoverPage يستهلكها كمكوّن
                    عرض خالص بسلوك onCancel مختلف تماماً)
    settings/     useUserSettings useAuthProvider
                  SettingsBlockedRoute (حاوية توجيه لمسار /settings/blocked، تملك
                    استدعاء useUserSettings — انتقلت من AppRoutes.tsx)
                  (chatRequestPolicy: 'all'|'following'|'off' — أُصلح بعد اكتشاف
                   أن الحقل المكتوب فعلياً (chatRequestsPermission) لم يطابق
                   الحقل الذي تقرأه firestore.rules، فكان التبديل بلا أثر فعلي)
```

كل فيتشر له `components/ hooks/ services/ types/`.
