import React from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ChevronIcon, CheckIcon, EyeIcon } from './PostIcons.tsx';

interface PostCreateHeaderProps {
  title: string;
  onBack: () => void;
  onPublish: () => void;
  canPublish: boolean;
  publishing: boolean;
}

/**
 * Shared header of every post-composing screen: back, title, preview (intentionally
 * inert by explicit product decision — no onClick), publish. Standard full-screen
 * header shape (CLAUDE.md section 5).
 */
export const PostCreateHeader: React.FC<PostCreateHeaderProps> = ({ title, onBack, onPublish, canPublish, publishing }) => {
  const { t, dir } = useLocale();

  return (
    <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center gap-2">
      <button
        type="button"
        onClick={onBack}
        aria-label={t.goBack}
        className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition-colors cursor-pointer"
      >
        <ChevronIcon direction="start" dir={dir} />
      </button>
      <h1 className="flex-1 text-base font-semibold text-white text-center truncate">{title}</h1>
      <button
        type="button"
        aria-label={t.createPreviewAria}
        className="w-9 h-9 flex items-center justify-center rounded-full text-white/70 cursor-default"
      >
        <EyeIcon />
      </button>
      <button
        type="button"
        onClick={onPublish}
        disabled={!canPublish}
        aria-label={t.createPublishAria}
        className="w-9 h-9 flex items-center justify-center rounded-full text-accent hover:bg-accent/10 transition-colors cursor-pointer disabled:text-muted disabled:cursor-not-allowed"
      >
        {publishing ? <Spinner size="sm" /> : <CheckIcon />}
      </button>
    </header>
  );
};
