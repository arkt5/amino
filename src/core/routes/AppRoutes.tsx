import React from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { ROUTES } from './routes.ts';
import { ProtectedRoute } from './ProtectedRoute.tsx';
import { useAuthContext } from '../context/AuthContext.tsx';
import { useLocale } from '../context/LocaleContext.tsx';
import { Spinner } from '../components/Spinner.tsx';

// Features
import { AuthModal } from '../../features/auth/index.ts';
import { ResetPasswordPage } from '../components/ResetPasswordPage.tsx';
import { DiscoverPage } from '../../features/discover/components/DiscoverPage.tsx';
import { SearchPageRoute } from '../../features/search/index.ts';
import {
  ProfilePage,
  FollowListPage,
  ProfileEditRoute,
  ProfileEditBioRoute,
} from '../../features/profile/index.ts';
import {
  AccountMenuPage,
  AccountDetailsPage,
  AppSettingsPage,
  ChangePasswordPage,
  DeleteAccountPage,
  LogoutPage,
  SettingsBlockedRoute,
} from '../../features/settings/index.ts';
import { PlaceholderTab } from '../components/PlaceholderTab.tsx';
import { BottomNav } from '../components/BottomNav.tsx';
import { useSafeGoBack } from '../hooks/useSafeGoBack.ts';
import {
  CommunitiesPage,
  CommunityPage,
  CommunityMemberProfilePage,
  CommunityMemberEditPage,
  CommunityFollowListPage,
  YourCommunitiesPage,
  CommunityMembersPage,
  OnlineMembersPage,
} from '../../features/communities/index.ts';
import {
  CommunityMyChatsPage,
  ChatCreatePage,
  ChatListPage,
  ChatRoomPage,
  ChatInfoPage,
  ChatEditPage,
  ChatHubPage,
  ChatTransferOwnershipPage,
  ChatCoHostsPage,
} from '../../features/chat/index.ts';
import {
  PostDetailPage,
  SavedPostsPage,
  CreateImagePostPage,
  CreateQuestionPostPage,
  CreatePollPostPage,
  CreateBlogPostPage,
} from '../../features/posts/index.ts';

// Reset Password Route Wrapper (public — reachable from login or from an authenticated settings screen)
const ResetPasswordRoute: React.FC = () => {
  const location = useLocation();
  const goBack = useSafeGoBack(ROUTES.LOGIN);
  const state = location.state as { presetEmail?: string } | undefined;

  return (
    <ResetPasswordPage
      presetEmail={state?.presetEmail}
      onBack={goBack}
    />
  );
};

// Main Layout with persistent dark theme container & bottom navigation
const MainLayout: React.FC<{
  children: React.ReactNode;
  showBottomNav?: boolean;
}> = ({ children, showBottomNav = true }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { dir } = useLocale();

  // Determine current active bottom tab from location.pathname
  const getActiveTab = (): 'discover' | 'amino' | 'chat' | 'store' => {
    const p = location.pathname;
    if (p.startsWith(ROUTES.AMINO)) return 'amino';
    if (p.startsWith(ROUTES.CHAT)) return 'chat';
    if (p.startsWith(ROUTES.STORE)) return 'store';
    return 'discover';
  };

  const handleTabChange = (tab: 'discover' | 'amino' | 'chat' | 'store') => {
    switch (tab) {
      case 'discover':
        navigate(ROUTES.HOME);
        break;
      case 'amino':
        navigate(ROUTES.AMINO);
        break;
      case 'chat':
        navigate(ROUTES.CHAT);
        break;
      case 'store':
        navigate(ROUTES.STORE);
        break;
    }
  };

  return (
    <div className="min-h-screen bg-page text-white flex flex-col font-sans relative select-none" dir={dir}>
      <div className="flex-1 w-full">{children}</div>

      {showBottomNav && (
        <BottomNav
          activeTab={getActiveTab()}
          onTabChange={handleTabChange}
        />
      )}
    </div>
  );
};

export const AppRoutes: React.FC = () => {
  const { user, loading } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect destination after successful login
  const locationState = location.state as { from?: { pathname: string; search?: string } } | undefined;
  const redirectTarget = locationState?.from
    ? `${locationState.from.pathname}${locationState.from.search || ''}`
    : ROUTES.HOME;

  const safeGoBack = () => {
    if (location.key !== 'default') {
      navigate(-1);
    } else {
      navigate(ROUTES.HOME, { replace: true });
    }
  };

  const goBackToAccount = useSafeGoBack(ROUTES.SETTINGS_ACCOUNT);

  // Global full-screen loading spinner
  if (loading) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  return (
    <Routes>
      {/* 1. Public Auth Routes */}
      <Route
        path={ROUTES.LOGIN}
        element={
          user ? (
            <Navigate to={redirectTarget} replace />
          ) : (
            <MainLayout showBottomNav={false}>
              <div className="min-h-screen bg-page flex items-center justify-center p-4">
                <AuthModal
                  initialMode="login"
                  onSuccess={() => navigate(redirectTarget, { replace: true })}
                />
              </div>
            </MainLayout>
          )
        }
      />
      <Route
        path={ROUTES.REGISTER}
        element={
          user ? (
            <Navigate to={redirectTarget} replace />
          ) : (
            <MainLayout showBottomNav={false}>
              <div className="min-h-screen bg-page flex items-center justify-center p-4">
                <AuthModal
                  initialMode="register"
                  onSuccess={() => navigate(redirectTarget, { replace: true })}
                />
              </div>
            </MainLayout>
          )
        }
      />

      {/* /reset-password (public — accessible before or after login) */}
      <Route
        path={ROUTES.RESET_PASSWORD}
        element={
          <MainLayout showBottomNav={false}>
            <ResetPasswordRoute />
          </MainLayout>
        }
      />

      {/* 2. Protected Routes */}
      <Route element={<ProtectedRoute />}>
        {/* / -> Discover */}
        <Route
          path={ROUTES.HOME}
          element={
            <MainLayout showBottomNav={true}>
              <DiscoverPage
                onOpenSearch={() => navigate(ROUTES.SEARCH)}
                onOpenProfile={() => navigate(ROUTES.PROFILE)}
              />
            </MainLayout>
          }
        />

        {/* /search */}
        <Route
          path={ROUTES.SEARCH}
          element={
            <SearchPageRoute />
          }
        />

        {/* /community/:id (Community Page) */}
        <Route
          path={ROUTES.COMMUNITY_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <CommunityPage />
            </MainLayout>
          }
        />

        {/* /community/:communityId/member/:userId (Community Member Profile) */}
        <Route
          path={ROUTES.COMMUNITY_MEMBER_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <CommunityMemberProfilePage />
            </MainLayout>
          }
        />

        {/* /community/:communityId/member/:userId/edit (تعديل البروفايل داخل المنتدى — لصاحبه فقط) */}
        <Route
          path={ROUTES.COMMUNITY_MEMBER_EDIT_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <CommunityMemberEditPage />
            </MainLayout>
          }
        />

        {/* /community/:communityId/member/:userId/followers (قائمة متابعي العضو، محصورة بهذا المنتدى) */}
        <Route
          path={ROUTES.COMMUNITY_MEMBER_FOLLOWERS_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <CommunityFollowListPage type="followers" />
            </MainLayout>
          }
        />

        {/* /community/:communityId/member/:userId/following (قائمة متابَعي العضو، محصورة بهذا المنتدى) */}
        <Route
          path={ROUTES.COMMUNITY_MEMBER_FOLLOWING_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <CommunityFollowListPage type="following" />
            </MainLayout>
          }
        />

        {/* /community/:id/my-chats (شكلي مؤقتاً — المحتوى الفعلي بمرحلة قادمة) */}
        <Route
          path={ROUTES.COMMUNITY_MY_CHATS_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <CommunityMyChatsPage />
            </MainLayout>
          }
        />

        {/* /community/:id/members (شكلي مؤقتاً — المحتوى الفعلي بمرحلة قادمة) */}
        <Route
          path={ROUTES.COMMUNITY_MEMBERS_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <CommunityMembersPage />
            </MainLayout>
          }
        />

        {/* /community/:id/online-members (الأعضاء أونلاين الآن) */}
        <Route
          path={ROUTES.COMMUNITY_ONLINE_MEMBERS_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <OnlineMembersPage />
            </MainLayout>
          }
        />

        {/* /community/:id/chats (قائمة الدردشات العامة) */}
        <Route
          path={ROUTES.COMMUNITY_CHATS_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <ChatListPage />
            </MainLayout>
          }
        />

        {/* /community/:id/chats/create (إنشاء دردشة عامة) */}
        <Route
          path={ROUTES.COMMUNITY_CHAT_CREATE_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <ChatCreatePage />
            </MainLayout>
          }
        />

        {/* /community/:communityId/posts/:postId (تفاصيل المنشورة) */}
        <Route
          path={ROUTES.COMMUNITY_POST_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <PostDetailPage />
            </MainLayout>
          }
        />

        {/* /community/:id/posts/new/image (إنشاء منشورة صور) */}
        <Route
          path={ROUTES.COMMUNITY_POST_CREATE_IMAGE_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <CreateImagePostPage />
            </MainLayout>
          }
        />

        {/* /community/:id/posts/new/question (إنشاء سؤال) */}
        <Route
          path={ROUTES.COMMUNITY_POST_CREATE_QUESTION_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <CreateQuestionPostPage />
            </MainLayout>
          }
        />

        {/* /community/:id/posts/new/poll (إنشاء استطلاع) */}
        <Route
          path={ROUTES.COMMUNITY_POST_CREATE_POLL_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <CreatePollPostPage />
            </MainLayout>
          }
        />

        {/* /community/:id/posts/new/blog (إنشاء مدونة) */}
        <Route
          path={ROUTES.COMMUNITY_POST_CREATE_BLOG_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <CreateBlogPostPage />
            </MainLayout>
          }
        />

        {/* /community/:id/saved-posts (منشوراتي المحفوظة) */}
        <Route
          path={ROUTES.COMMUNITY_SAVED_POSTS_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <SavedPostsPage />
            </MainLayout>
          }
        />

        {/* /community/:communityId/chats/:chatId (غرفة الدردشة) */}
        <Route
          path={ROUTES.COMMUNITY_CHAT_ROOM_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <ChatRoomPage />
            </MainLayout>
          }
        />

        {/* /community/:communityId/chats/:chatId/info (معلومات الدردشة) */}
        <Route
          path={ROUTES.COMMUNITY_CHAT_INFO_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <ChatInfoPage />
            </MainLayout>
          }
        />

        {/* /community/:communityId/chats/:chatId/edit (تعديل الدردشة — للمضيف فقط) */}
        <Route
          path={ROUTES.COMMUNITY_CHAT_EDIT_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <ChatEditPage />
            </MainLayout>
          }
        />

        {/* /community/:communityId/chats/:chatId/transfer-ownership (نقل الملكية — للمضيف القائد فقط) */}
        <Route
          path={ROUTES.COMMUNITY_CHAT_TRANSFER_OWNERSHIP_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <ChatTransferOwnershipPage />
            </MainLayout>
          }
        />

        {/* /community/:communityId/chats/:chatId/co-hosts (المضيفون المشاركون — للمضيف فقط) */}
        <Route
          path={ROUTES.COMMUNITY_CHAT_COHOSTS_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <ChatCoHostsPage />
            </MainLayout>
          }
        />

        {/* /profile (Own Profile) */}
        <Route
          path={ROUTES.PROFILE}
          element={
            <MainLayout showBottomNav={false}>
              <ProfilePage onBack={safeGoBack} />
            </MainLayout>
          }
        />

        {/* /profile/:userId (Other user or direct link) */}
        <Route
          path={ROUTES.PROFILE_USER_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <ProfilePage onBack={safeGoBack} />
            </MainLayout>
          }
        />

        {/* /profile/:userId/followers (قائمة المتابعين) */}
        <Route
          path={ROUTES.PROFILE_FOLLOWERS_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <FollowListPage type="followers" />
            </MainLayout>
          }
        />

        {/* /profile/:userId/following (قائمة المتابعة) */}
        <Route
          path={ROUTES.PROFILE_FOLLOWING_PARAM}
          element={
            <MainLayout showBottomNav={false}>
              <FollowListPage type="following" />
            </MainLayout>
          }
        />

        {/* /profile/edit */}
        <Route
          path={ROUTES.PROFILE_EDIT}
          element={
            <MainLayout showBottomNav={false}>
              <ProfileEditRoute />
            </MainLayout>
          }
        />

        {/* /profile/edit-bio */}
        <Route
          path={ROUTES.PROFILE_EDIT_BIO}
          element={
            <MainLayout showBottomNav={false}>
              <ProfileEditBioRoute />
            </MainLayout>
          }
        />

        {/* /settings (AccountMenuPage: المزيد) */}
        <Route
          path={ROUTES.SETTINGS}
          element={
            <MainLayout showBottomNav={false}>
              <AccountMenuPage onBack={safeGoBack} />
            </MainLayout>
          }
        />

        {/* /settings/account (حساب) */}
        <Route
          path={ROUTES.SETTINGS_ACCOUNT}
          element={
            <MainLayout showBottomNav={false}>
              <AccountDetailsPage onBack={safeGoBack} />
            </MainLayout>
          }
        />

        {/* /settings/account/change-password */}
        <Route
          path={ROUTES.SETTINGS_CHANGE_PASSWORD}
          element={
            <MainLayout showBottomNav={false}>
              <ChangePasswordPage onBack={goBackToAccount} />
            </MainLayout>
          }
        />

        {/* /settings/account/delete-account */}
        <Route
          path={ROUTES.SETTINGS_DELETE_ACCOUNT}
          element={
            <MainLayout showBottomNav={false}>
              <DeleteAccountPage onBack={goBackToAccount} />
            </MainLayout>
          }
        />

        {/* /settings/account/logout */}
        <Route
          path={ROUTES.SETTINGS_LOGOUT}
          element={
            <MainLayout showBottomNav={false}>
              <LogoutPage onBack={goBackToAccount} />
            </MainLayout>
          }
        />

        {/* /settings/communities (منتدياتك) */}
        <Route
          path={ROUTES.SETTINGS_COMMUNITIES}
          element={
            <MainLayout showBottomNav={false}>
              <YourCommunitiesPage />
            </MainLayout>
          }
        />

        {/* /settings/app (إعدادات) */}
        <Route
          path={ROUTES.SETTINGS_APP}
          element={
            <MainLayout showBottomNav={false}>
              <AppSettingsPage onBack={safeGoBack} />
            </MainLayout>
          }
        />

        {/* /settings/blocked */}
        <Route
          path={ROUTES.SETTINGS_BLOCKED}
          element={
            <MainLayout showBottomNav={false}>
              <SettingsBlockedRoute />
            </MainLayout>
          }
        />

        {/* /amino (Communities) */}
        <Route
          path={ROUTES.AMINO}
          element={
            <MainLayout showBottomNav={true}>
              <CommunitiesPage
                onOpenProfile={() => navigate(ROUTES.PROFILE)}
                onOpenSearch={() => navigate(ROUTES.SEARCH)}
              />
            </MainLayout>
          }
        />

        {/* /chat (مركز الدردشات — كل المنتديات المنضم لها) */}
        <Route
          path={ROUTES.CHAT}
          element={
            <MainLayout showBottomNav={true}>
              <ChatHubPage />
            </MainLayout>
          }
        />

        {/* /store */}
        <Route
          path={ROUTES.STORE}
          element={
            <MainLayout showBottomNav={true}>
              <PlaceholderTab
                titleKey="navStore"
                tabType="store"
                onBackToDiscover={() => navigate(ROUTES.HOME)}
              />
            </MainLayout>
          }
        />
      </Route>

      {/* 3. Fallback Route */}
      <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
    </Routes>
  );
};
