import React, { useState } from 'react';
import { ConfirmModal } from '../../../core/components/ConfirmModal.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';
import { ShareProfileSheet } from '../../profile/index.ts';
import { PostEntity } from '../types/post.types.ts';
import { PostActionsSheet } from './PostActionsSheet.tsx';

interface PostActionsLayerProps {
  communityId: string;
  /** The post whose "⋯" menu is open, or null. */
  menuPost: PostEntity | null;
  onCloseMenu: () => void;
  canDelete: (post: PostEntity) => boolean;
  onRequestDelete: (postId: string) => void;
  deleteConfirmOpen: boolean;
  deleting: boolean;
  onConfirmDelete: () => void;
  onCloseDelete: () => void;
}

/**
 * Everything a post's "⋯" button opens, shared by the feed, saved-posts list and
 * post detail: the actions sheet, the share sheet (route-agnostic, reused from the
 * profile feature) and the delete confirmation (a destructive action always goes
 * through ConfirmModal).
 */
export const PostActionsLayer: React.FC<PostActionsLayerProps> = ({
  communityId,
  menuPost,
  onCloseMenu,
  canDelete,
  onRequestDelete,
  deleteConfirmOpen,
  deleting,
  onConfirmDelete,
  onCloseDelete,
}) => {
  const { t } = useLocale();
  const [sharePost, setSharePost] = useState<PostEntity | null>(null);

  return (
    <>
      <PostActionsSheet
        isOpen={menuPost !== null}
        canDelete={menuPost ? canDelete(menuPost) : false}
        onShare={() => {
          setSharePost(menuPost);
          onCloseMenu();
        }}
        onDelete={() => {
          if (menuPost) onRequestDelete(menuPost.id);
          onCloseMenu();
        }}
        onClose={onCloseMenu}
      />
      <ShareProfileSheet
        isOpen={sharePost !== null}
        onClose={() => setSharePost(null)}
        shareUrl={sharePost ? `${window.location.origin}${ROUTES.COMMUNITY_POST(communityId, sharePost.id)}` : ''}
        username={sharePost?.title}
      />
      <ConfirmModal
        isOpen={deleteConfirmOpen}
        title={t.postDeleteConfirmTitle}
        description={t.postDeleteConfirmDesc}
        confirmLabel={t.postMenuDelete}
        isLoading={deleting}
        onConfirm={onConfirmDelete}
        onClose={onCloseDelete}
      />
    </>
  );
};
