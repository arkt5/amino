import React, { useState } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';

interface EditBioPageProps {
  bio: string;
  onBack: () => void;
  onSave: (newBio: string) => Promise<void>;
}

export const EditBioPage: React.FC<EditBioPageProps> = ({ bio, onBack, onSave }) => {
  const { t, dir } = useLocale();
  const { showToast } = useToast();
  const [bioInput, setBioInput] = useState(bio);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      setSaving(true);
      await onSave(bioInput);
      showToast(t.savedSuccess);
      onBack();
    } catch (err: unknown) {
      console.error('Failed to save bio:', err);
      setError(t.errorOccurred);
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-page text-white flex flex-col pb-16 select-none" dir={dir}>
      <header className="sticky top-0 z-30 bg-page/95 backdrop-blur-md px-4 py-3.5 border-b border-subtle flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={saving}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 text-white/90 hover:text-white transition cursor-pointer"
          aria-label={t.goBack}
        >
          <svg
            className={`w-6 h-6 stroke-[2.2] ${dir === 'rtl' ? '' : 'rotate-180'}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        <h1 className="text-base font-semibold text-white tracking-wide">
          {t.editBioTitle}
        </h1>

        <div className="w-9 h-9" />
      </header>

      <main className="max-w-md mx-auto w-full px-4 pt-4 flex-1 flex flex-col">
        <div
          className={`w-full bg-surface border border-subtle rounded-xl p-6 shadow-2xl ${
            dir === 'rtl' ? 'text-right' : 'text-left'
          }`}
        >
          <p className="text-xs text-secondary mb-4">
            {t.bioSubtitle}
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/40 rounded-xl text-xs text-red-400 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <textarea
              value={bioInput}
              onChange={(e) => setBioInput(e.target.value)}
              maxLength={500}
              rows={4}
              placeholder={t.bioPlaceholder}
              className="w-full p-3 rounded-xl bg-page border border-subtle text-white text-sm focus:outline-none focus:border-accent transition resize-none placeholder:text-secondary"
            />

            <div className="flex items-center justify-between text-xs text-secondary">
              <span>{bioInput.length}/500</span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onBack}
                disabled={saving}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-secondary hover:text-white hover:bg-white/5 transition cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-accent hover:bg-accent-hover text-page transition cursor-pointer shadow-md disabled:opacity-50 flex items-center gap-1.5"
              >
                {saving ? (
                  <>
                    <Spinner size="xs" className="border-page" />
                    <span>{t.savingChanges}</span>
                  </>
                ) : (
                  <span>{t.save}</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
