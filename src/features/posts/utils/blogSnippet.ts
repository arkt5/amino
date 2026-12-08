import { BlogBlock } from '../types/post.types.ts';

/** First non-empty paragraph's plain text (for feed cards), capped. */
export const blogSnippet = (blocks: BlogBlock[], maxChars = 160): string => {
  for (const block of blocks) {
    if (block.kind !== 'paragraph') continue;
    const text = block.spans.map((s) => s.text).join('').trim();
    if (text) return text.length > maxChars ? `${text.slice(0, maxChars)}…` : text;
  }
  return '';
};
