import React from 'react';
import { SearchResultItem } from '../types/search.types.ts';
import { useLocale } from '../../../core/context/LocaleContext.tsx';

interface SearchResultCardProps {
  item: SearchResultItem;
  onClick?: (item: SearchResultItem) => void;
}

export const SearchResultCard: React.FC<SearchResultCardProps> = ({ item, onClick }) => {
  const { dir } = useLocale();

  return (
    <div
      onClick={() => onClick && onClick(item)}
      className="w-full flex items-center justify-between py-3 px-3 hover:bg-surface/60 transition-colors cursor-pointer rounded-xl group border border-transparent hover:border-subtle"
    >
      {/* Text Info Section (Right in RTL, Left in LTR) */}
      <div className={`flex-1 min-w-0 ${dir === 'rtl' ? 'pl-4 text-right' : 'pr-4 text-left'}`}>
        {/* Title */}
        <h3 className="text-base font-semibold text-white tracking-wide truncate group-hover:text-accent transition-colors">
          {item.title}
        </h3>

        {/* Subtitle (Amino ID / @handle) in rounded pill matching screenshot */}
        <div className="mt-1.5 inline-flex items-center">
          <span
            className="px-2.5 py-0.5 rounded-full bg-elevated border border-subtle text-xs text-secondary font-mono"
            dir="ltr"
          >
            {item.subtitle}
          </span>
        </div>

        {/* Extra Info (e.g. 178 أعضاء | العربية) */}
        {item.extraInfo && (
          <div className="text-xs text-secondary font-semibold mt-1.5">
            {item.extraInfo}
          </div>
        )}

        {/* Description snippet if any */}
        {item.description && (
          <p className="text-xs text-secondary mt-1 line-clamp-1 leading-relaxed font-normal">
            {item.description}
          </p>
        )}
      </div>

      {/* Media / Card Visual Block (Left in RTL, Right in LTR) */}
      <div className="shrink-0">
        {item.type === 'community' ? (
          <div
            className="w-20 h-28 rounded-xl overflow-hidden shadow-lg relative flex flex-col justify-end p-2 border border-subtle"
            style={{
              background: item.bgColor || 'linear-gradient(180deg, #183359 0%, #0d1e38 100%)',
            }}
          >
            {item.photoURL ? (
              <img
                src={item.photoURL}
                alt={item.title}
                className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
              />
            ) : null}

            {/* Subtle dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

            {/* Corner Badge */}
            {item.badgeColor && (
              <div
                className="absolute top-1.5 right-1.5 w-4 h-4 rounded-md border shadow-xs"
                style={{
                  backgroundColor: item.badgeColor,
                  borderColor: item.badgeBorder || 'rgba(255,255,255,0.4)',
                }}
              />
            )}

            {/* Card mini text at bottom */}
            <span className="relative z-10 text-[10px] font-semibold text-white/90 truncate drop-shadow-md">
              {item.title}
            </span>
          </div>
        ) : (
          /* User Avatar Block */
          <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-[#00f0d4] to-[#008ff0] shadow-md">
            <div className="w-full h-full rounded-full overflow-hidden bg-surface flex items-center justify-center">
              {item.photoURL ? (
                <img
                  src={item.photoURL}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-lg font-semibold text-white/80">
                  {item.title.slice(0, 1).toUpperCase()}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
