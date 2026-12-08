import React from 'react';

type IconProps = { className?: string; filled?: boolean };

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export const HeartIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', filled }) => (
  <svg className={className} {...base} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.6 4.5 6.9 4.5c2 0 3.5 1.1 5.1 3 1.6-1.9 3.1-3 5.1-3 3.3 0 5.3 3.1 4.1 6.6-1.7 4.8-9.2 9.4-9.2 9.4Z" />
  </svg>
);

export const CommentIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} {...base}>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
    <line x1="8.5" y1="12" x2="8.6" y2="12" />
    <line x1="12" y1="12" x2="12.1" y2="12" />
    <line x1="15.5" y1="12" x2="15.6" y2="12" />
  </svg>
);

export const ShareIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} {...base}>
    <circle cx="18" cy="5" r="2.6" />
    <circle cx="6" cy="12" r="2.6" />
    <circle cx="18" cy="19" r="2.6" />
    <line x1="8.3" y1="10.8" x2="15.7" y2="6.2" />
    <line x1="8.3" y1="13.2" x2="15.7" y2="17.8" />
  </svg>
);

export const DotsIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <circle cx="5" cy="12" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="19" cy="12" r="1.8" />
  </svg>
);

export const BookmarkIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', filled }) => (
  <svg className={className} {...base} fill={filled ? 'currentColor' : 'none'}>
    <path d="M6 3.5h12v17l-6-4.2-6 4.2Z" />
  </svg>
);

export const ChevronIcon: React.FC<IconProps & { direction: 'start' | 'end'; dir: 'rtl' | 'ltr' }> = ({
  className = 'w-6 h-6',
  direction,
  dir,
}) => {
  // "start" points toward the reading-start edge (back), "end" toward the end edge.
  const pointsRight = (direction === 'end') === (dir === 'ltr');
  return (
    <svg className={className} {...base} strokeWidth={2.4}>
      {pointsRight ? <polyline points="9 6 15 12 9 18" /> : <polyline points="15 6 9 12 15 18" />}
    </svg>
  );
};

export const CheckIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} {...base} strokeWidth={2.6}>
    <polyline points="4 12.5 9.5 18 20 6.5" />
  </svg>
);

export const EyeIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} {...base}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const CameraIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} {...base}>
    <path d="M4 8h3l1.5-2.5h7L17 8h3v11H4Z" />
    <circle cx="12" cy="13" r="3.4" />
  </svg>
);

export const ImageIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} {...base}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="1.8" />
    <path d="m4 18 5.5-5 4 3.5 3-2.5L21 17" />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} {...base}>
    <polyline points="4 7 20 7" />
    <path d="M9 7V4h6v3" />
    <path d="M6 7l1 13h10l1-13" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} {...base} strokeWidth={2.6}>
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="18" y1="6" x2="6" y2="18" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} {...base} strokeWidth={2.8}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
