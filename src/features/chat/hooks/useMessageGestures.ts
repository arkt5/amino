import { useCallback, useEffect, useRef, useState } from 'react';

interface MessageGesturesOptions {
  onLongPress: () => void;
  onSwipeReply: () => void;
  /** Current UI direction — the swipe's "reply" direction mirrors with it. */
  dir: 'rtl' | 'ltr';
  longPressDelay?: number;
}

/**
 * One combined recognizer for a message bubble's two pointer gestures —
 * long-press (opens the actions sheet) and horizontal swipe (reveals the
 * reply icon, design ب/ج). They share the same pointer stream and must
 * coordinate: a horizontal drag cancels the pending long-press, a vertical
 * drag (normal scrolling) cancels both and is left alone entirely. Two
 * independent hooks reading the same events couldn't make that call without
 * duplicating the same start/move state anyway, so this is one hook, not a
 * composition of two.
 *
 * Swipe direction follows the reading direction, reversed — same as
 * WhatsApp/Telegram Arabic: RTL drags left to reply, LTR drags right,
 * mirrored. `offsetX` is only ever nonzero in that one valid direction; a
 * drag the wrong way is clamped to 0 (no visual movement, no activation).
 */
export const useMessageGestures = ({ onLongPress, onSwipeReply, dir, longPressDelay = 500 }: MessageGesturesOptions) => {
  const [offsetX, setOffsetX] = useState(0);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const modeRef = useRef<'idle' | 'pending' | 'swipe' | 'scroll'>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const AXIS_LOCK_PX = 8;
  const ACTIVATE_PX = 56;
  const MAX_OFFSET_PX = 72;

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // A message bubble can unmount mid-press (e.g. the message it's showing
  // gets deleted, in real time, from another session) while this timer is
  // still pending — without this, it would fire ~500ms later against a
  // stale onLongPress closure for a message no longer in the room.
  useEffect(() => clearTimer, []);

  const reset = useCallback(() => {
    clearTimer();
    modeRef.current = 'idle';
    startRef.current = null;
    setOffsetX(0);
  }, []);

  const start = useCallback(
    (x: number, y: number) => {
      startRef.current = { x, y };
      modeRef.current = 'pending';
      clearTimer();
      timerRef.current = setTimeout(() => {
        if (modeRef.current === 'pending') {
          modeRef.current = 'idle';
          startRef.current = null;
          onLongPress();
        }
      }, longPressDelay);
    },
    [longPressDelay, onLongPress]
  );

  const move = useCallback(
    (x: number, y: number) => {
      const startPos = startRef.current;
      if (!startPos || modeRef.current === 'idle' || modeRef.current === 'scroll') return;

      const dx = x - startPos.x;
      const dy = y - startPos.y;

      if (modeRef.current === 'pending') {
        if (Math.abs(dy) > AXIS_LOCK_PX && Math.abs(dy) >= Math.abs(dx)) {
          modeRef.current = 'scroll';
          clearTimer();
          return;
        }
        if (Math.abs(dx) > AXIS_LOCK_PX) {
          modeRef.current = 'swipe';
          clearTimer();
        } else {
          return;
        }
      }

      // Forward = magnitude of movement in the one valid "reply" direction
      // (left for RTL, right for LTR); movement the other way clamps to 0.
      const forward = Math.min(Math.max(0, dir === 'rtl' ? -dx : dx), MAX_OFFSET_PX);
      setOffsetX(dir === 'rtl' ? -forward : forward);
    },
    [dir]
  );

  const end = useCallback(() => {
    if (modeRef.current === 'swipe' && Math.abs(offsetX) >= ACTIVATE_PX) {
      onSwipeReply();
    }
    reset();
  }, [offsetX, onSwipeReply, reset]);

  return {
    offsetX,
    isRevealing: modeRef.current === 'swipe' && Math.abs(offsetX) > 0,
    handlers: {
      onMouseDown: (e: React.MouseEvent) => start(e.clientX, e.clientY),
      onMouseMove: (e: React.MouseEvent) => move(e.clientX, e.clientY),
      onMouseUp: end,
      onMouseLeave: reset,
      onTouchStart: (e: React.TouchEvent) => {
        const touch = e.touches[0];
        if (touch) start(touch.clientX, touch.clientY);
      },
      onTouchMove: (e: React.TouchEvent) => {
        const touch = e.touches[0];
        if (touch) move(touch.clientX, touch.clientY);
      },
      onTouchEnd: end,
      onTouchCancel: reset,
      onContextMenu: (e: React.MouseEvent) => {
        // The custom long-press menu replaces the native context menu/callout.
        e.preventDefault();
      },
    },
  };
};
