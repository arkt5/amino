import { BlogAlign, BlogBlock, BlogSpan, MAX_BLOG_SPAN_LENGTH } from '../types/post.types.ts';

const BLOCK_TAGS = new Set(['DIV', 'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'UL', 'OL', 'BLOCKQUOTE']);
const ALLOWED_IMAGE_URL = /^https:\/\//;

interface FormatCtx {
  align?: BlogAlign;
  bold: boolean;
  italic: boolean;
}

const alignOf = (el: HTMLElement): BlogAlign | undefined => {
  const value = (el.style.textAlign || el.getAttribute('align') || '').toLowerCase();
  return value === 'left' || value === 'center' || value === 'right' ? value : undefined;
};

const isBold = (el: HTMLElement): boolean => {
  if (el.tagName === 'B' || el.tagName === 'STRONG') return true;
  const weight = el.style.fontWeight;
  return weight === 'bold' || (weight !== '' && Number(weight) >= 600);
};

const isItalic = (el: HTMLElement): boolean =>
  el.tagName === 'I' || el.tagName === 'EM' || el.style.fontStyle === 'italic';

/**
 * Turns the contenteditable's DOM into the structured blog model. The DOM is
 * NEVER stored or re-rendered as HTML: only text, bold/italic, paragraph
 * alignment and images (https URLs only) survive this walk, so whatever the
 * browser's editor (or a hostile paste) put in the DOM cannot reach storage.
 * Block boundaries follow Chrome/Firefox editing behaviour: Enter makes a
 * block element, Shift+Enter a <br>, a blank line is `<div><br></div>`.
 */
export const parseBlogEditor = (root: HTMLElement): BlogBlock[] => {
  const blocks: BlogBlock[] = [];
  let spans: BlogSpan[] = [];
  let paragraphAlign: BlogAlign | undefined;

  const flush = (force = false) => {
    if (spans.length > 0 || force) blocks.push({ kind: 'paragraph', align: paragraphAlign, spans });
    spans = [];
    paragraphAlign = undefined;
  };

  const pushText = (raw: string, ctx: FormatCtx) => {
    const text = raw.replace(/ /g, ' ').replace(/[\r\n]+/g, ' ');
    if (!text) return;
    if (spans.length === 0) paragraphAlign = ctx.align;
    const last = spans[spans.length - 1];
    if (last && Boolean(last.bold) === ctx.bold && Boolean(last.italic) === ctx.italic) {
      last.text += text;
    } else {
      spans.push({ text, bold: ctx.bold || undefined, italic: ctx.italic || undefined });
    }
  };

  const walk = (node: Node, ctx: FormatCtx) => {
    if (node.nodeType === Node.TEXT_NODE) {
      pushText(node.textContent ?? '', ctx);
      return;
    }
    if (!(node instanceof HTMLElement)) return;

    if (node.dataset.blogImage !== undefined) {
      flush();
      const src = node.querySelector('img')?.getAttribute('src') ?? '';
      if (ALLOWED_IMAGE_URL.test(src)) blocks.push({ kind: 'image', url: src });
      return;
    }
    if (node.tagName === 'BR') {
      flush(spans.length === 0);
      return;
    }
    if (BLOCK_TAGS.has(node.tagName)) {
      flush();
      const blockCtx = { ...ctx, align: alignOf(node) ?? ctx.align };
      node.childNodes.forEach((child) => walk(child, blockCtx));
      flush();
      return;
    }
    // Inline element: carry formatting down, ignore everything else about it.
    const inlineCtx = { ...ctx, bold: ctx.bold || isBold(node), italic: ctx.italic || isItalic(node) };
    node.childNodes.forEach((child) => walk(child, inlineCtx));
  };

  root.childNodes.forEach((child) => walk(child, { bold: false, italic: false }));
  flush();

  // Split over-long spans (storage cap), drop leading/trailing blank paragraphs, collapse blank runs.
  const isBlank = (b: BlogBlock) => b.kind === 'paragraph' && b.spans.length === 0;
  const normalised: BlogBlock[] = [];
  for (const block of blocks) {
    if (block.kind === 'paragraph') {
      const capped: BlogSpan[] = block.spans.flatMap((span) => {
        const pieces: BlogSpan[] = [];
        for (let i = 0; i < span.text.length; i += MAX_BLOG_SPAN_LENGTH) {
          pieces.push({ ...span, text: span.text.slice(i, i + MAX_BLOG_SPAN_LENGTH) });
        }
        return pieces;
      });
      const next: BlogBlock = { ...block, spans: capped };
      if (isBlank(next) && normalised.length > 0 && isBlank(normalised[normalised.length - 1])) continue;
      normalised.push(next);
    } else {
      normalised.push(block);
    }
  }
  while (normalised.length > 0 && isBlank(normalised[0])) normalised.shift();
  while (normalised.length > 0 && isBlank(normalised[normalised.length - 1])) normalised.pop();
  return normalised;
};
