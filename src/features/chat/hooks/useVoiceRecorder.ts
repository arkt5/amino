import { useCallback, useEffect, useRef, useState } from 'react';

/** Vertical drag past this many px while held cancels the recording (design د's "مرّر للأسفل للحذف"). */
const CANCEL_DRAG_PX = 80;

export type VoiceRecorderErrorKey = 'chatMicPermissionDenied' | 'chatMicUnsupported';

interface UseVoiceRecorderOptions {
  onSend: (audioBlob: Blob, durationSec: number) => void | Promise<void>;
  onError: (key: VoiceRecorderErrorKey) => void;
}

const pickSupportedMimeType = (): string | null => {
  if (typeof MediaRecorder === 'undefined') return null;
  const candidates = ['audio/webm', 'audio/ogg', 'audio/mp4'];
  return candidates.find((c) => MediaRecorder.isTypeSupported(c)) || null;
};

/**
 * Press-and-hold voice recording (design د) — starts immediately on press
 * (no long-press delay, unlike useMessageGestures), tracks a vertical
 * drag-to-cancel distance while held, and stops on release.
 *
 * Window-level move/up listeners are keyed off `isPressing`, not
 * `isRecording` — `isPressing` goes true synchronously on press, before
 * `getUserMedia`'s permission prompt is even awaited. Keying off
 * `isRecording` instead would miss a release that happens *during* that
 * prompt (mouseup/touchend fires while no listener is attached yet, since
 * isRecording only flips true after the promise resolves), leaving
 * `releasedEarlyRef` never set and the recording running unbounded once
 * permission is eventually granted. `releasedEarlyRef` is exactly that
 * released-before-it-started signal, checked once startRecording resumes.
 */
export const useVoiceRecorder = ({ onSend, onError }: UseVoiceRecorderOptions) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPressing, setIsPressing] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isCancelling, setIsCancelling] = useState(false);

  const isMountedRef = useRef(true);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef(0);
  const startYRef = useRef<number | null>(null);
  const cancellingRef = useRef(false);
  const releasedEarlyRef = useRef(false);
  const isRecordingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanupStream = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    mediaRecorderRef.current = null;
    chunksRef.current = [];
    startYRef.current = null;
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      // Leaving the room mid-recording: release the mic, discard silently.
      cleanupStream();
    };
  }, [cleanupStream]);

  const startRecording = useCallback(
    async (startY: number) => {
      if (isRecordingRef.current) return;

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        onError('chatMicUnsupported');
        setIsPressing(false);
        return;
      }

      const mimeType = pickSupportedMimeType();
      if (!mimeType) {
        onError('chatMicUnsupported');
        setIsPressing(false);
        return;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        console.error('Microphone access failed:', err);
        onError('chatMicPermissionDenied');
        if (isMountedRef.current) setIsPressing(false);
        return;
      }

      if (!isMountedRef.current || releasedEarlyRef.current) {
        // Unmounted, or the user already let go while the permission prompt
        // was up — never visibly started, so just release the mic silently.
        stream.getTracks().forEach((track) => track.stop());
        if (isMountedRef.current) setIsPressing(false);
        return;
      }

      streamRef.current = stream;
      chunksRef.current = [];
      cancellingRef.current = false;
      startYRef.current = startY;

      const recorder = new MediaRecorder(stream, { mimeType });
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();

      startTimeRef.current = Date.now();
      isRecordingRef.current = true;
      setElapsedSec(0);
      setIsCancelling(false);
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        if (isMountedRef.current) setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 200);
    },
    [onError]
  );

  const updateDrag = useCallback((y: number) => {
    if (startYRef.current === null) return;
    const cancelling = y - startYRef.current > CANCEL_DRAG_PX;
    cancellingRef.current = cancelling;
    setIsCancelling(cancelling);
  }, []);

  const finishRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    isRecordingRef.current = false;
    if (!recorder || recorder.state === 'inactive') {
      cleanupStream();
      setIsRecording(false);
      return;
    }

    const wasCancelling = cancellingRef.current;
    const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const mimeType = recorder.mimeType;

    recorder.onstop = () => {
      const blob = wasCancelling ? null : new Blob(chunksRef.current, { type: mimeType });
      cleanupStream();
      if (isMountedRef.current) {
        setIsRecording(false);
        setIsCancelling(false);
      }
      if (blob && blob.size > 0) {
        void onSend(blob, durationSec);
      }
    };
    recorder.stop();
  }, [cleanupStream, onSend]);

  const handlePressStart = useCallback(
    (y: number) => {
      if (isPressing) return;
      releasedEarlyRef.current = false;
      setIsPressing(true);
      void startRecording(y);
    },
    [isPressing, startRecording]
  );

  useEffect(() => {
    if (!isPressing) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      const y = 'touches' in e ? e.touches[0]?.clientY : e.clientY;
      if (typeof y === 'number') updateDrag(y);
    };
    const handleUp = () => {
      setIsPressing(false);
      if (isRecordingRef.current) {
        finishRecording();
      } else {
        // Still awaiting getUserMedia — let startRecording know to abort
        // silently once it resolves, instead of starting an unstoppable
        // recording.
        releasedEarlyRef.current = true;
      }
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleUp);
    window.addEventListener('touchcancel', handleUp);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
      window.removeEventListener('touchcancel', handleUp);
    };
  }, [isPressing, updateDrag, finishRecording]);

  return {
    isRecording,
    elapsedSec,
    isCancelling,
    handlers: {
      onMouseDown: (e: React.MouseEvent) => {
        e.preventDefault();
        handlePressStart(e.clientY);
      },
      onTouchStart: (e: React.TouchEvent) => {
        // Suppresses the synthetic compatibility mousedown/mouseup/click
        // events touch browsers dispatch after a touch sequence — without
        // this, that synthetic mousedown re-triggers handlePressStart right
        // after the real recording already finished on touchend.
        e.preventDefault();
        const touch = e.touches[0];
        if (touch) handlePressStart(touch.clientY);
      },
    },
  };
};
