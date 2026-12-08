import React, { useRef, useState } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { usePostImages } from '../hooks/usePostImages.ts';
import { MediaSourceSheet } from './MediaSourceSheet.tsx';
import { PlusIcon, CloseIcon, CameraIcon } from './PostIcons.tsx';

interface PostImagePickerProps {
  images: ReturnType<typeof usePostImages>;
  /** Show the big dashed "tap to add" box while empty (image posts). */
  showEmptyBox?: boolean;
  /** 'toolbar' = fixed bottom camera bar (image post); 'row' = an "add photos" form row (question). */
  mode?: 'toolbar' | 'row';
}

/**
 * Thumbnails + add controls for a post's images, with the camera/gallery source
 * sheet. Renders its own bottom toolbar (camera button) so every composing
 * screen gets the same add-image affordance from the reference design.
 */
export const PostImagePicker: React.FC<PostImagePickerProps> = ({ images, showEmptyBox = false, mode = 'toolbar' }) => {
  const { t } = useLocale();
  const [sourceOpen, setSourceOpen] = useState(false);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length > 0) void images.addFiles(files);
  };

  const openSheet = () => {
    if (images.canAddMore) setSourceOpen(true);
  };

  return (
    <>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFiles} />
      <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />

      {mode === 'row' && (
        <button
          type="button"
          onClick={openSheet}
          disabled={!images.canAddMore}
          className="w-full bg-surface border-y border-subtle px-4 py-4 flex items-center justify-between gap-3 text-start cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span className="text-sm font-semibold text-white">
            {images.urls.length > 0 ? `${t.createMediaCount} (${images.urls.length})` : t.createAddImagesRow}
          </span>
          <CameraIcon className="w-6 h-6 text-secondary" />
        </button>
      )}

      {(images.urls.length > 0 || images.uploading || showEmptyBox) && (
        <div className="p-4">
          {images.urls.length === 0 && !images.uploading ? (
            <button
              type="button"
              onClick={openSheet}
              className="w-full h-56 rounded-lg border-2 border-dashed border-subtle flex flex-col items-center justify-center gap-3 text-secondary cursor-pointer hover:border-accent hover:text-accent transition-colors"
            >
              <span className="w-14 h-14 rounded-full bg-elevated flex items-center justify-center">
                <PlusIcon className="w-7 h-7" />
              </span>
              <span className="px-4 py-2 rounded-lg bg-badge-blue text-white text-sm font-semibold">{t.createImageAddHint}</span>
            </button>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {images.urls.map((url, index) => (
                <div key={`${url}-${index}`} className="relative aspect-square rounded-lg overflow-hidden bg-elevated">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => images.removeAt(index)}
                    className="absolute top-1 end-1 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                  >
                    <CloseIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {Array.from({ length: images.uploadingCount }).map((_, i) => (
                <div key={`uploading-${i}`} className="aspect-square rounded-lg bg-elevated flex items-center justify-center">
                  <Spinner size="md" />
                </div>
              ))}
              {images.canAddMore && (
                <button
                  type="button"
                  onClick={openSheet}
                  className="aspect-square rounded-lg border-2 border-dashed border-subtle flex items-center justify-center text-secondary cursor-pointer hover:border-accent hover:text-accent transition-colors"
                >
                  <PlusIcon className="w-7 h-7" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {images.error && <p className="px-4 pb-2 text-sm font-semibold text-danger">{images.error}</p>}

      {mode === 'toolbar' && (
      <div className="fixed bottom-0 inset-x-0 z-20 bg-surface border-t border-subtle">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-end">
          <button
            type="button"
            onClick={openSheet}
            disabled={!images.canAddMore}
            aria-label={t.mediaSourceCamera}
            className="w-10 h-10 flex items-center justify-center rounded-full text-secondary hover:text-accent transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CameraIcon className="w-7 h-7" />
          </button>
        </div>
      </div>
      )}

      <MediaSourceSheet
        isOpen={sourceOpen}
        onClose={() => setSourceOpen(false)}
        onCamera={() => {
          setSourceOpen(false);
          cameraRef.current?.click();
        }}
        onGallery={() => {
          setSourceOpen(false);
          galleryRef.current?.click();
        }}
      />
    </>
  );
};
