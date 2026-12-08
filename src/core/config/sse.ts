import { API_BASE_URL, refreshSession } from './api.ts';

/**
 * يستبدل onSnapshot بمستمع SSE (EventSource، withCredentials لإرسال كوكيز
 * الجلسة) بنفس شكل الاستهلاك الحالي بالهوكس: دالة اشتراك تُرجع دالة إلغاء.
 * `events` تُحدِّد أسماء أحداث SSE المطلوب الاستماع لها (كل خدمة تعرف
 * أسماء أحداثها الخاصة — 'initial' دائماً أولها). onEvent يستقبل اسم الحدث
 * وبياناته الخام (JSON)، الخدمة المستدعية تفسّرها لشكلها النهائي.
 */
export function subscribeSSE(
  path: string,
  events: string[],
  onEvent: (eventName: string, data: unknown) => void,
  onError?: (err: unknown) => void,
): () => void {
  let source: EventSource | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let consecutiveFailures = 0;
  let active = true;
  let terminalErrorReported = false;

  const removeSource = (current: EventSource) => {
    for (const { eventName, listener } of listeners) {
      current.removeEventListener(eventName, listener);
    }
    current.onopen = null;
    current.onerror = null;
    current.close();
    if (source === current) source = null;
  };

  const terminate = (err: unknown) => {
    if (terminalErrorReported) return;
    terminalErrorReported = true;
    active = false;
    if (retryTimer !== null) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    if (source) removeSource(source);
    onError?.(err);
  };

  const reconnect = async (failedSource: EventSource) => {
    const refreshed = await refreshSession();
    if (!active || source !== failedSource) return;
    if (!refreshed) {
      terminate(new Error('SSE session refresh failed'));
      return;
    }
    if (consecutiveFailures >= 5) {
      terminate(new Error('SSE reconnect attempts exhausted'));
      return;
    }

    const delay = 1000 * 2 ** consecutiveFailures;
    consecutiveFailures += 1;
    removeSource(failedSource);
    retryTimer = setTimeout(() => {
      retryTimer = null;
      if (active) createSource();
    }, delay);
  };

  const listeners = events.map((eventName) => ({
    eventName,
    listener: (event: MessageEvent<string>) => {
      try {
        onEvent(eventName, JSON.parse(event.data));
      } catch (err) {
        onError?.(err);
      }
    },
  }));

  const createSource = () => {
    if (!active) return;
    const current = new EventSource(`${API_BASE_URL}${path}`, { withCredentials: true });
    let recoveryStarted = false;
    source = current;
    for (const { eventName, listener } of listeners) {
      current.addEventListener(eventName, listener);
    }
    current.onopen = () => {
      consecutiveFailures = 0;
    };
    current.onerror = () => {
      if (!active || source !== current || recoveryStarted || current.readyState !== EventSource.CLOSED) return;
      recoveryStarted = true;
      void reconnect(current).catch((refreshError: unknown) => {
        if (active && source === current) terminate(refreshError);
      });
    };
  };

  createSource();

  return () => {
    active = false;
    if (retryTimer !== null) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    if (source) removeSource(source);
  };
}
