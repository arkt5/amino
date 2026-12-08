# جرد مصادر الوظائف — مولّد آلياً

> لا تعدّل هذا الملف يدوياً. يُولّد من شجرة `src/features/` و`backend/src/modules/` بالأمر `npm run docs:features:update`.

- أقسام الواجهة: 8
- وحدات الباكند: 8
- ملفات Feature: 173
- ملفات وحدات Backend: 42

## ملفات الواجهة حسب القسم

### Auth (6)

- `src/features/auth/components/AuthModal.tsx` — واجهة/مكوّن
- `src/features/auth/components/LoginForm.tsx` — واجهة/مكوّن
- `src/features/auth/components/RegisterForm.tsx` — واجهة/مكوّن
- `src/features/auth/hooks/useAuth.ts` — Hook
- `src/features/auth/index.ts` — مدخل التصدير
- `src/features/auth/types/auth.types.ts` — أنواع

### Chat (37)

- `src/features/chat/components/AttachMenuSheet.tsx` — واجهة/مكوّن
- `src/features/chat/components/BanDurationModal.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatCoHostInviteBanner.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatCoHostsPage.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatCreatePage.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatEditPage.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatHubPage.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatHubRow.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatInfoPage.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatListPage.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatModerationSheet.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatPrivateSettingsSheet.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatRequestSheet.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatRoomPage.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatRowActionsSheet.tsx` — واجهة/مكوّن
- `src/features/chat/components/ChatTransferOwnershipPage.tsx` — واجهة/مكوّن
- `src/features/chat/components/CommunityMyChatsPage.tsx` — واجهة/مكوّن
- `src/features/chat/components/MessageActionsSheet.tsx` — واجهة/مكوّن
- `src/features/chat/components/OnlineMembersBadge.tsx` — واجهة/مكوّن
- `src/features/chat/components/PrivateChatInviteModal.tsx` — واجهة/مكوّن
- `src/features/chat/components/VoiceMessageBubble.tsx` — واجهة/مكوّن
- `src/features/chat/hooks/useChatCoHosts.ts` — Hook
- `src/features/chat/hooks/useChatEdit.ts` — Hook
- `src/features/chat/hooks/useChatHost.ts` — Hook
- `src/features/chat/hooks/useChatHub.ts` — Hook
- `src/features/chat/hooks/useChatInfo.ts` — Hook
- `src/features/chat/hooks/useChatList.ts` — Hook
- `src/features/chat/hooks/useChatMembersList.ts` — Hook
- `src/features/chat/hooks/useChatRoom.ts` — Hook
- `src/features/chat/hooks/useChatTransferOwnership.ts` — Hook
- `src/features/chat/hooks/useCreateChat.ts` — Hook
- `src/features/chat/hooks/useMessageGestures.ts` — Hook
- `src/features/chat/hooks/useStartPrivateChat.ts` — Hook
- `src/features/chat/hooks/useVoiceRecorder.ts` — Hook
- `src/features/chat/index.ts` — مدخل التصدير
- `src/features/chat/services/chatService.ts` — خدمة
- `src/features/chat/types/chat.types.ts` — أنواع

### Communities (37)

- `src/features/communities/components/CommunitiesPage.tsx` — واجهة/مكوّن
- `src/features/communities/components/CommunityBottomBar.tsx` — واجهة/مكوّن
- `src/features/communities/components/CommunityCreateMenuSheet.tsx` — واجهة/مكوّن
- `src/features/communities/components/CommunityDrawer.tsx` — واجهة/مكوّن
- `src/features/communities/components/CommunityFollowListPage.tsx` — واجهة/مكوّن
- `src/features/communities/components/CommunityMemberEditPage.tsx` — واجهة/مكوّن
- `src/features/communities/components/CommunityMemberProfilePage.tsx` — واجهة/مكوّن
- `src/features/communities/components/CommunityMemberRow.tsx` — واجهة/مكوّن
- `src/features/communities/components/CommunityMembersPage.tsx` — واجهة/مكوّن
- `src/features/communities/components/CommunityPage.tsx` — واجهة/مكوّن
- `src/features/communities/components/CommunityTypeSelectPage.tsx` — واجهة/مكوّن
- `src/features/communities/components/CreateCommunityBanner.tsx` — واجهة/مكوّن
- `src/features/communities/components/CreateCommunityFormPage.tsx` — واجهة/مكوّن
- `src/features/communities/components/JoinCommunityCard.tsx` — واجهة/مكوّن
- `src/features/communities/components/MemberFollowButton.tsx` — واجهة/مكوّن
- `src/features/communities/components/MyCommunityCard.tsx` — واجهة/مكوّن
- `src/features/communities/components/OnlineActivitySheet.tsx` — واجهة/مكوّن
- `src/features/communities/components/OnlineMembersPage.tsx` — واجهة/مكوّن
- `src/features/communities/components/SuggestedCommunityCard.tsx` — واجهة/مكوّن
- `src/features/communities/components/YourCommunitiesPage.tsx` — واجهة/مكوّن
- `src/features/communities/components/YourCommunityRow.tsx` — واجهة/مكوّن
- `src/features/communities/constants/communityTemplates.ts` — ثوابت
- `src/features/communities/hooks/useCommunitiesHub.ts` — Hook
- `src/features/communities/hooks/useCommunity.ts` — Hook
- `src/features/communities/hooks/useCommunityFollowList.ts` — Hook
- `src/features/communities/hooks/useCommunityMember.ts` — Hook
- `src/features/communities/hooks/useCommunityMembers.ts` — Hook
- `src/features/communities/hooks/useCommunityPresence.ts` — Hook
- `src/features/communities/hooks/useCreateCommunity.ts` — Hook
- `src/features/communities/hooks/useEditCommunityMember.ts` — Hook
- `src/features/communities/hooks/useJoinedCommunities.ts` — Hook
- `src/features/communities/hooks/useOnlineActivitySheet.ts` — Hook
- `src/features/communities/hooks/useUserCommunities.ts` — Hook
- `src/features/communities/index.ts` — مدخل التصدير
- `src/features/communities/services/communitiesService.ts` — خدمة
- `src/features/communities/services/communityMembersService.ts` — خدمة
- `src/features/communities/types/communities.types.ts` — أنواع

### Discover (8)

- `src/features/discover/components/CommunityCard.tsx` — واجهة/مكوّن
- `src/features/discover/components/CommunitySection.tsx` — واجهة/مكوّن
- `src/features/discover/components/DiscoverHeader.tsx` — واجهة/مكوّن
- `src/features/discover/components/DiscoverPage.tsx` — واجهة/مكوّن
- `src/features/discover/hooks/useDiscover.ts` — Hook
- `src/features/discover/index.ts` — مدخل التصدير
- `src/features/discover/services/discoverService.ts` — خدمة
- `src/features/discover/types/discover.types.ts` — أنواع

### Posts (44)

- `src/features/posts/components/BackgroundColorModal.tsx` — واجهة/مكوّن
- `src/features/posts/components/BlogDetailBody.tsx` — واجهة/مكوّن
- `src/features/posts/components/BlogEditor.tsx` — واجهة/مكوّن
- `src/features/posts/components/BlogRenderer.tsx` — واجهة/مكوّن
- `src/features/posts/components/CreateBlogPostPage.tsx` — واجهة/مكوّن
- `src/features/posts/components/CreateImagePostPage.tsx` — واجهة/مكوّن
- `src/features/posts/components/CreatePollPostPage.tsx` — واجهة/مكوّن
- `src/features/posts/components/CreateQuestionPostPage.tsx` — واجهة/مكوّن
- `src/features/posts/components/MediaSourceSheet.tsx` — واجهة/مكوّن
- `src/features/posts/components/PollDurationModal.tsx` — واجهة/مكوّن
- `src/features/posts/components/PollView.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostActionsLayer.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostActionsSheet.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostAuthorRow.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostCard.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostCardActions.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostCommentsSection.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostCreateHeader.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostDetailPage.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostFeed.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostGridCard.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostIcons.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostImageCarousel.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostImagePicker.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostListView.tsx` — واجهة/مكوّن
- `src/features/posts/components/PostTypeBadge.tsx` — واجهة/مكوّن
- `src/features/posts/components/SavedPostsPage.tsx` — واجهة/مكوّن
- `src/features/posts/components/postBackground.ts` — واجهة/مكوّن
- `src/features/posts/components/postFormat.ts` — واجهة/مكوّن
- `src/features/posts/hooks/useCommunityFeed.ts` — Hook
- `src/features/posts/hooks/useCreateBlogPost.ts` — Hook
- `src/features/posts/hooks/useCreateImagePost.ts` — Hook
- `src/features/posts/hooks/useCreatePollPost.ts` — Hook
- `src/features/posts/hooks/useCreateQuestionPost.ts` — Hook
- `src/features/posts/hooks/usePostComments.ts` — Hook
- `src/features/posts/hooks/usePostDetail.ts` — Hook
- `src/features/posts/hooks/usePostImages.ts` — Hook
- `src/features/posts/hooks/usePostViews.ts` — Hook
- `src/features/posts/hooks/useSavedPosts.ts` — Hook
- `src/features/posts/index.ts` — مدخل التصدير
- `src/features/posts/services/postService.ts` — خدمة
- `src/features/posts/types/post.types.ts` — أنواع
- `src/features/posts/utils/blogSnippet.ts` — أداة مساعدة
- `src/features/posts/utils/parseBlogEditor.ts` — أداة مساعدة

### Profile (18)

- `src/features/profile/components/EditBioPage.tsx` — واجهة/مكوّن
- `src/features/profile/components/EditProfilePage.tsx` — واجهة/مكوّن
- `src/features/profile/components/FollowListPage.tsx` — واجهة/مكوّن
- `src/features/profile/components/ProfileBio.tsx` — واجهة/مكوّن
- `src/features/profile/components/ProfileEditBioRoute.tsx` — واجهة/مكوّن
- `src/features/profile/components/ProfileEditRoute.tsx` — واجهة/مكوّن
- `src/features/profile/components/ProfileHeader.tsx` — واجهة/مكوّن
- `src/features/profile/components/ProfilePage.tsx` — واجهة/مكوّن
- `src/features/profile/components/ProfileTopBar.tsx` — واجهة/مكوّن
- `src/features/profile/components/ShareProfileSheet.tsx` — واجهة/مكوّن
- `src/features/profile/hooks/useEditProfile.ts` — Hook
- `src/features/profile/hooks/useFollowActions.ts` — Hook
- `src/features/profile/hooks/useFollowList.ts` — Hook
- `src/features/profile/hooks/useFollowStatus.ts` — Hook
- `src/features/profile/hooks/useProfile.ts` — Hook
- `src/features/profile/index.ts` — مدخل التصدير
- `src/features/profile/services/profileService.ts` — خدمة
- `src/features/profile/types/profile.types.ts` — أنواع

### Search (8)

- `src/features/search/components/SearchPage.tsx` — واجهة/مكوّن
- `src/features/search/components/SearchPageRoute.tsx` — واجهة/مكوّن
- `src/features/search/components/SearchResultCard.tsx` — واجهة/مكوّن
- `src/features/search/hooks/useSearch.ts` — Hook
- `src/features/search/index.ts` — مدخل التصدير
- `src/features/search/services/searchHistoryService.ts` — خدمة
- `src/features/search/services/searchService.ts` — خدمة
- `src/features/search/types/search.types.ts` — أنواع

### Settings (15)

- `src/features/settings/components/AccountDetailsPage.tsx` — واجهة/مكوّن
- `src/features/settings/components/AccountMenuPage.tsx` — واجهة/مكوّن
- `src/features/settings/components/AppSettingsPage.tsx` — واجهة/مكوّن
- `src/features/settings/components/BlockedUsersPage.tsx` — واجهة/مكوّن
- `src/features/settings/components/ChangePasswordPage.tsx` — واجهة/مكوّن
- `src/features/settings/components/DeleteAccountPage.tsx` — واجهة/مكوّن
- `src/features/settings/components/LanguageSelectionView.tsx` — واجهة/مكوّن
- `src/features/settings/components/LogoutPage.tsx` — واجهة/مكوّن
- `src/features/settings/components/SettingsBlockedRoute.tsx` — واجهة/مكوّن
- `src/features/settings/components/SettingsPlaceholderPage.tsx` — واجهة/مكوّن
- `src/features/settings/hooks/useAuthProvider.ts` — Hook
- `src/features/settings/hooks/useUserSettings.ts` — Hook
- `src/features/settings/index.ts` — مدخل التصدير
- `src/features/settings/services/settingsService.ts` — خدمة
- `src/features/settings/types/settings.types.ts` — أنواع

## ملفات وحدات الباكند

### Auth (6)

- `backend/src/modules/auth/google.ts`
- `backend/src/modules/auth/middleware.ts`
- `backend/src/modules/auth/passwordReset.ts`
- `backend/src/modules/auth/routes.ts`
- `backend/src/modules/auth/schema.ts`
- `backend/src/modules/auth/service.ts`

### Chat (11)

- `backend/src/modules/chat/chatMembers.ts`
- `backend/src/modules/chat/membership.ts`
- `backend/src/modules/chat/messages.ts`
- `backend/src/modules/chat/myChats.ts`
- `backend/src/modules/chat/optionalAuth.ts`
- `backend/src/modules/chat/ownership.ts`
- `backend/src/modules/chat/privateChat.ts`
- `backend/src/modules/chat/readAccess.ts`
- `backend/src/modules/chat/routes.ts`
- `backend/src/modules/chat/schema.ts`
- `backend/src/modules/chat/service.ts`

### Communities (9)

- `backend/src/modules/communities/follow.ts`
- `backend/src/modules/communities/members.ts`
- `backend/src/modules/communities/membership.ts`
- `backend/src/modules/communities/myCommunities.ts`
- `backend/src/modules/communities/profile.ts`
- `backend/src/modules/communities/routes.ts`
- `backend/src/modules/communities/schema.ts`
- `backend/src/modules/communities/service.ts`
- `backend/src/modules/communities/wall.ts`

### Posts (5)

- `backend/src/modules/posts/comments.ts`
- `backend/src/modules/posts/interactions.ts`
- `backend/src/modules/posts/routes.ts`
- `backend/src/modules/posts/schema.ts`
- `backend/src/modules/posts/service.ts`

### Presence (2)

- `backend/src/modules/presence/routes.ts`
- `backend/src/modules/presence/service.ts`

### Profile (3)

- `backend/src/modules/profile/routes.ts`
- `backend/src/modules/profile/schema.ts`
- `backend/src/modules/profile/service.ts`

### Search (3)

- `backend/src/modules/search/routes.ts`
- `backend/src/modules/search/schema.ts`
- `backend/src/modules/search/service.ts`

### Settings (3)

- `backend/src/modules/settings/routes.ts`
- `backend/src/modules/settings/schema.ts`
- `backend/src/modules/settings/service.ts`
