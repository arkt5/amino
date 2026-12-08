import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { chatService } from '../services/chatService.ts';
import { ChatEntity } from '../types/chat.types.ts';

const PAGE_SIZE = 20;

export const useChatList = (communityId?: string) => {
  const { t } = useLocale();

  const isMountedRef = useRef<boolean>(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [chats, setChats] = useState<ChatEntity[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadInitial = useCallback(async () => {
    if (!communityId) {
      if (isMountedRef.current) setLoading(false);
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
      setError(null);
    }

    try {
      const page = await chatService.getPublicChatsPage(communityId, null, PAGE_SIZE);
      if (!isMountedRef.current) return;
      setChats(page.chats);
      setCursor(page.nextCursor);
      setHasMore(page.nextCursor !== null);
    } catch (err) {
      console.error('Failed to load public chats:', err);
      if (isMountedRef.current) setError(t.errorOccurred);
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  }, [communityId, t.errorOccurred]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const loadMore = useCallback(async () => {
    if (!communityId || loadingMore || !hasMore) return;

    setLoadingMore(true);
    try {
      const page = await chatService.getPublicChatsPage(communityId, cursor, PAGE_SIZE);
      if (!isMountedRef.current) return;
      setChats((prev) => [...prev, ...page.chats]);
      setCursor(page.nextCursor);
      setHasMore(page.nextCursor !== null);
    } catch (err) {
      console.error('Failed to load more public chats:', err);
    } finally {
      if (isMountedRef.current) setLoadingMore(false);
    }
  }, [communityId, cursor, hasMore, loadingMore]);

  return {
    chats,
    loading,
    error,
    refetch: loadInitial,
    loadingMore,
    hasMore,
    loadMore,
  };
};
