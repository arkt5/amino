import { useState, useRef, useEffect } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { chatService } from '../services/chatService.ts';
import { ChatEntity } from '../types/chat.types.ts';

export const useCreateChat = (
  communityId: string | undefined,
  onSuccess: (chat: ChatEntity) => void
) => {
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
  const [bio, setBio] = useState('');
  const [iconUrl, setIconUrl] = useState('');
  const [isUploadingIcon, setIsUploadingIcon] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const createChat = async () => {
    if (!user || !communityId) {
      if (isMountedRef.current) setErrorMsg(t.chatCreateError);
      return;
    }

    if (!name.trim()) {
      if (isMountedRef.current) setErrorMsg(t.chatNameRequired);
      return;
    }

    try {
      if (isMountedRef.current) {
        setIsSubmitting(true);
        setErrorMsg(null);
      }

      const newChat = await chatService.createPublicChat(communityId, user.uid, {
        name,
        bio: bio || undefined,
        iconUrl: iconUrl || undefined,
      });

      if (isMountedRef.current) {
        onSuccess(newChat);
      }
    } catch (err: unknown) {
      console.error('Chat creation failed:', err);
      if (isMountedRef.current) {
        setErrorMsg(t.chatCreateError);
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
    bio,
    setBio,
    iconUrl,
    setIconUrl,
    isUploadingIcon,
    setIsUploadingIcon,
    isSubmitting,
    errorMsg,
    setErrorMsg,
    createChat,
  };
};
