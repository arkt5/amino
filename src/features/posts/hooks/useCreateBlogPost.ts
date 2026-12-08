import { useState, useCallback, useRef, useEffect } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { mediaService, MediaValidationError } from '../../../core/services/mediaService.ts';
import { postService } from '../services/postService.ts';
import { parseBlogEditor } from '../utils/parseBlogEditor.ts';
import { MAX_BLOG_BLOCKS, MAX_BLOG_TOTAL_CHARS, MAX_POST_TITLE_LENGTH, PostEntity } from '../types/post.types.ts';
import { usePostImages } from './usePostImages.ts';

/**
 * Compose + publish a blog: title + content required, one optional cover image.
 * The editor's DOM is converted to the structured model by parseBlogEditor at
 * publish time — nothing HTML-shaped is ever sent to storage.
 */
export const useCreateBlogPost = (communityId: string | undefined, onCreated: (post: PostEntity) => void) => {
  const { user } = useAuthContext();
  const { t } = useLocale();
  const { showToastKey } = useToast();

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [title, setTitle] = useState('');
  const [hasContent, setHasContent] = useState(false);
  const cover = usePostImages(1);
  const [uploadingInline, setUploadingInline] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  /** Uploads an image to insert inside the content; resolves the https URL, or null on failure. */
  const uploadInlineImage = useCallback(
    async (file: File): Promise<string | null> => {
      setUploadingInline((n) => n + 1);
      try {
        return await mediaService.uploadImage(file, 'blog_images');
      } catch (err) {
        console.error('Blog inline image upload failed:', err);
        if (isMountedRef.current) {
          setErrorMsg(err instanceof MediaValidationError ? t[err.translationKey] : t.avatarUploadError);
        }
        return null;
      } finally {
        if (isMountedRef.current) setUploadingInline((n) => n - 1);
      }
    },
    [t]
  );

  const busy = cover.uploading || uploadingInline > 0 || submitting;
  const canPublish = title.trim().length > 0 && hasContent && !busy;

  const publish = useCallback(
    async (editorRoot: HTMLElement | null) => {
      if (!communityId || !user?.uid || !editorRoot || busy) return;
      const cleanTitle = title.trim();
      if (!cleanTitle) {
        setErrorMsg(t.createPostTitleRequired);
        return;
      }

      const blocks = parseBlogEditor(editorRoot);
      const hasAnything = blocks.some((b) => b.kind === 'image' || b.spans.length > 0);
      if (!hasAnything) {
        setErrorMsg(t.createBlogEmptyError);
        return;
      }
      const totalChars = blocks.reduce(
        (sum, b) => sum + (b.kind === 'paragraph' ? b.spans.reduce((n, s) => n + s.text.length, 0) : 0),
        0
      );
      if (blocks.length > MAX_BLOG_BLOCKS || totalChars > MAX_BLOG_TOTAL_CHARS) {
        setErrorMsg(t.createBlogTooLongError);
        return;
      }

      setSubmitting(true);
      setErrorMsg(null);
      try {
        const post = await postService.createPost(communityId, user.uid, {
          type: 'blog',
          title: cleanTitle.slice(0, MAX_POST_TITLE_LENGTH),
          coverUrl: cover.urls[0],
          blocks,
        });
        showToastKey('createPostSuccess', 'success');
        if (isMountedRef.current) onCreated(post);
      } catch (err) {
        console.error('Failed to create blog:', err);
        if (isMountedRef.current) setErrorMsg(t.createPostError);
      } finally {
        if (isMountedRef.current) setSubmitting(false);
      }
    },
    [communityId, user?.uid, busy, title, cover.urls, t, showToastKey, onCreated]
  );

  return {
    title, setTitle,
    hasContent, setHasContent,
    cover,
    uploadInlineImage,
    uploadingInline: uploadingInline > 0,
    submitting,
    errorMsg,
    canPublish,
    publish,
  };
};
