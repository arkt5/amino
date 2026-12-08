import { useState, useEffect } from 'react';
import { chatService } from '../services/chatService.ts';

/**
 * One-time fetch of a public chat's current host uid — the small piece
 * useChatTransferOwnership and useChatCoHosts both needed identically
 * (exclude the host from the member picker) before this was extracted.
 */
export const useChatHost = (communityId?: string, chatId?: string) => {
  const [hostId, setHostId] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (!communityId || !chatId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    chatService
      .getChat(communityId, chatId)
      .then((chat) => {
        if (cancelled) return;
        setHostId(chat ? chatService.getChatHostId(chat) : undefined);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [communityId, chatId]);

  return { hostId, loading };
};
