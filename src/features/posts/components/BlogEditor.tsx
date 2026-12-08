import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { Spinner } from '../../../core/components/Spinner.tsx';
import { ImageIcon } from './PostIcons.tsx';

type Align = 'left' | 'center' | 'right';
const ALIGN_ORDER: Align[] = ['left', 'center', 'right'];
const ALIGN_COMMAND: Record<Align, string> = { left: 'justifyLeft', center: 'justifyCenter', right: 'justifyRight' };

interface BlogEditorProps {
  editorRef: React.RefObject<HTMLDivElement | null>;
  placeholder: string;
  onContentChange: (hasContent: boolean) => void;
  /** Uploads a picked image; resolves its https URL, or null on failure. */
  onPickImage: (file: File) => Promise<string | null>;
  uploadingImage: boolean;
}

const AlignGlyph: React.FC<{ align: Align }> = ({ align }) => {
  const x2 = { left: [4, 20, 4, 14], center: [4, 20, 7, 17], right: [4, 20, 10, 20] }[align];
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <line x1={x2[0]} y1="6" x2={x2[1]} y2="6" />
      <line x1={x2[2]} y1="11" x2={x2[3]} y2="11" />
      <line x1={x2[0]} y1="16" x2={x2[1]} y2="16" />
      <line x1={x2[2]} y1="21" x2={x2[3]} y2="21" />
    </svg>
  );
};

/**
 * Inline rich-text editor: a contenteditable with a small toolbar (alignment, italic,
 * bold, image). Editing uses the browser's execCommand; the DOM it produces is only
 * ever read by parseBlogEditor at publish time, which extracts the safe structured
 * model. Pastes are forced to plain text and drops are blocked so foreign markup
 * never enters the editor in the first place.
 */
export const BlogEditor: React.FC<BlogEditorProps> = ({
  editorRef,
  placeholder,
  onContentChange,
  onPickImage,
  uploadingImage,
}) => {
  const { t } = useLocale();
  const [isEmpty, setIsEmpty] = useState(true);
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [align, setAlign] = useState<Align>('left');
  const fileRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);

  const refreshState = useCallback(() => {
    const root = editorRef.current;
    if (!root) return;
    const empty = (root.textContent ?? '').trim() === '' && !root.querySelector('[data-blog-image]');
    setIsEmpty(empty);
    onContentChange(!empty);
  }, [editorRef, onContentChange]);

  // Track the caret (for toolbar state + image insertion point) while it is inside the editor.
  useEffect(() => {
    const onSelectionChange = () => {
      const root = editorRef.current;
      const sel = window.getSelection();
      if (!root || !sel || sel.rangeCount === 0 || !root.contains(sel.anchorNode)) return;
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
      setBold(document.queryCommandState('bold'));
      setItalic(document.queryCommandState('italic'));
      setAlign(
        document.queryCommandState('justifyCenter') ? 'center' : document.queryCommandState('justifyRight') ? 'right' : 'left'
      );
    };
    document.addEventListener('selectionchange', onSelectionChange);
    return () => document.removeEventListener('selectionchange', onSelectionChange);
  }, [editorRef]);

  const exec = (command: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false);
    refreshState();
  };

  const cycleAlign = () => {
    const next = ALIGN_ORDER[(ALIGN_ORDER.indexOf(align) + 1) % ALIGN_ORDER.length];
    setAlign(next);
    exec(ALIGN_COMMAND[next]);
  };

  const insertImage = async (file: File) => {
    const url = await onPickImage(file);
    const root = editorRef.current;
    if (!url || !root) return;

    const block = document.createElement('div');
    block.dataset.blogImage = '1';
    block.contentEditable = 'false';
    block.className = 'my-2';
    const img = document.createElement('img');
    img.src = url;
    img.alt = '';
    img.className = 'w-full rounded-lg';
    block.appendChild(img);

    const spacer = document.createElement('div');
    spacer.appendChild(document.createElement('br'));

    // Insert after the top-level block holding the caret (or at the end).
    let anchor: Node | null = savedRangeRef.current?.startContainer ?? null;
    while (anchor && anchor.parentNode !== root) anchor = anchor.parentNode;
    const before = anchor ? anchor.nextSibling : null;
    root.insertBefore(block, before);
    root.insertBefore(spacer, before);
    refreshState();
  };

  const keepSelection = (e: React.MouseEvent) => e.preventDefault();

  const toolbarBtn = (active: boolean) =>
    `w-10 h-10 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
      active ? 'bg-accent text-page' : 'text-white hover:bg-white/10'
    }`;

  return (
    <div className="flex flex-col flex-1">
      <div className="sticky top-[61px] z-20 bg-elevated border-b border-subtle px-4 py-1.5 flex items-center gap-1" dir="ltr">
        <button type="button" onMouseDown={keepSelection} onClick={cycleAlign} aria-label={t.blogToolbarAlignAria} className={toolbarBtn(false)}>
          <AlignGlyph align={align} />
        </button>
        <button type="button" onMouseDown={keepSelection} onClick={() => exec('italic')} aria-label={t.blogToolbarItalicAria} className={toolbarBtn(italic)}>
          <span className="text-lg italic font-serif">I</span>
        </button>
        <button type="button" onMouseDown={keepSelection} onClick={() => exec('bold')} aria-label={t.blogToolbarBoldAria} className={toolbarBtn(bold)}>
          <span className="text-lg font-black font-serif">B</span>
        </button>
        <button
          type="button"
          onMouseDown={keepSelection}
          onClick={() => fileRef.current?.click()}
          disabled={uploadingImage}
          aria-label={t.blogToolbarImageAria}
          className={`${toolbarBtn(false)} disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          {uploadingImage ? <Spinner size="sm" /> : <ImageIcon className="w-5 h-5" />}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void insertImage(file);
          }}
        />
      </div>

      <div className="relative flex-1 bg-surface">
        {isEmpty && (
          <span className="pointer-events-none absolute top-4 inset-x-4 text-base text-muted" aria-hidden="true">
            {placeholder}
          </span>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          dir="auto"
          spellCheck
          onFocus={() => document.execCommand('styleWithCSS', false, 'false')}
          onInput={refreshState}
          onPaste={(e) => {
            e.preventDefault();
            const text = e.clipboardData.getData('text/plain');
            if (text) document.execCommand('insertText', false, text);
          }}
          onDrop={(e) => e.preventDefault()}
          className="min-h-[55dvh] px-4 py-4 text-base text-white outline-none whitespace-pre-wrap break-words"
        />
      </div>
    </div>
  );
};
