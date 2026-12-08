export type ChatType = 'public' | 'private';

/**
 * Unified chat entity — lives at communities/{communityId}/chats/{chatId}.
 * Public chats have an unbounded membership; private chats are always
 * exactly the two users in `participants`.
 */
export interface ChatEntity {
  id: string;
  communityId: string;
  type: ChatType;
  name: string;
  bio: string;
  coverUrl: string;
  iconUrl: string;
  createdBy: string;
  createdAt: number;
  lastMessageAt: number;
  /** Denormalized preview text of the last message, kept in sync with lastMessageAt. */
  lastMessageText: string;
  membersCount: number;
  participants?: string[];
  /**
   * Private chats only — request/accept gate the recipient sees instead of
   * the room opening straight into a normal conversation (see
   * ChatRequestSheet). Absent on public chats and on private chats created
   * before this field existed, both of which are treated as 'accepted' —
   * no lazy write-back migration needed, this is a read-time default only.
   */
  status?: 'pending' | 'accepted';
  /**
   * Public chats only — the CURRENT host, mutable via ownership transfer/claim
   * (see chatService.setChatHost/claimOwnership). Deliberately separate
   * from `createdBy` (the original creator, permanent audit trail, still used
   * for e.g. "who made this chat" and never reassigned) — read-time default
   * for chats predating this field, or private chats, is `createdBy` itself
   * (chatService.getChat/mapChatDoc apply this fallback; callers should read
   * the resolved host via that mapping, never compare `createdBy` directly
   * for host checks on public chats).
   */
  hostId?: string;
}

export interface ChatMember {
  uid: string;
  communityId: string;
  joinedAt: number;
  /** Personal preference, never shared with the other participant — pinning is per-user, like WhatsApp/Telegram. Absent on docs written before this field existed. */
  pinned?: boolean;
  /** Personal chat wallpaper (private chats only), never shared with the other participant. Absent on docs written before this field existed, or when unset. */
  backgroundUrl?: string;
  /**
   * Public chats only — grants kick/ban powers (never ownership transfer or
   * co-host management, host-only). Set true only after the invitee accepts
   * (see `coHostInvitePending`) — never set directly by the host.
   */
  isCoHost?: boolean;
  /**
   * Public chats only — an outstanding co-host invite from the host, shown to
   * this member as a non-blocking banner in ChatRoomPage (see
   * ChatCoHostInviteBanner). The invitee flips this to `isCoHost: true`
   * (accept) or clears it (decline) themselves — the host cannot set
   * `isCoHost` directly, only this pending flag.
   */
  coHostInvitePending?: boolean;
}

/**
 * Public chats only — `chats/{chatId}/bans/{uid}`, kept separate from the
 * `members` subcollection because a ban outlives the membership doc it
 * replaces (kick/ban both delete the membership doc; a plain kick stops
 * there, a ban additionally writes this doc so the block survives the
 * membership's absence). Read by the join flow and by the messages
 * read/create security rules to reject a still-banned user; see
 * docs/backend-migration.md for the equivalent needed in a generic backend.
 */
export interface ChatBan {
  uid: string;
  bannedBy: string;
  bannedAt: number;
  bannedUntil: number;
}

/**
 * Content kind of a message — deliberately named `kind`, never reused on
 * `type` (that field is reserved for the chat's own public/private scoping
 * and the security rule reads it directly; conflating the two would break
 * message read/create authorization entirely). Absent on documents written
 * before this field existed — chatService.mapMessageDoc defaults those to
 * 'text', so older messages keep rendering exactly as before.
 * 'system' — a non-user event notice (e.g. a participant leaving a private
 * chat), rendered centered with no avatar/sender styling.
 */
export type MessageKind = 'text' | 'image' | 'audio' | 'system';

export interface ChatMessage {
  id: string;
  type: ChatType;
  kind: MessageKind;
  senderId: string;
  /** The message body for kind='text'; empty for 'image'/'audio' (no captions). */
  text: string;
  createdAt: number;
  /** kind='image' only. */
  imageUrl?: string;
  /** kind='audio' only. */
  audioUrl?: string;
  /** kind='audio' only — client-measured recording length, not decoded from the file. */
  durationSec?: number;
  /** Id of the message this one replies to — the original may no longer be loaded (or may have been deleted). */
  replyToId?: string;
  /** Snapshot of the original sender's display name at reply time — not re-resolved live. */
  replyToSenderName?: string;
  /** Short excerpt of the original message (see MAX_REPLY_EXCERPT_LENGTH), never the full text — so a later delete of the original can't break this quote's display. */
  replyToText?: string;
}

export interface CreateChatInput {
  name: string;
  bio?: string;
  coverUrl?: string;
  iconUrl?: string;
}

export interface PublicChatsPageResult {
  chats: ChatEntity[];
  /** Previous page's last `lastMessageAt` value, or null if this was the last page. */
  nextCursor: number | null;
}

export interface MyChatsResult {
  chats: ChatEntity[];
  /**
   * Which of `chats` are pinned by the current user — deliberately not a
   * field on `ChatEntity` itself (that type mirrors the chat DOCUMENT; pinned
   * is a personal preference living on the caller's own `members/{uid}` doc,
   * see ChatMember.pinned). Already known from the same collection-group
   * fetch getMyChatsInCommunity does for sorting, no extra read.
   */
  pinnedChatIds: string[];
}
