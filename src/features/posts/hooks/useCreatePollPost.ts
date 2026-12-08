import { useState, useCallback, useRef, useEffect } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { mediaService, MediaValidationError } from '../../../core/services/mediaService.ts';
import { generateId } from '../../../core/utils/generateId.ts';
import { postService } from '../services/postService.ts';
import {
  DEFAULT_POLL_DURATION_DAYS,
  MAX_POLL_OPTIONS,
  MAX_POLL_OPTION_LENGTH,
  MAX_POST_DESCRIPTION_LENGTH,
  MAX_POST_TITLE_LENGTH,
  MIN_POLL_OPTIONS,
  PostEntity,
} from '../types/post.types.ts';

export interface DraftPollOption {
  id: string;
  text: string;
  imageUrl?: string;
  uploading: boolean;
}

const newOption = (): DraftPollOption => ({ id: generateId(), text: '', uploading: false });

/** Compose + publish a poll: title + ≥2 non-empty options required; duration from a fixed set. */
export const useCreatePollPost = (communityId: string | undefined, onCreated: (post: PostEntity) => void) => {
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
  const [options, setOptions] = useState<DraftPollOption[]>(() => [newOption(), newOption()]);
  const [durationDays, setDurationDays] = useState<number>(DEFAULT_POLL_DURATION_DAYS);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const patchOption = useCallback((id: string, patch: Partial<DraftPollOption>) => {
    setOptions((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  }, []);

  const setOptionText = useCallback(
    (id: string, text: string) => patchOption(id, { text: text.slice(0, MAX_POLL_OPTION_LENGTH) }),
    [patchOption]
  );

  const addOption = useCallback(() => {
    setOptions((prev) => (prev.length >= MAX_POLL_OPTIONS ? prev : [...prev, newOption()]));
  }, []);

  const removeOption = useCallback((id: string) => {
    setOptions((prev) => (prev.length <= MIN_POLL_OPTIONS ? prev : prev.filter((o) => o.id !== id)));
  }, []);

  const clearOptionImage = useCallback((id: string) => patchOption(id, { imageUrl: undefined }), [patchOption]);

  const setOptionImage = useCallback(
    async (id: string, file: File) => {
      patchOption(id, { uploading: true });
      try {
        const url = await mediaService.uploadImage(file, 'poll_options');
        if (isMountedRef.current) patchOption(id, { imageUrl: url, uploading: false });
      } catch (err) {
        console.error('Poll option image upload failed:', err);
        if (isMountedRef.current) {
          patchOption(id, { uploading: false });
          setErrorMsg(err instanceof MediaValidationError ? t[err.translationKey] : t.avatarUploadError);
        }
      }
    },
    [patchOption, t]
  );

  const filledOptions = options.filter((o) => o.text.trim().length > 0);
  const anyUploading = options.some((o) => o.uploading);
  const canPublish =
    title.trim().length > 0 && filledOptions.length >= MIN_POLL_OPTIONS && !anyUploading && !submitting;

  const publish = useCallback(async () => {
    if (!communityId || !user?.uid || submitting || anyUploading) return;
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMsg(t.createPostTitleRequired);
      return;
    }
    if (filledOptions.length < MIN_POLL_OPTIONS) {
      setErrorMsg(t.createPollMinOptionsError);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const post = await postService.createPost(communityId, user.uid, {
        type: 'poll',
        title: cleanTitle.slice(0, MAX_POST_TITLE_LENGTH),
        description: description.trim().slice(0, MAX_POST_DESCRIPTION_LENGTH),
        options: filledOptions.map((o) => ({ id: o.id, text: o.text.trim(), imageUrl: o.imageUrl })),
        durationDays,
      });
      showToastKey('createPostSuccess', 'success');
      if (isMountedRef.current) onCreated(post);
    } catch (err) {
      console.error('Failed to create poll:', err);
      if (isMountedRef.current) setErrorMsg(t.createPostError);
    } finally {
      if (isMountedRef.current) setSubmitting(false);
    }
  }, [communityId, user?.uid, submitting, anyUploading, title, description, filledOptions, durationDays, t, showToastKey, onCreated]);

  return {
    title, setTitle,
    description, setDescription,
    options,
    setOptionText,
    setOptionImage,
    clearOptionImage,
    addOption,
    removeOption,
    canAddOption: options.length < MAX_POLL_OPTIONS,
    canRemoveOption: options.length > MIN_POLL_OPTIONS,
    durationDays, setDurationDays,
    submitting,
    errorMsg,
    canPublish,
    publish,
  };
};
