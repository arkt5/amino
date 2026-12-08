/**
 * سجل Pub/Sub داخل العملية، بمفتاح قناة نصي حر (مثلاً `chat:{chatId}`،
 * `community:{id}:presence`) — لا معرفة بأي مورد أعمال هنا عمداً؛ كل وحدة
 * (دردشة، منتديات، ...) تختار مفاتيح قنواتها بنفسها عند استهلاك هذه الطبقة
 * بدفعات لاحقة. مرحلة واحدة فقط (عملية Node واحدة) — كافٍ الآن، ولا داعي
 * لطبقة نشر موزَّعة (Redis pub/sub مثلاً) قبل وجود حاجة فعلية لعدة عمليات.
 */

type Listener = (event: string, data: unknown) => void;

const channels = new Map<string, Set<Listener>>();

export interface Channel {
  subscribe(listener: Listener): () => void;
  publish(event: string, data: unknown): void;
}

export function getChannel(key: string): Channel {
  let listeners = channels.get(key);
  if (!listeners) {
    listeners = new Set();
    channels.set(key, listeners);
  }
  const set = listeners;

  return {
    subscribe(listener) {
      set.add(listener);
      return () => {
        set.delete(listener);
        if (set.size === 0) {
          channels.delete(key);
        }
      };
    },
    publish(event, data) {
      for (const listener of set) {
        listener(event, data);
      }
    },
  };
}

/** لأغراض المراقبة/الاختبار فقط — لا يُستهلك بمنطق أعمال. */
export function channelSubscriberCount(key: string): number {
  return channels.get(key)?.size ?? 0;
}
