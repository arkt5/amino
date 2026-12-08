import React, { useEffect, useRef, useState } from 'react';

export const formatDuration = (totalSec: number): string => {
  const sec = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

interface VoiceMessageBubbleProps {
  audioUrl: string;
  durationSec: number;
  isOwn: boolean;
  isPlaying: boolean;
  onTogglePlay: () => void;
  /** Called when playback finishes on its own (not via onTogglePlay) — lets the parent clear its `isPlaying` state so the icon/button don't get stuck showing "playing" at 0:00. */
  onPlaybackEnded?: () => void;
}

/** Voice message playback (design هـ) — play/pause, progress bar, duration. Only one bubble plays at a time, coordinated by the parent via isPlaying/onTogglePlay (see ChatRoomPage's playingMessageId). */
export const VoiceMessageBubble: React.FC<VoiceMessageBubbleProps> = ({ audioUrl, durationSec, isOwn, isPlaying, onTogglePlay, onPlaybackEnded }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [progress, setProgress] = useState(0);

  // The `ended` listener below is attached once (empty deps, see that effect)
  // but must always call the LATEST onPlaybackEnded — a ref sidesteps
  // resubscribing the audio element's listeners on every parent re-render.
  const onPlaybackEndedRef = useRef(onPlaybackEnded);
  useEffect(() => {
    onPlaybackEndedRef.current = onPlaybackEnded;
  }, [onPlaybackEnded]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setElapsedSec(audio.currentTime);
      setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
    };
    const onEnded = () => {
      setElapsedSec(0);
      setProgress(0);
      onPlaybackEndedRef.current?.();
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const displaySec = progress > 0 ? elapsedSec : durationSec;

  return (
    <div className="flex items-center gap-2.5 min-w-[140px]">
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- voice message, no captions concept */}
      <audio ref={audioRef} src={audioUrl} preload="metadata" />
      <button
        type="button"
        onClick={onTogglePlay}
        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${isOwn ? 'bg-page/15' : 'bg-accent/15'}`}
      >
        {isPlaying ? (
          <svg className={`w-3 h-3 ${isOwn ? 'text-page' : 'text-accent'}`} viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg className={`w-3 h-3 ${isOwn ? 'text-page' : 'text-accent'}`} viewBox="0 0 24 24" fill="currentColor">
            <polygon points="6 3 20 12 6 21" />
          </svg>
        )}
      </button>
      <div className={`flex-1 h-[2.5px] rounded-full relative ${isOwn ? 'bg-page/25' : 'bg-secondary/35'}`}>
        <div
          className={`absolute inset-y-0 start-0 rounded-full ${isOwn ? 'bg-page' : 'bg-accent'}`}
          style={{ width: `${Math.min(Math.round(progress * 100), 100)}%` }}
        />
      </div>
      <span className={`text-[10.5px] shrink-0 ${isOwn ? 'text-page/70' : 'text-secondary'}`}>{formatDuration(displaySec)}</span>
    </div>
  );
};
