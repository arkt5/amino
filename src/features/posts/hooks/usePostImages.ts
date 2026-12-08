import { useState, useCallback, useRef, useEffect } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { mediaService, MediaValidationError } from '../../../core/services/mediaService.ts';

/**
 * The uploaded images of a post being composed (image / question posts). Uploads go
 * through mediaService (the single upload chokepoint) into the `post_images` folder;
 * the size/type limits are validated there and by the Cloudinary upload preset.
 * Files are uploaded in parallel and kept in the order they were picked.
 */
export const usePostImages = (maxImages: number) => {
  const { t } = useLocale();

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [urls, setUrls] = useState<string[]>([]);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const addFiles = useCallback(
    async (files: File[]) => {
      const room = maxImages - urls.length - uploadingCount;
      const accepted = files.slice(0, Math.max(0, room));
      if (files.length > accepted.length) setError(t.createImagesLimit);
      else setError(null);
      if (accepted.length === 0) return;

      setUploadingCount((n) => n + accepted.length);
      const results = await Promise.allSettled(accepted.map((file) => mediaService.uploadImage(file, 'post_images')));
      if (!isMountedRef.current) return;

      const uploaded: string[] = [];
      let failure: string | null = null;
      for (const result of results) {
        if (result.status === 'fulfilled') {
          uploaded.push(result.value);
        } else {
          console.error('Post image upload failed:', result.reason);
          failure =
            result.reason instanceof MediaValidationError ? t[result.reason.translationKey] : t.avatarUploadError;
        }
      }
      setUrls((prev) => [...prev, ...uploaded]);
      setUploadingCount((n) => n - accepted.length);
      if (failure) setError(failure);
    },
    [maxImages, urls.length, uploadingCount, t]
  );

  const removeAt = useCallback((index: number) => {
    setUrls((prev) => prev.filter((_, i) => i !== index));
  }, []);

  return {
    urls,
    uploading: uploadingCount > 0,
    uploadingCount,
    error,
    setError,
    addFiles,
    removeAt,
    canAddMore: urls.length + uploadingCount < maxImages,
  };
};
