import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { ROUTES } from '../../../core/routes/routes.ts';

interface CommunityCreateMenuSheetProps {
  isOpen: boolean;
  onClose: () => void;
  communityId: string;
}

interface CreateMenuItem {
  key: string;
  label: string;
  /** Token-based circle classes (background + icon colour). */
  tone: string;
  icon: React.ReactNode;
  /** Absent = intentionally inert (explicit product decision — see docs spec). */
  onSelect?: () => void;
}

const iconProps = {
  className: 'w-7 h-7',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

const ChatIcon: React.FC = () => (
  <svg {...iconProps}>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
  </svg>
);
const ImageIcon: React.FC = () => (
  <svg {...iconProps}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="1.8" />
    <path d="m4 18 5.5-5 4 3.5 3-2.5L21 17" />
  </svg>
);
const QuestionIcon: React.FC = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);
const PollIcon: React.FC = () => (
  <svg {...iconProps}>
    <line x1="6" y1="20" x2="6" y2="12" />
    <line x1="12" y1="20" x2="12" y2="5" />
    <line x1="18" y1="20" x2="18" y2="9" />
  </svg>
);
const BlogIcon: React.FC = () => (
  <svg {...iconProps}>
    <rect x="4" y="3.5" width="16" height="17" rx="2" />
    <line x1="8" y1="8.5" x2="16" y2="8.5" />
    <line x1="8" y1="12" x2="16" y2="12" />
    <line x1="8" y1="15.5" x2="13" y2="15.5" />
  </svg>
);
const QuizIcon: React.FC = () => (
  <svg {...iconProps}>
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <polyline points="8.5 12.5 11 15 15.5 9" />
  </svg>
);
const WikiIcon: React.FC = () => (
  <svg {...iconProps}>
    <polygon points="12 3.5 14.6 9 20.5 9.7 16.1 13.7 17.3 19.5 12 16.6 6.7 19.5 7.9 13.7 3.5 9.7 9.4 9" />
  </svg>
);
const DraftsIcon: React.FC = () => (
  <svg {...iconProps}>
    <path d="M4 14h4l1.5 2.5h5L16 14h4" />
    <path d="M6 14 8 5h8l2 9v5H6Z" />
  </svg>
);
const ITEMS_PER_PANEL = 4;

/**
 * The bar's "+" menu (design photo_6): a popover above the floating bar, not a
 * confirm modal — same precedence-of-design reasoning as AttachMenuSheet
 * (CLAUDE.md section 5). Post types are added to this list by their own
 * phase; only built (or explicitly inert) entries render, never a dead
 * placeholder nobody asked for. The bar itself stays above this overlay
 * (see CommunityBottomBar's `elevated`) and its "+" turns into the close button.
 */
export const CommunityCreateMenuSheet: React.FC<CommunityCreateMenuSheetProps> = ({
  isOpen,
  onClose,
  communityId,
}) => {
  const { t, dir } = useLocale();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const go = (to: string) => () => {
    onClose();
    navigate(to);
  };

  const items: CreateMenuItem[] = [
    {
      key: 'publicChat',
      label: t.createMenuPublicChat,
      tone: 'bg-success text-white',
      icon: <ChatIcon />,
      onSelect: go(ROUTES.COMMUNITY_CHAT_CREATE(communityId)),
    },
    {
      key: 'image',
      label: t.createMenuImage,
      tone: 'bg-danger text-white',
      icon: <ImageIcon />,
      onSelect: go(ROUTES.COMMUNITY_POST_CREATE_IMAGE(communityId)),
    },
    { key: 'quiz', label: t.createMenuQuiz, tone: 'bg-accent-light text-page', icon: <QuizIcon /> },
    {
      key: 'question',
      label: t.createMenuQuestion,
      tone: 'bg-warning text-page',
      icon: <QuestionIcon />,
      onSelect: go(ROUTES.COMMUNITY_POST_CREATE_QUESTION(communityId)),
    },
    {
      key: 'poll',
      label: t.createMenuPoll,
      tone: 'bg-badge-blue text-white',
      icon: <PollIcon />,
      onSelect: go(ROUTES.COMMUNITY_POST_CREATE_POLL(communityId)),
    },
    { key: 'wiki', label: t.createMenuWiki, tone: 'bg-gold text-page', icon: <WikiIcon /> },
    {
      key: 'blog',
      label: t.createMenuBlog,
      tone: 'bg-accent text-page',
      icon: <BlogIcon />,
      onSelect: go(ROUTES.COMMUNITY_POST_CREATE_BLOG(communityId)),
    },
    { key: 'drafts', label: t.createMenuDrafts, tone: 'bg-elevated text-white', icon: <DraftsIcon /> },
  ];

  const panels: CreateMenuItem[][] = [];
  for (let i = 0; i < items.length; i += ITEMS_PER_PANEL) {
    panels.push(items.slice(i, i + ITEMS_PER_PANEL));
  }

  return (
    <div className="fixed inset-0 z-40" dir={dir}>
      <button
        type="button"
        aria-label={t.cancel}
        className="absolute inset-0 w-full h-full bg-black/70 cursor-default border-0 p-0"
        onClick={onClose}
      />

      <div className="absolute bottom-28 inset-x-4 mx-auto max-w-md flex flex-col gap-3">
        {panels.map((panel, panelIndex) => (
          // Physical layout stays fixed regardless of locale, like the bar and drawer rail.
          <div
            key={panelIndex}
            dir="ltr"
            className="grid grid-cols-4 gap-2 bg-surface/95 border border-subtle rounded-2xl px-2 py-4 backdrop-blur-md"
          >
            {panel.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={item.onSelect}
                aria-disabled={item.onSelect ? undefined : true}
                className={`flex flex-col items-center gap-2 ${item.onSelect ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <span className={`w-14 h-14 rounded-full flex items-center justify-center ${item.tone}`}>
                  {item.icon}
                </span>
                <span className="text-[11px] font-semibold text-white text-center leading-tight" dir={dir}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
