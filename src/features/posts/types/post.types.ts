export type PostType = 'image' | 'question' | 'poll' | 'blog';

/**
 * Question background choices — a fixed palette of design-token KEYS (never
 * hex values), so what is stored stays theme-independent and firestore.rules
 * can whitelist it. `'none'` = no custom background.
 */
export const QUESTION_BG_KEYS = ['accent', 'badge-blue', 'success', 'gold', 'warning', 'danger', 'elevated'] as const;
export type QuestionBgKey = (typeof QUESTION_BG_KEYS)[number];

export const MAX_POST_IMAGES = 10;
export const MAX_POST_TITLE_LENGTH = 120;
export const MAX_POST_DESCRIPTION_LENGTH = 2000;
export const MAX_COMMENT_LENGTH = 1000;
export const MIN_POLL_OPTIONS = 2;
export const MAX_POLL_OPTIONS = 10;
export const MAX_POLL_OPTION_LENGTH = 100;
export const POLL_DURATION_DAYS = [1, 3, 7, 14, 30] as const;
export const DEFAULT_POLL_DURATION_DAYS = 7;
export const MAX_BLOG_BLOCKS = 200;
export const MAX_BLOG_SPAN_LENGTH = 5000;
/** Whole-blog text cap — keeps the document well under Firestore's 1 MB limit. */
export const MAX_BLOG_TOTAL_CHARS = 100000;

export interface PollOption {
  id: string;
  text: string;
  imageUrl?: string;
}

export type BlogAlign = 'left' | 'center' | 'right';

export interface BlogSpan {
  text: string;
  bold?: boolean;
  italic?: boolean;
}

/**
 * Blog content is a structured model, never HTML: it is rendered by React
 * components only (no dangerouslySetInnerHTML anywhere), so stored content
 * cannot inject markup or script.
 */
export type BlogBlock =
  | { kind: 'paragraph'; align?: BlogAlign; spans: BlogSpan[] }
  | { kind: 'image'; url: string };

export interface PostEntity {
  id: string;
  communityId: string;
  type: PostType;
  authorId: string;
  createdAt: number;
  likesCount: number;
  commentsCount: number;
  title: string;
  description: string;
  /** image / question posts */
  imageUrls: string[];
  /** question posts */
  bgColorKey?: QuestionBgKey;
  /** poll posts */
  options: PollOption[];
  endsAt?: number;
  optionVotes: Record<string, number>;
  votesTotal: number;
  /** blog posts */
  coverUrl?: string;
  blocks: BlogBlock[];
}

export type CreatePostInput =
  | { type: 'image'; title: string; imageUrls: string[] }
  | {
      type: 'question';
      title: string;
      description: string;
      imageUrls: string[];
      bgColorKey?: QuestionBgKey;
    }
  | {
      type: 'poll';
      title: string;
      description: string;
      options: PollOption[];
      durationDays: number;
    }
  | { type: 'blog'; title: string; coverUrl?: string; blocks: BlogBlock[] };

export interface CommentEntity {
  id: string;
  postId: string;
  authorId: string;
  text: string;
  createdAt: number;
}

export type FeedMode = 'latest' | 'featured';

/** Opaque-to-callers cursor built from plain fields — never a Firestore snapshot. */
export interface PostsCursor {
  createdAt: number;
  /** Only set for the 'featured' (likes-ordered) feed. */
  likesCount?: number;
}

export interface PostsPageResult {
  posts: PostEntity[];
  nextCursor: PostsCursor | null;
}

export interface CommentsPageResult {
  comments: CommentEntity[];
  nextCursor: number | null;
}

export interface SavedPostsPageResult {
  posts: PostEntity[];
  /** `savedAt` of the last saved marker read, or null on the last page. */
  nextCursor: number | null;
}

/** The current user's own state for a set of posts (one batched read per kind). */
export interface MyPostStates {
  likedIds: Set<string>;
  savedIds: Set<string>;
  /** postId -> option id the user voted for (poll posts only). */
  votes: Map<string, string>;
}

/** A post together with the current user's personal state for it. */
export interface PostView {
  post: PostEntity;
  liked: boolean;
  saved: boolean;
  myVoteOptionId?: string;
}
