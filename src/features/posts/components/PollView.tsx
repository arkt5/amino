import React, { useState } from 'react';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { PostEntity } from '../types/post.types.ts';
import { formatTimeLeft } from './postFormat.ts';
import { CheckIcon } from './PostIcons.tsx';

interface PollViewProps {
  post: PostEntity;
  myVoteOptionId?: string;
  /** Whether a tap on an option may cast a vote (member, not yet voted, poll open). */
  canVote: boolean;
  onVote: (optionId: string) => void;
}

/**
 * A poll's options, results and footer (design photo_20/photo_22). Results show
 * once the viewer has voted, the poll has closed, or they tap "show results".
 * Everything shown comes from the post's own counters — no extra read.
 */
export const PollView: React.FC<PollViewProps> = ({ post, myVoteOptionId, canVote, onVote }) => {
  const { t, locale } = useLocale();
  const [resultsToggled, setResultsToggled] = useState(false);

  const timeLeft = post.endsAt !== undefined ? formatTimeLeft(post.endsAt, locale) : null;
  const closed = timeLeft === null;
  const showResults = resultsToggled || closed || Boolean(myVoteOptionId);

  return (
    <div className="bg-page/40 px-4 py-4 flex flex-col gap-3">
      {post.options.map((option) => {
        const votes = post.optionVotes[option.id] ?? 0;
        const percent = post.votesTotal > 0 ? Math.round((votes / post.votesTotal) * 100) : 0;
        const isMine = myVoteOptionId === option.id;

        return (
          <button
            key={option.id}
            type="button"
            disabled={!canVote}
            onClick={() => onVote(option.id)}
            className={`relative w-full overflow-hidden rounded-xl border-b-4 text-start flex items-center gap-3 px-4 py-3.5 transition-colors ${
              canVote ? 'cursor-pointer active:translate-y-px' : 'cursor-default'
            } ${isMine ? 'bg-accent text-page border-accent-active' : 'bg-badge-blue text-white border-elevated'}`}
          >
            {showResults && (
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 start-0 ${isMine ? 'bg-page/25' : 'bg-white/20'}`}
                style={{ width: `${percent}%` }}
              />
            )}
            {option.imageUrl && (
              <img src={option.imageUrl} alt="" className="relative w-10 h-10 rounded-lg object-cover shrink-0" />
            )}
            <span className="relative flex-1 min-w-0 text-sm font-bold break-words">{option.text}</span>
            {showResults && (
              <span className="relative shrink-0 flex items-center gap-1.5 text-sm font-extrabold">
                {isMine && <CheckIcon className="w-4 h-4" />}
                {percent}%
              </span>
            )}
          </button>
        );
      })}

      <div className="flex items-center justify-between gap-3 text-xs font-semibold text-secondary">
        <span>
          {post.votesTotal} {t.pollVotesWord} • {closed ? t.pollClosed : `${timeLeft} ${t.pollRemainingSuffix}`}
        </span>
        {!myVoteOptionId && !closed && (
          <button
            type="button"
            onClick={() => setResultsToggled((v) => !v)}
            className="px-3 py-1 rounded-lg border border-subtle text-white cursor-pointer hover:bg-white/5"
          >
            {resultsToggled ? t.pollHideResults : t.pollShowResults}
          </button>
        )}
      </div>
    </div>
  );
};
