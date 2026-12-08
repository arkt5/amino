import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useProfilesMap } from '../../../core/hooks/useProfilesMap.ts';
import { chatService } from '../services/chatService.ts';
import { ChatMember } from '../types/chat.types.ts';

const PAGE_SIZE = 30;

/**
 * Shared paginated "browse this chat's members, with their profiles"
 * hook — the member picker behind both ownership transfer
 * (ChatTransferOwnershipPage) and co-host management (ChatCoHostsPage),
 * neither of which existed before this feature (see CLAUDE.md's "متبقٍ
 * مؤجَّل" #4 — a full paginated member list, resolved as a byproduct of
 * needing one here). Same cursor-based `getMembersPage` + infinite-scroll
 * shape as useChatList's public-chats pagination.
 *
 * `excludeUid` (typically the current host) is filtered out client-side
 * after each page fetch — never worth a second query parameter for a
 * single excluded id.
 */
export const useChatMembersList = (communityId?: string, chatId?: string, excludeUid?: string) => {
  const { t } = useLocale();

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [members, setMembers] = useState<ChatMember[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInitial = useCallback(async () => {
    if (!communityId || !chatId) {
      if (isMountedRef.current) setLoading(false);
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
      setError(null);
    }

    try {
      const page = await chatService.getMembersPage(communityId, chatId, null, PAGE_SIZE);
      if (!isMountedRef.current) return;
      setMembers(page.members);
      setCursor(page.nextCursor);
      setHasMore(page.nextCursor !== null);
    } catch (err) {
      console.error('Failed to load chat members:', err);
      if (isMountedRef.current) setError(t.errorOccurred);
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  }, [communityId, chatId, t.errorOccurred]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const loadMore = useCallback(async () => {
    if (!communityId || !chatId || loadingMore || !hasMore) return;

    setLoadingMore(true);
    try {
      const page = await chatService.getMembersPage(communityId, chatId, cursor, PAGE_SIZE);
      if (!isMountedRef.current) return;
      setMembers((prev) => [...prev, ...page.members]);
      setCursor(page.nextCursor);
      setHasMore(page.nextCursor !== null);
    } catch (err) {
      console.error('Failed to load more chat members:', err);
    } finally {
      if (isMountedRef.current) setLoadingMore(false);
    }
  }, [communityId, chatId, cursor, hasMore, loadingMore]);

  const visibleMembers = useMemo(
    () => (excludeUid ? members.filter((m) => m.uid !== excludeUid) : members),
    [members, excludeUid]
  );

  const { profiles, loading: profilesLoading } = useProfilesMap(visibleMembers.map((m) => m.uid));

  return {
    members: visibleMembers,
    profiles,
    loading: loading || (visibleMembers.length > 0 && profilesLoading),
    loadingMore,
    hasMore,
    loadMore,
    error,
    refetch: loadInitial,
  };
};
