import { useState, useCallback, useRef, useEffect } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { postService } from '../services/postService.ts';
import {
  MAX_POST_DESCRIPTION_LENGTH,
  MAX_POST_IMAGES,
  MAX_POST_TITLE_LENGTH,
  PostEntity,
  QuestionBgKey,
} from '../types/post.types.ts';
import { usePostImages } from './usePostImages.ts';

/** Compose + publish a question: title required, description/images/background optional. */
export const useCreateQuestionPost = (communityId: string | undefined, onCreated: (post: PostEntity) => void) => {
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
  const [description, setDescription] = useState('');
  const [bgColorKey, setBgColorKey] = useState<QuestionBgKey | undefined>(undefined);
  const images = usePostImages(MAX_POST_IMAGES);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canPublish = title.trim().length > 0 && !images.uploading && !submitting;

  const publish = useCallback(async () => {
    if (!communityId || !user?.uid || submitting || images.uploading) return;
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMsg(t.createPostTitleRequired);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const post = await postService.createPost(communityId, user.uid, {
        type: 'question',
        title: cleanTitle.slice(0, MAX_POST_TITLE_LENGTH),
        description: description.trim().slice(0, MAX_POST_DESCRIPTION_LENGTH),
        imageUrls: images.urls,
        bgColorKey,
      });
      showToastKey('createPostSuccess', 'success');
      if (isMountedRef.current) onCreated(post);
    } catch (err) {
      console.error('Failed to create question:', err);
      if (isMountedRef.current) setErrorMsg(t.createPostError);
    } finally {
      if (isMountedRef.current) setSubmitting(false);
    }
  }, [communityId, user?.uid, submitting, images.uploading, images.urls, title, description, bgColorKey, t, showToastKey, onCreated]);

  return {
    title, setTitle,
    description, setDescription,
    bgColorKey, setBgColorKey,
    images,
    submitting,
    errorMsg,
    canPublish,
    publish,
  };
};
