import { useState, useRef, useEffect, useCallback } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { communityXpService } from '../../../core/services/communityXpService.ts';

export const useEditCommunityMember = (
  communityId: string | undefined,
  userId: string | undefined,
  onSuccess: () => void
) => {
  const { t } = useLocale();

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [nickname, setNickname] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!communityId || !userId) {
      if (isMountedRef.current) setLoading(false);
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
      setLoadError(null);
    }

    try {
      const membership = await communityXpService.getCommunityMembership(userId, communityId);
      if (!isMountedRef.current) return;

      if (!membership) {
        setLoadError(t.errorOccurred);
        setLoading(false);
        return;
      }

      setNickname(membership.nickname || '');
      setBio(membership.bio || '');
      setAvatarUrl(membership.avatarUrl || '');
      setBannerUrl(membership.bannerUrl || '');
      setLoading(false);
    } catch (err) {
      console.error('Failed to load community profile for editing:', err);
      if (isMountedRef.current) {
        setLoadError(t.errorOccurred);
        setLoading(false);
      }
    }
  }, [communityId, userId, t.errorOccurred]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (!communityId || !userId) return;

    try {
      if (isMountedRef.current) {
        setIsSubmitting(true);
        setErrorMsg(null);
      }

      const ok = await communityXpService.updateCommunityProfile(userId, communityId, {
        nickname: nickname.trim() || null,
        bio: bio.trim() || null,
        avatarUrl: avatarUrl || null,
        bannerUrl: bannerUrl || null,
      });

      if (!ok) {
        if (isMountedRef.current) setErrorMsg(t.errorOccurred);
        return;
      }

      if (isMountedRef.current) onSuccess();
    } catch (err) {
      console.error('Community profile update failed:', err);
      if (isMountedRef.current) setErrorMsg(t.errorOccurred);
    } finally {
      if (isMountedRef.current) setIsSubmitting(false);
    }
  };

  return {
    loading,
    loadError,
    refetch: load,
    nickname,
    setNickname,
    bio,
    setBio,
    avatarUrl,
    setAvatarUrl,
    bannerUrl,
    setBannerUrl,
    isUploadingAvatar,
    setIsUploadingAvatar,
    isUploadingBanner,
    setIsUploadingBanner,
    isSubmitting,
    errorMsg,
    setErrorMsg,
    save,
  };
};
