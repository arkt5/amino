import React from 'react';
import { BlogAlign, BlogBlock } from '../types/post.types.ts';

const ALIGN_CLASS: Record<BlogAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

/** Renders the structured blog model. React elements only — no HTML injection path exists. */
export const BlogRenderer: React.FC<{ blocks: BlogBlock[] }> = ({ blocks }) => (
  <div className="flex flex-col gap-3 text-base leading-relaxed text-white" dir="auto">
    {blocks.map((block, index) => {
      if (block.kind === 'image') {
        return <img key={index} src={block.url} alt="" loading="lazy" className="w-full rounded-lg object-contain" />;
      }
      if (block.spans.length === 0) return <div key={index} className="h-4" aria-hidden="true" />;
      return (
        <p key={index} className={`whitespace-pre-wrap break-words ${block.align ? ALIGN_CLASS[block.align] : ''}`}>
          {block.spans.map((span, i) => (
            <span key={i} className={`${span.bold ? 'font-extrabold' : ''} ${span.italic ? 'italic' : ''}`}>
              {span.text}
            </span>
          ))}
        </p>
      );
    })}
  </div>
);
