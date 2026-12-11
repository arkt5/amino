import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import Fastify from 'fastify';
import rateLimit from '@fastify/rate-limit';
import { env } from './lib/env.js';
import { ApiError } from './lib/errors.js';
import { queryClient } from './db/client.js';
import { isTestDatabaseName } from './lib/testDatabaseGuard.js';
import { authRoutes } from './modules/auth/routes.js';
import { chatRoutes } from './modules/chat/routes.js';
import { communitiesRoutes } from './modules/communities/routes.js';
import { presenceRoutes } from './modules/presence/routes.js';
import { postsRoutes } from './modules/posts/routes.js';
import { searchRoutes } from './modules/search/routes.js';
import { profileRoutes } from './modules/profile/routes.js';
import { settingsRoutes } from './modules/settings/routes.js';

// P2.3 (خطة الجاهزية للـOpen Source): حارس — إن أُقلع الخادم بـNODE_ENV=test يجب
// أن يحتوي *اسم قاعدة البيانات نفسه* (لا كامل الرابط) على "test"، لمنع تشغيل
// اختبارات تُنشئ حسابات/بيانات حقيقية بالخطأ على قاعدة تطوير أو إنتاج مشتركة.
// فحص نصي بحت على اسم القاعدة المستخرج من الرابط، لا اتصال فعلي — يعمل حتى بلا
// شبكة. (أُصلح ٢٠٢٦-١٢-٠٦: الفحص السابق كان يفحص الرابط كاملاً، فكان يقبل خطأً
// مستخدماً اسمه يحوي "test" مع قاعدة إنتاجية فعلية — انظر testDatabaseGuard.ts)
if (env.NODE_ENV === 'test' && !isTestDatabaseName(env.DATABASE_URL)) {
  throw new Error(
    'NODE_ENV=test لكن اسم قاعدة البيانات نفسه (لا الرابط كاملاً) لا يحتوي على ' +
      '"test". أوقفت الإقلاع لمنع تشغيل اختبارات على قاعدة تطوير/إنتاج مشتركة ' +
      'بالخطأ. استخدم قاعدة باسم يحوي test (مثال: amino_test) — انظر docs/testing.md.'
  );
}

const app = Fastify({
  logger: true,
  // خلف وكيل عكسي (nginx/Caddy/منصة استضافة)، بلا هذا يُستخدم IP الوكيل نفسه لكل
  // الطلبات بدل IP العميل الحقيقي — ما يُبطل عملياً حدود المعدّل لكل مستخدم (كل
  // الطلبات تُحسب على IP واحد) ويُفسد تسجيل IP بالأخطاء. فعّال بالإنتاج فقط؛
  // التطوير المحلي بلا وكيل عكسي لا يتأثر (trustProxy يُهمَل بلا X-Forwarded-For).
  trustProxy: env.NODE_ENV === 'production',
});

await app.register(helmet, {
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: false,
});
await app.register(cors, { origin: env.CORS_ORIGIN, credentials: true });
await app.register(cookie);

if (!env.RATE_LIMIT_DISABLED) {
  await app.register(rateLimit, {
    global: true,
    max: env.RATE_LIMIT_MAX,
    timeWindow: '1 minute',
    allowList: (request) => {
      const path = request.url.split('?', 1)[0];
      return request.method === 'GET' && (path === '/health' || path.endsWith('/stream'));
    },
    errorResponseBuilder: (_request, context) => new ApiError(
      context.statusCode,
      'rate-limit/too-many-requests',
      'Too many requests',
    ),
  });
}

app.setErrorHandler((error, _request, reply) => {
  if (error instanceof ApiError) {
    reply.status(error.statusCode).send({ error: { code: error.code, message: error.message } });
    return;
  }
  const statusCode =
    typeof error === 'object' && error !== null && 'statusCode' in error && typeof error.statusCode === 'number'
      ? error.statusCode
      : null;
  const errorCode =
    typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
      ? error.code
      : null;
  if (statusCode !== null && statusCode >= 400 && statusCode < 500) {
    const code = errorCode === 'FST_ERR_CTP_INVALID_JSON_BODY' || errorCode === 'FST_ERR_CTP_EMPTY_JSON_BODY'
      ? 'request/invalid-json'
      : errorCode === 'FST_ERR_CTP_BODY_TOO_LARGE'
        ? 'request/body-too-large'
        : statusCode === 415
          ? 'request/unsupported-media-type'
          : 'request/bad-request';
    app.log.warn({ err: error, statusCode }, 'Client request rejected');
    reply.status(statusCode).send({
      error: {
        code,
        message: 'Invalid request',
      },
    });
    return;
  }
  app.log.error(error);
  reply.status(500).send({ error: { code: 'internal-error', message: 'Internal server error' } });
});

app.setNotFoundHandler((_request, reply) => {
  reply.status(404).send({
    error: {
      code: 'route/not-found',
      message: 'Route not found',
    },
  });
});

// `/health` بالقائمة البيضاء لحد المعدّل أعلاه (allowList) — يجب أن يبقى خفيفاً
// وسريعاً دوماً، فهو ما تستعلمه منصة الاستضافة لقرار إعادة التشغيل.
app.get('/health', async (_request, reply) => {
  try {
    await queryClient`select 1`;
    return { ok: true, db: 'up' };
  } catch (error) {
    app.log.error(error, 'Health check: database unreachable');
    reply.status(503);
    return { ok: false, db: 'down' };
  }
});

await app.register(authRoutes);
await app.register(communitiesRoutes);
await app.register(chatRoutes);
await app.register(presenceRoutes);
await app.register(postsRoutes);
await app.register(searchRoutes);
await app.register(profileRoutes);
await app.register(settingsRoutes);

await app.listen({ port: env.PORT, host: '0.0.0.0' });

// إغلاق تدريجي: منصات الاستضافة (ومحطم الحاويات بالإنتاج) ترسل SIGTERM وتمنح
// مهلة قصيرة قبل القتل القسري. بلا هذا، الاتصالات قيد المعالجة تُقطع فجأة بكل
// إعادة نشر. نوقف استقبال طلبات جديدة أولاً (close())، ثم نغلق pool قاعدة
// البيانات، ثم نخرج بنجاح — أو نقتل العملية بعد مهلة إن تعثّر الإغلاق نفسه.
let shuttingDown = false;
async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  app.log.info({ signal }, 'Shutting down gracefully');
  const forceExitTimer = setTimeout(() => {
    app.log.error('Graceful shutdown timed out — forcing exit');
    process.exit(1);
  }, 10_000);
  forceExitTimer.unref();
  try {
    await app.close();
    await queryClient.end({ timeout: 5 });
    clearTimeout(forceExitTimer);
    process.exit(0);
  } catch (error) {
    app.log.error(error, 'Error during graceful shutdown');
    process.exit(1);
  }
}
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
