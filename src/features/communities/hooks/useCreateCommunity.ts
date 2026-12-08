import { useState, useRef, useEffect } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { communitiesService } from '../services/communitiesService.ts';
import { CommunityEntity } from '../../../core/types/community.types.ts';
import { CommunityTemplate } from '../types/communities.types.ts';

export const useCreateCommunity = (template: CommunityTemplate, onSuccess: (community: CommunityEntity) => void) => {
  const { user } = useAuthContext();
  const { t } = useLocale();

  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [name, setName] = useState('');
  const [rules, setRules] = useState('');
  const [iconUrl, setIconUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [isUploadingIcon, setIsUploadingIcon] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const createCommunity = async () => {
    if (!user) {
      if (isMountedRef.current) setErrorMsg(t.communityCreateError);
      return;
    }

    if (!name.trim()) {
      if (isMountedRef.current) setErrorMsg(t.communityNameRequired);
      return;
    }

    if (!iconUrl) {
      if (isMountedRef.current) setErrorMsg(t.communityIconRequired);
      return;
    }

    try {
      if (isMountedRef.current) {
        setIsSubmitting(true);
        setErrorMsg(null);
      }

      const newCommunity = await communitiesService.createCommunity(user.uid, {
        name,
        typeId: template.id,
        iconUrl,
        coverUrl: coverUrl || undefined,
        description: '',
        rules,
      });

      if (isMountedRef.current) {
        onSuccess(newCommunity);
      }
    } catch (err: unknown) {
      console.error('Community creation failed:', err);
      if (isMountedRef.current) {
        setErrorMsg(t.communityCreateError);
      }
    } finally {
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  };

  return {
    name,
    setName,
    rules,
    setRules,
    iconUrl,
    setIconUrl,
    coverUrl,
    setCoverUrl,
    isUploadingIcon,
    setIsUploadingIcon,
    isUploadingCover,
    setIsUploadingCover,
    isSubmitting,
    errorMsg,
    setErrorMsg,
    createCommunity,
  };
};
