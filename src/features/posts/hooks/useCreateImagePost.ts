import { useState, useCallback, useRef, useEffect } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { postService } from '../services/postService.ts';
import { MAX_POST_IMAGES, MAX_POST_TITLE_LENGTH, PostEntity } from '../types/post.types.ts';
import { usePostImages } from './usePostImages.ts';

/** Compose + publish an image post (title optional, 1..10 images required). */
export const useCreateImagePost = (communityId: string | undefined, onCreated: (post: PostEntity) => void) => {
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
  const images = usePostImages(MAX_POST_IMAGES);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canPublish = images.urls.length > 0 && !images.uploading && !submitting;

  const publish = useCallback(async () => {
    if (!communityId || !user?.uid || submitting) return;
    if (images.uploading) return;
    if (images.urls.length === 0) {
      setErrorMsg(t.createImagesRequired);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const post = await postService.createPost(communityId, user.uid, {
        type: 'image',
        title: title.trim().slice(0, MAX_POST_TITLE_LENGTH),
        imageUrls: images.urls,
      });
      showToastKey('createPostSuccess', 'success');
      if (isMountedRef.current) onCreated(post);
    } catch (err) {
      console.error('Failed to create image post:', err);
      if (isMountedRef.current) setErrorMsg(t.createPostError);
    } finally {
      if (isMountedRef.current) setSubmitting(false);
    }
  }, [communityId, user?.uid, submitting, images.uploading, images.urls, title, t, showToastKey, onCreated]);

  return { title, setTitle, images, submitting, errorMsg, canPublish, publish };
};
