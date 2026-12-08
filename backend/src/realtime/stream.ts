import type { FastifyReply, FastifyRequest } from 'fastify';

export type SseSend = (event: string, data: unknown) => void;

const HEARTBEAT_INTERVAL_MS = 25_000;

/**
 * يحوّل رد Fastify لتدفّق SSE. `reply.hijack()` ضروري — يوقف محاولة Fastify
 * إرسال رد عادي لاحقاً لأننا نكتب على reply.raw مباشرة طوال عمر الاتصال.
 *
 * إرسال الحالة الابتدائية والاشتراك بقناة (channel.ts) مسؤولية المستدعي لا
 * هذه الدالة — القناة اللحظية تبث فقط "الحالة الحيّة + تحديثاتها" (مثلاً
 * آخر ٥٠ رسالة)، وأي طلب "أقدم" يذهب لنقطة REST عادية، وفق التصميم المعتمَد
 * بالتقرير الأصلي (القسم د). عند إعادة الاتصال (EventSource يعيد المحاولة
 * تلقائياً)، العميل يطلب الحالة الكاملة من جديد بدل الاعتماد على استئناف
 * جزئي بـLast-Event-ID — أبسط ومطابق لسلوك onSnapshot الذي يستبدله.
 */
export function openSseStream(request: FastifyRequest, reply: FastifyReply): SseSend {
  reply.hijack();
  reply.raw.writeHead(200, {
    ...Object.fromEntries(
      Object.entries(reply.getHeaders()).filter(
        (entry): entry is [string, string | number | string[]] => entry[1] !== undefined,
      ),
    ),
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });
  reply.raw.write('retry: 2000\n\n');

  const send: SseSend = (event, data) => {
    reply.raw.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  // نبضة قلب دورية (تعليق SSE، لا حدث) لمنع أي وسيط (بروكسي عكسي، موازن
  // حمل) من إغلاق الاتصال لخموله — بلا هذا، اتصال هادئ لعدة دقائق (غرفة
  // دردشة بلا رسائل جديدة) قد يُقطَع صامتاً من طبقة شبكة وسيطة.
  const heartbeat = setInterval(() => {
    reply.raw.write(': ping\n\n');
  }, HEARTBEAT_INTERVAL_MS);

  request.raw.on('close', () => {
    clearInterval(heartbeat);
  });

  return send;
}
