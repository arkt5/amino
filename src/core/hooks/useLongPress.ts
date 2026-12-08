import { useCallback, useEffect, useRef } from 'react';

interface UseLongPressOptions {
  onLongPress: () => void;
  /**
   * A plain tap (no long-press) — routed through this hook's own `onClick`
   * handler, not the caller's directly, so a long-press that just fired can
   * suppress the click event immediately following it on release (every
   * mouseup/touchend after a long-press still fires a native click).
   */
  onClick?: () => void;
  delay?: number;
}

/**
 * Minimal press-and-hold recognizer — a timer that fires `onLongPress` if
 * the pointer/touch hasn't moved past a small threshold or been released
 * first. Deliberately NOT shared with `useMessageGestures` (message bubbles'
 * long-press + horizontal swipe-to-reply recognizer, see CLAUDE.md decision
 * #15) — that hook's swipe-reply state has no meaning for a plain list row,
 * and forcing this into it would pull in axis-lock/offset logic this never
 * needs. This is the small, genuinely-shared primitive underneath it.
 */
export const useLongPress = ({ onLongPress, onClick, delay = 500 }: UseLongPressOptions) => {
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressFiredRef = useRef(false);

  const MOVE_CANCEL_PX = 10;

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const start = useCallback(
    (x: number, y: number) => {
      startRef.current = { x, y };
      clearTimer();
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        longPressFiredRef.current = true;
        onLongPress();
      }, delay);
    },
    [delay, onLongPress]
  );

  const move = useCallback((x: number, y: number) => {
    const startPos = startRef.current;
    if (!startPos) return;
    if (Math.abs(x - startPos.x) > MOVE_CANCEL_PX || Math.abs(y - startPos.y) > MOVE_CANCEL_PX) {
      clearTimer();
    }
  }, []);

  const cancel = useCallback(() => {
    clearTimer();
    startRef.current = null;
  }, []);

  // The click that fires right after a long-press's mouseup/touchend is
  // swallowed here instead of reaching the caller's own onClick.
  const handleClick = useCallback(() => {
    if (longPressFiredRef.current) {
      longPressFiredRef.current = false;
      return;
    }
    onClick?.();
  }, [onClick]);

  return {
    handlers: {
      onClick: handleClick,
      onMouseDown: (e: React.MouseEvent) => start(e.clientX, e.clientY),
      onMouseMove: (e: React.MouseEvent) => move(e.clientX, e.clientY),
      onMouseUp: cancel,
      onMouseLeave: cancel,
      onTouchStart: (e: React.TouchEvent) => {
        const touch = e.touches[0];
        if (touch) start(touch.clientX, touch.clientY);
      },
      onTouchMove: (e: React.TouchEvent) => {
        const touch = e.touches[0];
        if (touch) move(touch.clientX, touch.clientY);
      },
      onTouchEnd: cancel,
      onTouchCancel: cancel,
      onContextMenu: (e: React.MouseEvent) => {
        // The custom long-press menu replaces the native context menu/callout.
        e.preventDefault();
      },
    },
  };
};
