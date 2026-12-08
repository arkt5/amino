import { apiFetch } from '../../../core/config/api.ts';
import {
  CommentEntity,
  CommentsPageResult,
  CreatePostInput,
  FeedMode,
  MyPostStates,
  PostEntity,
  PostsCursor,
  PostsPageResult,
  SavedPostsPageResult,
} from '../types/post.types.ts';

interface MyPostStatesApiResponse {
  likedIds: string[];
  savedIds: string[];
  votes: Record<string, string>;
}

export const postService = {
  /** يطابق createPost — الخادم يحسب createdAt/العدّادات دائماً، لا شيء يحتاج تحققاً من العميل. */
  async createPost(communityId: string, _userId: string, input: CreatePostInput): Promise<PostEntity> {
    const { post } = await apiFetch<{ post: PostEntity }>(`/communities/${communityId}/posts`, {
      method: 'POST',
      body: input,
    });
    return post;
  },

  /** communityId لم يعد لازماً بمسار الخادم — postId مُعرَّف عالمياً الآن، الإبقاء عليه بالتوقيع فقط لمطابقة الهوك المستهلك. */
  async getPost(_communityId: string, postId: string): Promise<PostEntity | null> {
    try {
      const { post } = await apiFetch<{ post: PostEntity }>(`/posts/${postId}`);
      return post;
    } catch (error) {
      const err = error as { code?: string };
      if (err.code === 'posts/not-found') return null;
      throw error;
    }
  },

  async getPostsPage(
    communityId: string,
    mode: FeedMode,
    cursor: PostsCursor | null,
    pageSize = 20
  ): Promise<PostsPageResult> {
    const params = new URLSearchParams({ mode, pageSize: String(pageSize) });
    if (cursor) {
      params.set('cursorCreatedAt', String(cursor.createdAt));
      if (cursor.likesCount !== undefined) params.set('cursorLikesCount', String(cursor.likesCount));
    }
    return apiFetch<PostsPageResult>(`/communities/${communityId}/posts?${params.toString()}`);
  },

  /** Author or community leader — enforced by the server, not only by the UI. */
  async deletePost(_communityId: string, postId: string): Promise<void> {
    await apiFetch(`/posts/${postId}`, { method: 'DELETE' });
  },

  async likePost(_communityId: string, postId: string, _userId: string): Promise<void> {
    await apiFetch(`/posts/${postId}/like`, { method: 'POST' });
  },

  async unlikePost(_communityId: string, postId: string, _userId: string): Promise<void> {
    await apiFetch(`/posts/${postId}/unlike`, { method: 'POST' });
  },

  /** "Who liked" — newest first is not available cheaply, so a small unordered sample. */
  async getPostLikers(postId: string, max = 10): Promise<string[]> {
    const { userIds } = await apiFetch<{ userIds: string[] }>(`/posts/${postId}/likers?max=${max}`);
    return userIds;
  },

  async savePost(_communityId: string, postId: string, _userId: string): Promise<void> {
    await apiFetch(`/posts/${postId}/save`, { method: 'POST' });
  },

  async unsavePost(_communityId: string, postId: string, _userId: string): Promise<void> {
    await apiFetch(`/posts/${postId}/unsave`, { method: 'POST' });
  },

  /**
   * Current user's own like/save/vote state for a page of posts. Backend
   * returns plain arrays/object (JSON has no Set/Map) — converted here at
   * the service boundary to match the original Set/Map-based contract.
   */
  async getMyPostStates(
    _communityId: string,
    _userId: string,
    postIds: string[],
    pollPostIds: string[]
  ): Promise<MyPostStates> {
    if (postIds.length === 0 && pollPostIds.length === 0) {
      return { likedIds: new Set(), savedIds: new Set(), votes: new Map() };
    }
    const params = new URLSearchParams({ postIds: postIds.join(',') });
    if (pollPostIds.length > 0) params.set('pollPostIds', pollPostIds.join(','));
    const states = await apiFetch<MyPostStatesApiResponse>(`/me/post-states?${params.toString()}`);
    return {
      likedIds: new Set(states.likedIds),
      savedIds: new Set(states.savedIds),
      votes: new Map(Object.entries(states.votes)),
    };
  },

  async votePoll(_communityId: string, postId: string, _userId: string, optionId: string): Promise<void> {
    await apiFetch(`/posts/${postId}/vote`, { method: 'POST', body: { optionId } });
  },

  /** Saved posts, newest save first. */
  async getSavedPostsPage(
    communityId: string,
    _userId: string,
    cursor: number | null,
    pageSize = 20
  ): Promise<SavedPostsPageResult> {
    const params = new URLSearchParams({ pageSize: String(pageSize) });
    if (cursor !== null) params.set('cursor', String(cursor));
    return apiFetch<SavedPostsPageResult>(`/communities/${communityId}/saved-posts?${params.toString()}`);
  },

  async getCommentsPage(
    _communityId: string,
    postId: string,
    cursor: number | null,
    pageSize = 20
  ): Promise<CommentsPageResult> {
    const params = new URLSearchParams({ pageSize: String(pageSize) });
    if (cursor !== null) params.set('cursor', String(cursor));
    return apiFetch<CommentsPageResult>(`/posts/${postId}/comments?${params.toString()}`);
  },

  async addComment(_communityId: string, postId: string, _userId: string, text: string): Promise<CommentEntity> {
    const { comment } = await apiFetch<{ comment: CommentEntity }>(`/posts/${postId}/comments`, {
      method: 'POST',
      body: { text },
    });
    return comment;
  },

  async deleteComment(_communityId: string, postId: string, commentId: string): Promise<void> {
    await apiFetch(`/posts/${postId}/comments/${commentId}`, { method: 'DELETE' });
  },
};
