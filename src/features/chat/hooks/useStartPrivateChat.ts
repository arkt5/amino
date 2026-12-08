import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { communityXpService } from '../../../core/services/communityXpService.ts';
import { chatService } from '../services/chatService.ts';
import { ChatEntity } from '../types/chat.types.ts';

/**
 * Drives the private-chat invite modal from a member's profile — opening it,
 * the optional message field, and the create call. `onSuccess` is expected
 * to navigate into the new chat room.
 */
export const useStartPrivateChat = (
  communityId: string | undefined,
  targetUserId: string | undefined,
  onSuccess: (chat: ChatEntity) => void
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

  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOpening, setIsOpening] = useState(false);

  /**
   * A chat with this pair may already exist at the deterministic id — jump
   * straight into it instead of showing the "start a chat" invite as if
   * there were no history, which is what a plain unconditional setIsOpen(true)
   * used to do here.
   */
  const open = useCallback(async () => {
    setMessage('');
    setErrorMsg(null);

    if (!communityId || !targetUserId || !user?.uid) {
      setIsOpen(true);
      return;
    }

    setIsOpening(true);
    try {
      const chatId = chatService.privateChatId(user.uid, targetUserId);
      const existing = await chatService.getChat(communityId, chatId);
      if (!isMountedRef.current) return;
      if (existing) {
        onSuccess(existing);
        return;
      }
      setIsOpen(true);
    } finally {
      if (isMountedRef.current) setIsOpening(false);
    }
  }, [communityId, targetUserId, user?.uid, onSuccess]);

  const close = useCallback(() => {
    if (isSubmitting) return;
    setIsOpen(false);
  }, [isSubmitting]);

  const send = useCallback(async () => {
    if (!communityId || !targetUserId || !user?.uid) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      // The create security rule denies with the same generic permission-denied
      // whether the TARGET's chatRequestPolicy refuses, or the REQUESTER simply
      // isn't a member of this community at all — two very different causes
      // that need different messages. Checked up front instead of guessed from
      // the error code after the fact.
      const myMembership = await communityXpService.getCommunityMembership(user.uid, communityId);
      if (!myMembership) {
        if (isMountedRef.current) setErrorMsg(t.chatRequesterNotMemberError);
        return;
      }

      const chat = await chatService.createPrivateChat(communityId, user.uid, targetUserId, message);
      if (isMountedRef.current) {
        setIsOpen(false);
        onSuccess(chat);
      }
    } catch (err) {
      console.error('Failed to start private chat:', err);
      if (isMountedRef.current) {
        const code = (err as { code?: string })?.code;
        setErrorMsg(code === 'permission-denied' ? t.chatRequestDeniedError : t.chatCreateError);
      }
    } finally {
      if (isMountedRef.current) setIsSubmitting(false);
    }
  }, [
    communityId,
    targetUserId,
    user?.uid,
    message,
    onSuccess,
    t.chatRequesterNotMemberError,
    t.chatRequestDeniedError,
    t.chatCreateError,
  ]);

  return {
    isOpen,
    open,
    isOpening,
    close,
    message,
    setMessage,
    isSubmitting,
    errorMsg,
    send,
  };
};
