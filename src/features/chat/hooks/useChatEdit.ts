import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { chatService } from '../services/chatService.ts';
import { ChatEntity } from '../types/chat.types.ts';

export const useChatEdit = (
  communityId: string | undefined,
  chatId: string | undefined,
  onSuccess: () => void
) => {
  const { user } = useAuthContext();
  const { t } = useLocale();

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [chat, setChat] = useState<ChatEntity | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [iconUrl, setIconUrl] = useState('');
  const [isUploadingIcon, setIsUploadingIcon] = useState(false);
  const [coverUrl, setCoverUrl] = useState('');
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!communityId || !chatId) {
      if (isMountedRef.current) setLoading(false);
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
      setLoadError(null);
    }

    try {
      const chatEntity = await chatService.getChat(communityId, chatId);
      if (!isMountedRef.current) return;

      if (!chatEntity) {
        setLoadError(t.chatRoomLoadError);
        setLoading(false);
        return;
      }

      setChat(chatEntity);
      setName(chatEntity.name);
      setBio(chatEntity.bio);
      setIconUrl(chatEntity.iconUrl);
      setCoverUrl(chatEntity.coverUrl);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load chat for editing:', err);
      if (isMountedRef.current) {
        setLoadError(t.chatRoomLoadError);
        setLoading(false);
      }
    }
  }, [communityId, chatId, t.chatRoomLoadError]);

  useEffect(() => {
    load();
  }, [load]);

  const isHost = Boolean(user?.uid && chat && user.uid === chatService.getChatHostId(chat));

  const saveChat = async () => {
    if (!communityId || !chatId || !chat) return;

    if (!name.trim()) {
      if (isMountedRef.current) setErrorMsg(t.chatNameRequired);
      return;
    }

    try {
      if (isMountedRef.current) {
        setIsSubmitting(true);
        setErrorMsg(null);
      }

      await chatService.updateChat(communityId, chatId, {
        name,
        bio: bio || undefined,
        iconUrl: iconUrl || undefined,
        coverUrl: coverUrl || undefined,
      });

      if (isMountedRef.current) onSuccess();
    } catch (err) {
      console.error('Chat update failed:', err);
      if (isMountedRef.current) setErrorMsg(t.chatEditError);
    } finally {
      if (isMountedRef.current) setIsSubmitting(false);
    }
  };

  return {
    chat,
    loading,
    loadError,
    refetch: load,
    isHost,
    name,
    setName,
    bio,
    setBio,
    iconUrl,
    setIconUrl,
    isUploadingIcon,
    setIsUploadingIcon,
    coverUrl,
    setCoverUrl,
    isUploadingCover,
    setIsUploadingCover,
    isSubmitting,
    errorMsg,
    setErrorMsg,
    saveChat,
  };
};
