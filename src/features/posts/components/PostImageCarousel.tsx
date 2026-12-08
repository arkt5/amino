import React, { useState } from 'react';

interface PostImageCarouselProps {
  urls: string[];
  alt: string;
}

/** Swipeable image strip with position dots (dots only when there is more than one image). */
export const PostImageCarousel: React.FC<PostImageCarouselProps> = ({ urls, alt }) => {
  const [index, setIndex] = useState(0);

  return (
    <div className="w-full">
      <div
        dir="ltr"
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar bg-page"
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.clientWidth > 0) setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {urls.map((url, i) => (
          <img
            key={`${url}-${i}`}
            src={url}
            alt={alt}
            loading={i === 0 ? 'eager' : 'lazy'}
            className="w-full shrink-0 snap-center object-contain max-h-[70dvh]"
          />
        ))}
      </div>
      {urls.length > 1 && (
        <div className="flex items-center justify-center gap-2 py-3" dir="ltr">
          {urls.map((_, i) => (
            <span
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${i === index ? 'bg-accent' : 'bg-subtle'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
