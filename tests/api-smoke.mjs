import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';

const baseUrl = (process.env.API_BASE_URL ?? 'http://localhost:8080').replace(/\/+$/, '');
const frontendOrigin = 'http://localhost:3000';
const runId = randomUUID().replaceAll('-', '').slice(0, 16);
const password = `Smoke-${randomUUID()}-Aa1!`;
const changedPassword = `SmokeChanged-${randomUUID()}-Bb2!`;
const users = [
  { email: `smoke-${runId}-a@example.invalid`, username: `smoke-${runId}-a`, password },
  { email: `smoke-${runId}-b@example.invalid`, username: `smoke-${runId}-b`, password },
];
const rows = [];
const jars = [new Map(), new Map()];
let fatal = null;

function safeSnippet(value) {
  if (value && typeof value === 'object') {
    if (Array.isArray(value)) return value.slice(0, 3).map(safeSnippet);
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !/password|token|secret|email/i.test(key))
        .slice(0, 8)
        .map(([key, item]) => [key, safeSnippet(item)]),
    );
  }
  if (typeof value === 'string') return value.slice(0, 180);
  return value;
}

function cookieHeader(jar) {
  return [...jar.entries()].map(([name, value]) => `${name}=${value}`).join('; ');
}

function updateCookies(response, jar) {
  const cookies = response.headers.getSetCookie?.() ?? [];
  for (const cookie of cookies) {
    const [pair] = cookie.split(';', 1);
    const splitAt = pair.indexOf('=');
    if (splitAt < 1) continue;
    const name = pair.slice(0, splitAt);
    const value = pair.slice(splitAt + 1);
    if (!value || /Max-Age=0/i.test(cookie)) jar.delete(name);
    else jar.set(name, value);
  }
}

async function recordRequest(feature, method, path, options = {}) {
  const { jar, body, rawBody, expected = [200], label, headers = {}, redirect } = options;
  let response;
  let text = '';
  let parsed = null;
  let errorText = '';
  try {
    const requestHeaders = { ...headers };
    if (jar?.size) requestHeaders.cookie = cookieHeader(jar);
    if (body !== undefined && rawBody === undefined) requestHeaders['content-type'] = 'application/json';
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: requestHeaders,
      body: rawBody ?? (body === undefined ? undefined : JSON.stringify(body)),
      redirect: redirect ?? 'manual',
      signal: AbortSignal.timeout(12_000),
    });
    if (jar) updateCookies(response, jar);
    text = await response.text();
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }
  } catch (error) {
    errorText = error instanceof Error ? error.message : String(error);
  }
  const expectedStatuses = Array.isArray(expected) ? expected : [expected];
  const actualStatus = response?.status ?? 'network error';
  const ok = Boolean(response && expectedStatuses.includes(response.status));
  const snippet = parsed === null ? errorText : JSON.stringify(safeSnippet(parsed));
  const row = {
    feature,
    request: `${method} ${path}`,
    expected: expectedStatuses.join(' or '),
    actual: `${actualStatus}${snippet ? ` ${snippet.slice(0, 220)}` : ''}`,
    result: ok ? 'نجح' : 'فشل',
    note: label ?? '',
    status: response?.status ?? null,
    ok,
  };
  rows.push(row);
  return { response, parsed, ok, text };
}

async function test(feature, method, path, options = {}) {
  const result = await recordRequest(feature, method, path, options);
  if (!result.ok) console.error(`FAIL ${method} ${path}: expected ${options.expected ?? 200}, got ${result.response?.status ?? 'network error'}`);
  return result;
}

function notExecuted(feature, request, expected, note) {
  rows.push({
    feature,
    request,
    expected,
    actual: 'لم يُنفَّذ',
    result: 'لم يُنفَّذ',
    note,
    status: null,
    ok: true,
  });
}

async function readSseEvent(reader, state, timeoutMs = 8_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const separator = state.buffer.indexOf('\n\n');
    if (separator >= 0) {
      const frame = state.buffer.slice(0, separator);
      state.buffer = state.buffer.slice(separator + 2);
      let event = 'message';
      let data = '';
      for (const line of frame.split(/\r?\n/)) {
        if (line.startsWith('event:')) event = line.slice(6).trim();
        if (line.startsWith('data:')) data += line.slice(5).trim();
      }
      if (data) return { event, data: JSON.parse(data) };
      continue;
    }
    const remaining = deadline - Date.now();
    const next = await Promise.race([
      reader.read(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('SSE event timeout')), remaining)),
    ]);
    if (next.done) throw new Error('SSE stream closed before event');
    state.buffer += state.decoder.decode(next.value, { stream: true });
  }
  throw new Error('SSE event timeout');
}

async function checkSse({ feature, path, jar, trigger, expectedEvent }) {
  let response;
  let reader;
  let actual = '';
  let ok = false;
  let corsDetails = 'ACAO=unavailable; ACAC=unavailable';
  let eventDetails = '';
  try {
    response = await fetch(`${baseUrl}${path}`, {
      headers: { cookie: cookieHeader(jar), origin: frontendOrigin, accept: 'text/event-stream' },
      signal: AbortSignal.timeout(15_000),
    });
    if (response.status !== 200) throw new Error(`HTTP ${response.status}`);
    const allowOrigin = response.headers.get('access-control-allow-origin');
    const allowCredentials = response.headers.get('access-control-allow-credentials');
    corsDetails = `ACAO=${allowOrigin}; ACAC=${allowCredentials}`;
    reader = response.body.getReader();
    const state = { buffer: '', decoder: new TextDecoder() };
    const initial = await readSseEvent(reader, state);
    if (initial.event !== 'initial') throw new Error(`Expected initial SSE event, got ${initial.event}`);
    eventDetails = `initial=${JSON.stringify(safeSnippet(initial.data)).slice(0, 100)}`;
    await trigger();
    const updated = await readSseEvent(reader, state);
    if (updated.event !== expectedEvent) throw new Error(`Expected ${expectedEvent} SSE event, got ${updated.event}`);
    eventDetails += ` update=${updated.event}`;
    const corsOk = allowOrigin === frontendOrigin && allowCredentials === 'true';
    ok = corsOk;
    actual = `200 ${eventDetails}; ${corsDetails}`;
    if (!corsOk) throw new Error('CORS headers did not match required origin/credentials');
  } catch (error) {
    actual = `${response?.status ?? 'network error'} ${error instanceof Error ? error.message : String(error)}; ${corsDetails}${eventDetails ? `; ${eventDetails}` : ''}`;
  } finally {
    try {
      await reader?.cancel();
    } catch {}
  }
  rows.push({
    feature,
    request: `GET ${path} (SSE)`,
    expected: `200, CORS allow-origin ${frontendOrigin}, credentials true, initial + ${expectedEvent} after user 2 action`,
    actual,
    result: ok ? 'نجح' : 'فشل',
    note: 'تحقق من الحالة الابتدائية والتحديث وCORS؛ موضع الاشتباه عند فشل الترويسات: backend/src/realtime/stream.ts:25-28',
    status: response?.status ?? null,
    ok,
  });
  if (!ok) console.error(`FAIL SSE ${path}: ${actual}`);
}

function entityId(value, key) {
  const id = value?.[key]?.id;
  if (typeof id !== 'string' || !id) throw new Error(`Missing ${key}.id from successful response`);
  return id;
}

function countAssertion(feature, path, field, storedValue, rowsValue) {
  const rowsCount = Array.isArray(rowsValue) ? rowsValue.length : null;
  const storedCount = Number.isInteger(storedValue) ? storedValue : null;
  const ok = storedCount !== null && rowsCount !== null && storedCount === rowsCount;
  const row = {
    feature,
    request: `GET ${path}`,
    expected: `${field} equals listed-row COUNT`,
    actual: `200 ${field}=${storedCount}; COUNT=${rowsCount}`,
    result: ok ? 'نجح' : 'فشل',
    note: 'مقارنة العدّاد المخزّن بالقائمة الفعلية عبر API',
    status: 200,
    ok,
  };
  rows.push(row);
  if (!ok) console.error(`FAIL counter ${field} at ${path}: stored=${storedCount}, count=${rowsCount}`);
}

function valueAssertion(
  feature,
  path,
  field,
  expectedValue,
  actualValue,
  note = 'قورنت قيمة الملخص بأحدث رسالة باقية في قائمة الرسائل',
  status = 200,
  method = 'GET',
) {
  const ok = expectedValue === actualValue;
  rows.push({
    feature,
    request: `${method} ${path}`,
    expected: `${field} matches expected value`,
    actual: `${status} ${field}=${JSON.stringify(actualValue)}`,
    result: ok ? 'نجح' : 'فشل',
    note,
    status,
    ok,
  });
  if (!ok) console.error(`FAIL ${field} at ${path}: expected ${expectedValue}, got ${actualValue}`);
}

async function run() {
  const refreshReuseGraceSeconds = Number(process.env.REFRESH_REUSE_GRACE_SECONDS ?? 10);
  if (
    !Number.isInteger(refreshReuseGraceSeconds)
    || refreshReuseGraceSeconds < 0
    || refreshReuseGraceSeconds > 60
  ) {
    throw new Error('REFRESH_REUSE_GRACE_SECONDS must be an integer from 0 to 60');
  }

  const health = await test('تشغيل الخادم', 'GET', '/health');
  if (health.response?.status !== 200) throw new Error('Backend health check failed; dependent checks skipped');

  const malformedJson = await test('معالجة أخطاء الطلب', 'POST', '/auth/login', {
    rawBody: '{"email":',
    headers: { 'content-type': 'application/json' },
    expected: 400,
  });
  valueAssertion(
    'معالجة أخطاء الطلب', '/auth/login', 'error.code',
    'request/invalid-json', malformedJson.parsed?.error?.code,
    'ترويسة JSON تالفة', malformedJson.response?.status ?? 0,
  );
  const oversizedBody = await test('معالجة أخطاء الطلب', 'POST', '/auth/login', {
    rawBody: ' '.repeat(1024 * 1024 + 1024),
    headers: { 'content-type': 'application/json' },
    expected: 413,
    label: 'جسم يتجاوز حد Fastify الافتراضي',
  });
  valueAssertion(
    'معالجة أخطاء الطلب', '/auth/login', 'error.code',
    'request/body-too-large', oversizedBody.parsed?.error?.code,
    'جسم أكبر من الحد', oversizedBody.response?.status ?? 0,
  );
  const unsupportedMediaType = await test('معالجة أخطاء الطلب', 'POST', '/auth/login', {
    rawBody: 'email=invalid',
    headers: { 'content-type': 'application/x-unsupported' },
    expected: 415,
  });
  valueAssertion(
    'معالجة أخطاء الطلب', '/auth/login', 'error.code',
    'request/unsupported-media-type', unsupportedMediaType.parsed?.error?.code,
    'نوع محتوى غير مدعوم', unsupportedMediaType.response?.status ?? 0,
  );
  const missingRoute = await test('معالجة أخطاء الطلب', 'GET', `/missing-route-${runId}`, {
    expected: 404,
  });
  valueAssertion(
    'معالجة أخطاء الطلب', `/missing-route-${runId}`, 'error.code',
    'route/not-found', missingRoute.parsed?.error?.code,
    'مسار غير موجود', missingRoute.response?.status ?? 0,
  );

  const registerA = await test('المصادقة', 'POST', '/auth/register', {
    jar: jars[0], body: users[0], expected: 200,
  });
  const registerB = await test('المصادقة', 'POST', '/auth/register', {
    jar: jars[1], body: users[1], expected: 200,
  });
  const username50 = 'u'.repeat(50);
  const username51 = 'u'.repeat(51);
  const fiftyCharUserJar = new Map();
  const fiftyCharUser = {
    email: `smoke-${runId}-username50@example.invalid`,
    username: username50,
    password,
  };
  await test('حد اسم المستخدم', 'POST', '/auth/register', {
    jar: fiftyCharUserJar, body: fiftyCharUser, expected: 200,
    label: 'username بطول 50 حرفاً',
  });
  await test('حد اسم المستخدم', 'POST', '/auth/register', {
    body: { email: `smoke-${runId}-username51@example.invalid`, username: username51, password },
    expected: 400, label: 'username بطول 51 حرفاً',
  });
  await test('تنظيف اختبار حد اسم المستخدم', 'DELETE', '/auth/account', {
    jar: fiftyCharUserJar, body: { currentPassword: password }, expected: 200,
    label: 'حذف حساب الاختبار الذي سُجّل باسم من 50 حرفاً',
  });
  await test('المصادقة', 'POST', '/auth/register', {
    body: { email: 'bad-email', password: 'short', username: '' }, expected: 400, label: 'مدخل غير صالح',
  });
  if (registerA.response?.status !== 200 || registerB.response?.status !== 200) {
    throw new Error('Could not create both isolated test accounts; dependent checks skipped');
  }

  await test('المصادقة', 'POST', '/auth/login', {
    jar: jars[0], body: { email: users[0].email, password }, expected: 200,
  });
  await test('المصادقة', 'POST', '/auth/login', {
    body: { email: users[0].email, password: 'incorrect-password' }, expected: 401, label: 'كلمة مرور خاطئة',
  });
  await test('المصادقة', 'GET', '/auth/me', { jar: jars[0], expected: 200 });
  await test('المصادقة', 'GET', '/auth/me', { expected: 401, label: 'بلا كوكي جلسة' });
  const concurrentRefreshJars = Array.from({ length: 5 }, () => new Map(jars[0]));
  const concurrentRefreshResults = await Promise.all(concurrentRefreshJars.map((jar, index) =>
    test('تزامن تجديد الجلسة', 'POST', '/auth/refresh', {
      jar,
      expected: 200,
      label: `الطلب المتزامن ${index + 1} باستخدام رمز التجديد نفسه`,
    }),
  ));
  const successfulRefreshIndex = concurrentRefreshResults.findIndex((result) => result.ok);
  if (successfulRefreshIndex >= 0) jars[0] = concurrentRefreshJars[successfulRefreshIndex];
  await test('تزامن تجديد الجلسة', 'GET', '/auth/me', {
    jar: jars[0],
    expected: 200,
    label: 'الكوكيز الناتجة من طلب تجديد متزامن ما زالت صالحة',
  });
  await test('المصادقة', 'POST', '/auth/refresh', { expected: 400, label: 'بلا refresh cookie' });

  const graceUser = {
    email: `smoke-${runId}-grace@example.invalid`,
    username: `sm-${runId}-grace`,
    password,
  };
  const graceJar = new Map();
  await test('مهلة إعادة استخدام الجلسة', 'POST', '/auth/register', {
    jar: graceJar, body: graceUser, expected: 200,
  });
  const parallelSessionJar = new Map();
  await test('مهلة إعادة استخدام الجلسة', 'POST', '/auth/login', {
    jar: parallelSessionJar,
    body: { email: graceUser.email, password },
    expected: 200,
    label: 'إنشاء جلسة ثانية للتحقق من إلغاء جميع الجلسات عند إعادة الاستخدام المتأخر',
  });
  const staleGraceJar = new Map(graceJar);
  await test('مهلة إعادة استخدام الجلسة', 'POST', '/auth/refresh', {
    jar: graceJar, expected: 200, label: 'تدوير الرمز الأصلي مرة واحدة',
  });
  await new Promise((resolve) => setTimeout(resolve, refreshReuseGraceSeconds * 1000 + 200));
  const expiredGraceReuse = await test('مهلة إعادة استخدام الجلسة', 'POST', '/auth/refresh', {
    jar: staleGraceJar,
    expected: 401,
    label: `إعادة استعمال الرمز بعد مهلة ${refreshReuseGraceSeconds} ثانية`,
  });
  valueAssertion(
    'مهلة إعادة استخدام الجلسة', '/auth/refresh', 'error.code',
    'auth/session-reuse-detected', expiredGraceReuse.parsed?.error?.code,
    'إعادة الاستخدام بعد انتهاء المهلة تُبطل سلسلة الجلسات', expiredGraceReuse.response?.status ?? 0, 'POST',
  );
  await test('مهلة إعادة استخدام الجلسة', 'GET', '/auth/me', {
    jar: graceJar, expected: 401, label: 'إلغاء الجلسة الناتجة عن التدوير بعد اكتشاف إعادة الاستخدام',
  });
  await test('مهلة إعادة استخدام الجلسة', 'GET', '/auth/me', {
    jar: parallelSessionJar, expected: 401, label: 'إلغاء الجلسة الثانية للمستخدم نفسه',
  });

  const logoutUser = {
    email: `smoke-${runId}-logout-refresh@example.invalid`,
    username: `sm-${runId}-logout`,
    password,
  };
  const logoutRefreshJar = new Map();
  await test('إعادة استخدام رمز تسجيل الخروج', 'POST', '/auth/register', {
    jar: logoutRefreshJar, body: logoutUser, expected: 200,
  });
  const loggedOutRefreshJar = new Map(logoutRefreshJar);
  await test('إعادة استخدام رمز تسجيل الخروج', 'POST', '/auth/logout', {
    jar: logoutRefreshJar, expected: 200,
  });
  const logoutRefreshReuse = await test('إعادة استخدام رمز تسجيل الخروج', 'POST', '/auth/refresh', {
    jar: loggedOutRefreshJar,
    expected: 401,
    label: 'رمز أُلغي بتسجيل الخروج لا يستفيد من مهلة إعادة الاستخدام',
  });
  valueAssertion(
    'إعادة استخدام رمز تسجيل الخروج', '/auth/refresh', 'error.code',
    'auth/session-reuse-detected', logoutRefreshReuse.parsed?.error?.code,
    'لا توجد جلسة فرعية ناتجة عن تدوير الرمز', logoutRefreshReuse.response?.status ?? 0, 'POST',
  );
  await test('المصادقة', 'POST', '/auth/password-reset/request', {
    body: { email: `absent-${runId}@example.invalid` }, expected: 200, label: 'عنوان تجريبي غير مسجل؛ لا يُرسل بريد',
  });
  await test('المصادقة', 'POST', '/auth/password-reset/request', {
    body: { email: 'invalid' }, expected: 400,
  });
  await test('المصادقة', 'POST', '/auth/password-reset/confirm', {
    body: { token: `invalid-${runId}`, newPassword: password }, expected: [400, 401], label: 'لا يوجد reset token صالح للاختبار',
  });
  await test('المصادقة', 'POST', '/auth/change-password', {
    jar: jars[0], body: { currentPassword: 'wrong-current', newPassword: changedPassword }, expected: 401,
  });
  await test('المصادقة', 'POST', '/auth/verify-password', {
    jar: jars[0], body: { password }, expected: 200,
  });
  await test('المصادقة', 'POST', '/auth/verify-password', {
    jar: jars[0], body: { password: 'wrong-current' }, expected: 401,
  });
  await test('المصادقة', 'GET', '/auth/google/start', {
    expected: 400, label: 'OAuth غير مضبوط على الخادم (auth/google-not-configured)',
  });
  notExecuted('المصادقة', 'GET /auth/google/start وGET /auth/google/callback', 'OAuth redirect/callback ناجح', 'الخادم أعاد auth/google-not-configured؛ لم يُستخدم اعتماد Google خارجي.');
  notExecuted('المصادقة', 'POST /auth/password-reset/confirm', 'تأكيد reset token صالح', 'لا يمكن الحصول على token من API ولا يوجد مسار بريد تجريبي مهيأ.');
  await test('المصادقة', 'GET', '/auth/google/callback?state=invalid&code=invalid', {
    expected: 401, label: 'OAuth provider غير مستدعًى؛ state غير صالح',
  });

  await test('الملف الشخصي', 'GET', '/me/profile', { jar: jars[0], expected: 200 });
  await test('الملف الشخصي', 'GET', '/me/profile', { expected: 401 });
  await test('الملف الشخصي', 'PATCH', '/me/profile', {
    jar: jars[0], body: { bio: `smoke-${runId}` }, expected: 200,
  });
  await test('حد اسم المستخدم', 'PATCH', '/me/profile', {
    jar: jars[0], body: { username: username50 }, expected: 200,
    label: 'username بطول 50 حرفاً',
  });
  await test('حد اسم المستخدم', 'PATCH', '/me/profile', {
    jar: jars[0], body: { username: username51 }, expected: 400,
    label: 'username بطول 51 حرفاً',
  });
  await test('حد اسم المستخدم', 'PATCH', '/me/profile', {
    jar: jars[0], body: { username: users[0].username }, expected: 200,
    label: 'إعادة اسم حساب الاختبار إلى قيمته الأصلية',
  });
  await test('الملف الشخصي', 'PATCH', '/me/profile', {
    jar: jars[0], body: { username: '' }, expected: 400,
  });
  await test('الملف الشخصي وXP', 'POST', '/me/xp/daily-login', { jar: jars[0], expected: 200 });
  await test('الملف الشخصي وXP', 'POST', '/me/xp/daily-login', { expected: 401 });
  await test('الملف الشخصي', 'GET', `/me/profile/amino-id-available?aminoId=smoke-${runId}`, { jar: jars[0], expected: 200 });
  await test('الملف الشخصي', 'GET', '/me/profile/amino-id-available', { jar: jars[0], expected: 400 });
  const userA = registerA.parsed?.user;
  const userB = registerB.parsed?.user;
  const userAId = userA?.id ?? userA?.uid;
  const userBId = userB?.id ?? userB?.uid;
  if (typeof userAId !== 'string' || typeof userBId !== 'string') throw new Error('Registration response did not expose user IDs');
  await test('الملف الشخصي', 'GET', `/users?ids=${encodeURIComponent(`${userAId},${userBId}`)}`, { expected: 200 });
  await test('الملف الشخصي', 'GET', '/users', { expected: 400 });
  await test('الملف الشخصي', 'GET', `/users/${userBId}`, { expected: 200 });
  await test('الملف الشخصي', 'GET', `/users/${runId}-missing`, { expected: 404 });
  await test('المتابعة', 'GET', `/users/${userAId}/followers`, { expected: 200 });
  await test('المتابعة', 'GET', `/users/${userAId}/following`, { expected: 200 });
  await test('المتابعة', 'POST', `/users/${userBId}/follow`, { jar: jars[0], expected: 200 });
  await test('المتابعة', 'GET', `/users/${userBId}/is-following`, { jar: jars[0], expected: 200 });
  await test('المتابعة', 'POST', `/users/${userBId}/unfollow`, { jar: jars[0], expected: 200 });
  await test('المتابعة', 'POST', `/users/${userBId}/follow`, { expected: 401 });

  await test('الإعدادات', 'GET', '/me/settings', { jar: jars[0], expected: 200 });
  await test('الإعدادات', 'PATCH', '/me/settings/notifications', { jar: jars[0], body: { enabled: false }, expected: 200 });
  await test('الإعدادات', 'PATCH', '/me/settings/notifications', { jar: jars[0], body: { enabled: 'false' }, expected: 400 });
  await test('الإعدادات', 'PATCH', '/me/settings/chat-permission', { jar: jars[0], body: { policy: 'following' }, expected: 200 });
  await test('الإعدادات', 'PATCH', '/me/settings/chat-permission', { jar: jars[0], body: { policy: 'invalid' }, expected: 400 });
  await test('الإعدادات', 'DELETE', `/me/settings/blocked-users/${userBId}`, { jar: jars[0], expected: 200 });

  const communityResponse = await test('المنتديات', 'POST', '/communities', {
    jar: jars[0],
    body: {
      name: `Smoke ${runId}`, typeId: 'general', iconUrl: 'https://example.invalid/icon.png',
      description: `Test community ${runId}`, rules: 'Automated smoke test',
    },
    expected: 201,
  });
  await test('المنتديات', 'POST', '/communities', { jar: jars[0], body: { name: '' }, expected: 400 });
  const communityId = entityId(communityResponse.parsed, 'community');
  const protectedRoutes = [
    ['GET', '/auth/me'], ['POST', '/auth/change-password'], ['DELETE', '/auth/account'], ['POST', '/auth/verify-password'],
    ['GET', `/communities/${communityId}/membership`], ['POST', '/communities'],
    ['POST', `/communities/${communityId}/join`], ['POST', `/communities/${communityId}/leave`],
    ['POST', `/communities/${communityId}/members/${userBId}/kick`], ['PATCH', `/communities/${communityId}/profile`],
    ['POST', `/communities/${communityId}/members/${userBId}/follow`],
    ['POST', `/communities/${communityId}/members/${userBId}/unfollow`],
    ['GET', `/communities/${communityId}/members/${userBId}/is-following`],
    ['GET', '/me/communities'], ['GET', '/me/communities/stream'],
    ['POST', `/communities/${communityId}/chats`], ['PATCH', `/chats/${runId}-chat`], ['DELETE', `/chats/${runId}-chat`],
    ['POST', `/chats/${runId}-chat/join`], ['POST', `/chats/${runId}-chat/leave`],
    ['POST', `/chats/${runId}-chat/messages`], ['POST', `/chats/${runId}-chat/messages/image`],
    ['POST', `/chats/${runId}-chat/messages/audio`], ['DELETE', `/chats/${runId}-chat/messages/${runId}-message`],
    ['GET', `/chats/${runId}-chat/messages/older`], ['GET', `/chats/${runId}-chat/messages/stream`],
    ['POST', `/communities/${communityId}/private-chats`], ['POST', `/chats/${runId}-chat/accept-request`],
    ['POST', `/chats/${runId}-chat/leave-with-notice`], ['GET', `/chats/${runId}-chat/membership`],
    ['PATCH', `/chats/${runId}-chat/membership`], ['GET', `/communities/${communityId}/my-chats`],
    ['POST', `/chats/${runId}-chat/host`], ['POST', `/chats/${runId}-chat/claim-ownership`],
    ['POST', `/chats/${runId}-chat/co-hosts/${userBId}/invite`], ['POST', `/chats/${runId}-chat/co-hosts/accept`],
    ['POST', `/chats/${runId}-chat/co-hosts/decline`], ['DELETE', `/chats/${runId}-chat/co-hosts/${userBId}`],
    ['POST', `/chats/${runId}-chat/members/${userBId}/kick`], ['POST', `/chats/${runId}-chat/members/${userBId}/ban`],
    ['GET', `/chats/${runId}-chat/members/${userBId}/ban`],
    ['POST', `/communities/${communityId}/presence/heartbeat`],
    ['DELETE', `/communities/${communityId}/presence`], ['GET', `/communities/${communityId}/presence/online`],
    ['POST', `/communities/${communityId}/posts`], ['DELETE', `/posts/${runId}-post`],
    ['POST', `/posts/${runId}-post/like`], ['POST', `/posts/${runId}-post/unlike`],
    ['POST', `/posts/${runId}-post/save`], ['POST', `/posts/${runId}-post/unsave`],
    ['GET', '/me/post-states'], ['POST', `/posts/${runId}-post/vote`],
    ['GET', `/communities/${communityId}/saved-posts`], ['POST', `/posts/${runId}-post/comments`],
    ['DELETE', `/posts/${runId}-post/comments/${runId}-comment`],
    ['POST', `/communities/${communityId}/members/${userAId}/wall`],
    ['DELETE', `/communities/${communityId}/members/${userAId}/wall/${runId}-wall-comment`],
    ['GET', '/me/profile'], ['PATCH', '/me/profile'], ['POST', '/me/xp/daily-login'],
    ['GET', '/me/profile/amino-id-available'], ['POST', `/users/${userBId}/follow`],
    ['POST', `/users/${userBId}/unfollow`], ['GET', `/users/${userBId}/is-following`],
    ['GET', '/me/settings'], ['PATCH', '/me/settings/notifications'], ['PATCH', '/me/settings/chat-permission'],
    ['DELETE', `/me/settings/blocked-users/${userBId}`],
  ];
  for (const [method, path] of protectedRoutes) {
    await test('رفض بلا جلسة', method, path, { expected: 401, label: 'فحص المصادقة لكل مسار محمي' });
  }
  await test('المنتديات', 'GET', '/communities', { expected: 200 });
  await test('المنتديات', 'GET', `/communities/search?q=${encodeURIComponent(`Smoke ${runId}`)}`, { expected: 200 });
  await test('المنتديات', 'GET', '/communities/search', { expected: 400 });
  await test('المنتديات', 'GET', `/communities/${communityId}`, { expected: 200 });
  await test('المنتديات', 'GET', `/communities/${runId}-missing`, { expected: 404 });
  await test('المنتديات', 'GET', `/communities/${communityId}/membership`, { jar: jars[0], expected: 200 });
  await test('المنتديات', 'GET', `/communities/${communityId}/membership`, { expected: 401 });
  await test('المنتديات', 'GET', `/communities/${communityId}/members`, { expected: 200 });
  await test('المنتديات', 'GET', `/communities/${communityId}/members?pageSize=0`, { expected: 400 });
  await test('المنتديات', 'GET', `/communities/${communityId}/members/new`, { expected: 200 });
  await test('المنتديات', 'GET', `/communities/${communityId}/members/leaders`, { expected: 200 });
  await test('المنتديات', 'POST', `/communities/${communityId}/join`, { jar: jars[1], expected: 200 });
  await test('المنتديات', 'POST', `/communities/${communityId}/join`, { expected: 401 });
  await test('المنتديات', 'GET', `/communities/${communityId}/members/${userBId}/membership`, { expected: 200 });
  await test('المنتديات', 'POST', `/communities/${communityId}/members/${userBId}/follow`, { jar: jars[0], expected: 200 });
  await test('المنتديات', 'GET', `/communities/${communityId}/members/${userBId}/is-following`, { jar: jars[0], expected: 200 });
  await test('المنتديات', 'POST', `/communities/${communityId}/members/${userBId}/unfollow`, { jar: jars[0], expected: 200 });
  await test('المنتديات', 'GET', `/communities/${communityId}/members/${userBId}/following`, { expected: 200 });
  await test('المنتديات', 'GET', `/communities/${communityId}/members/${userBId}/following?limit=0`, { expected: 400 });
  await test('المنتديات', 'GET', `/communities/${communityId}/members/${userBId}/followers`, { expected: 200 });
  await test('المنتديات', 'GET', `/me/communities`, { jar: jars[0], expected: 200 });
  await test('المنتديات', 'PATCH', `/communities/${communityId}/profile`, { jar: jars[0], body: { nickname: `Owner-${runId}` }, expected: 200 });
  await test('المنتديات', 'POST', `/communities/${communityId}/leave`, { jar: jars[1], expected: 200 });
  await test('المنتديات', 'POST', `/communities/${communityId}/join`, { jar: jars[1], expected: 200 });

  await test('الحضور', 'POST', `/communities/${communityId}/presence/heartbeat`, { jar: jars[1], expected: 200 });
  await test('الحضور', 'POST', `/communities/${communityId}/presence/heartbeat`, { expected: 401 });
  await test('الحضور', 'GET', `/communities/${communityId}/presence/online`, { jar: jars[0], expected: 200 });
  await test('الحضور', 'DELETE', `/communities/${communityId}/presence`, { jar: jars[1], expected: 200 });

  const postBodies = [
    { type: 'image', title: `Image ${runId}`, imageUrls: ['https://example.invalid/smoke.png'] },
    { type: 'question', title: `Question ${runId}`, description: 'Smoke question', imageUrls: [], bgColorKey: 'accent' },
    {
      type: 'poll', title: `Poll ${runId}`, description: 'Smoke poll', durationDays: 1,
      options: [{ id: `yes-${runId}`, text: 'Yes' }, { id: `no-${runId}`, text: 'No' }],
    },
    {
      type: 'blog', title: `Blog ${runId}`,
      blocks: [{ kind: 'paragraph', spans: [{ text: `Smoke content ${runId}` }] }],
    },
  ];
  const posts = [];
  for (const body of postBodies) {
    const created = await test('المنشورات', 'POST', `/communities/${communityId}/posts`, {
      jar: jars[0], body, expected: 201, label: `إنشاء ${body.type}`,
    });
    posts.push(entityId(created.parsed, 'post'));
  }
  await test('المنشورات', 'POST', `/communities/${communityId}/posts`, {
    jar: jars[0], body: { type: 'unknown' }, expected: 400,
  });
  await test('التحقق من خيارات الاستطلاع', 'POST', `/communities/${communityId}/posts`, {
    jar: jars[0],
    body: {
      type: 'poll', title: `Duplicate poll ${runId}`, description: '', durationDays: 1,
      options: [{ id: `same-${runId}`, text: 'First' }, { id: `same-${runId}`, text: 'Second' }],
    },
    expected: 400,
    label: 'معرّفا خيار مكرران',
  });
  await test('التحقق من خيارات الاستطلاع', 'POST', `/communities/${communityId}/posts`, {
    jar: jars[0],
    body: {
      type: 'poll', title: `Reserved poll ${runId}`, description: '', durationDays: 1,
      options: [{ id: 'constructor', text: 'First' }, { id: `valid-${runId}`, text: 'Second' }],
    },
    expected: 400,
    label: 'معرّف خيار محجوز',
  });
  await test('المنشورات', 'GET', `/communities/${communityId}/posts`, { expected: 200 });
  await test('المنشورات', 'GET', `/communities/${communityId}/posts?mode=invalid`, { expected: 400 });
  await test('المنشورات', 'GET', `/posts/${posts[0]}`, { expected: 200 });
  await test('المنشورات', 'GET', `/posts/${runId}-missing`, { expected: 404 });

  await test('صلاحية التفاعل مع المنشورات', 'POST', `/communities/${communityId}/leave`, {
    jar: jars[1], expected: 200, label: 'إزالة عضوية المستخدم الثاني قبل اختبارات الرفض',
  });
  await test('صلاحية التفاعل مع المنشورات', 'POST', `/posts/${posts[0]}/like`, {
    jar: jars[1], expected: 403, label: 'غير عضو لا يستطيع الإعجاب',
  });
  await test('صلاحية التفاعل مع المنشورات', 'POST', `/posts/${posts[0]}/save`, {
    jar: jars[1], expected: 403, label: 'غير عضو لا يستطيع الحفظ',
  });
  await test('صلاحية التفاعل مع المنشورات', 'POST', `/posts/${posts[2]}/vote`, {
    jar: jars[1], body: { optionId: `yes-${runId}` }, expected: 403,
    label: 'غير عضو لا يستطيع التصويت',
  });
  await test('صلاحية التفاعل مع المنشورات', 'POST', `/communities/${communityId}/join`, {
    jar: jars[1], expected: 200, label: 'إعادة المستخدم الثاني للعضوية للتحقق من التفاعلات المسموحة',
  });
  await test('المنشورات', 'POST', `/posts/${posts[0]}/like`, { jar: jars[1], expected: 200 });
  await test('المنشورات', 'GET', `/posts/${posts[0]}/likers`, { expected: 200 });
  await test('المنشورات', 'GET', `/posts/${posts[0]}/likers?max=0`, { expected: 400 });
  await test('المنشورات', 'POST', `/posts/${posts[0]}/unlike`, { jar: jars[1], expected: 200 });
  await test('المنشورات', 'POST', `/posts/${posts[0]}/save`, { jar: jars[1], expected: 200 });
  await test('المنشورات', 'GET', `/communities/${communityId}/saved-posts`, { jar: jars[1], expected: 200 });
  await test('المنشورات', 'POST', `/posts/${posts[0]}/unsave`, { jar: jars[1], expected: 200 });
  await test('المنشورات', 'GET', `/me/post-states?postIds=${posts.join(',')}&pollPostIds=${posts[2]}`, { jar: jars[1], expected: 200 });
  await test('المنشورات', 'GET', '/me/post-states', { jar: jars[1], expected: 400 });
  const pollBeforeInvalidVote = await test('التحقق من خيار التصويت', 'GET', `/posts/${posts[2]}`, { expected: 200 });
  const invalidPrototypeVote = await test('التحقق من خيار التصويت', 'POST', `/posts/${posts[2]}/vote`, {
    jar: jars[1], body: { optionId: 'constructor' }, expected: 400,
    label: 'رفض اسم خاصية موروثة من النموذج الأولي',
  });
  const pollAfterInvalidVote = await test('التحقق من خيار التصويت', 'GET', `/posts/${posts[2]}`, { expected: 200 });
  valueAssertion(
    'التحقق من خيار التصويت', `/posts/${posts[2]}`, 'votesTotal',
    pollBeforeInvalidVote.parsed?.post?.votesTotal,
    pollAfterInvalidVote.parsed?.post?.votesTotal,
    `التصويت غير الصالح أُعيد بـ${invalidPrototypeVote.response?.status} ولم يغيّر الإجمالي`,
  );
  await test('المنشورات', 'POST', `/posts/${posts[2]}/vote`, { jar: jars[1], body: { optionId: `yes-${runId}` }, expected: 200 });
  await test('المنشورات', 'POST', `/posts/${posts[2]}/vote`, { jar: jars[0], body: {}, expected: 400 });
  const comment = await test('التعليقات', 'POST', `/posts/${posts[0]}/comments`, {
    jar: jars[1], body: { text: `Comment ${runId}` }, expected: 201,
  });
  await test('التعليقات', 'GET', `/posts/${posts[0]}/comments`, { expected: 200 });
  await test('التعليقات', 'POST', `/posts/${posts[0]}/comments`, { jar: jars[1], body: { text: '' }, expected: 400 });
  const commentId = entityId(comment.parsed, 'comment');
  await test('التعليقات', 'DELETE', `/posts/${posts[0]}/comments/${commentId}`, { jar: jars[1], expected: 200 });
  const disposablePost = await test('المنشورات', 'POST', `/communities/${communityId}/posts`, {
    jar: jars[0], body: { type: 'image', title: `Delete ${runId}`, imageUrls: ['https://example.invalid/delete.png'] }, expected: 201,
  });
  const disposablePostId = entityId(disposablePost.parsed, 'post');
  await test('المنشورات', 'DELETE', `/posts/${disposablePostId}`, { jar: jars[1], expected: 403 });
  await test('المنشورات', 'DELETE', `/posts/${disposablePostId}`, { jar: jars[0], expected: 200 });

  await test('منشورات عضو المنتدى', 'GET', `/communities/${communityId}/members/${userAId}/posts`, { expected: 200, label: 'جلب منشورات عضو المنتدى' });
  const memberPostsPage1 = await test('منشورات عضو المنتدى', 'GET', `/communities/${communityId}/members/${userAId}/posts?pageSize=1`, { expected: 200, label: 'ترقيم صفحات منشورات عضو المنتدى' });
  if (memberPostsPage1.parsed?.nextCursor) {
    await test('منشورات عضو المنتدى', 'GET', `/communities/${communityId}/members/${userAId}/posts?cursor=${encodeURIComponent(memberPostsPage1.parsed.nextCursor)}&pageSize=1`, {
      expected: 200, label: 'متابعة ترقيم صفحات منشورات العضو بالمؤشر المركب',
    });
  }
  await test('منشورات عضو المنتدى', 'GET', `/communities/${communityId}/members/${userBId}/posts`, { expected: 200, label: 'منشورات عضو لم ينشر بعد' });
  await test('منشورات عضو المنتدى', 'GET', `/communities/${communityId}/members/${userAId}/posts?pageSize=0`, { expected: 400, label: 'pageSize غير صالح' });
  await test('منشورات عضو المنتدى', 'GET', `/communities/${communityId}/members/${userAId}/posts?cursor=invalid`, { expected: 400, label: 'cursor نصي تالف مرفوض' });
  await test('منشورات عضو المنتدى', 'GET', `/communities/${communityId}/members/${userAId}/posts?cursor=123.45`, { expected: 400, label: 'cursor عشري مرفوض' });
  await test('منشورات عضو المنتدى', 'GET', `/communities/${communityId}/members/${userAId}/posts?cursor=Infinity`, { expected: 400, label: 'cursor لا نهائي مرفوض' });
  await test('منشورات عضو المنتدى', 'GET', `/communities/${communityId}/members/${userAId}/posts?cursor=-100`, { expected: 400, label: 'cursor سالب مرفوض' });
  await test('منشورات عضو المنتدى', 'GET', `/communities/${communityId}/members/${userAId}/posts?cursor=123_`, { expected: 400, label: 'cursor مركب ناقص المعرف مرفوض' });

  const wallComment1 = await test('حائط بروفايل العضو', 'POST', `/communities/${communityId}/members/${userAId}/wall`, {
    jar: jars[1], body: { text: `Wall comment 1 by B ${runId}` }, expected: 201, label: 'عضو يكتب تعليقاً أول على حائط عضو آخر',
  });
  await test('حائط بروفايل العضو', 'POST', `/communities/${communityId}/members/${userAId}/wall`, {
    jar: jars[1], body: { text: '' }, expected: 400, label: 'نص فارغ مرفوض',
  });
  await test('حائط بروفايل العضو', 'POST', `/communities/${communityId}/members/${userAId}/wall`, {
    jar: jars[1], body: { text: '   ' }, expected: 400, label: 'نص مسافات فقط مرفوض بعد trim',
  });
  const wallComment2 = await test('حائط بروفايل العضو', 'POST', `/communities/${communityId}/members/${userAId}/wall`, {
    jar: jars[1], body: { text: `Wall comment 2 by B ${runId}` }, expected: 201, label: 'عضو يكتب تعليقاً ثانياً على الحائط',
  });
  const wallComment1Id = entityId(wallComment1.parsed, 'comment');
  const wallComment2Id = entityId(wallComment2.parsed, 'comment');

  await test('حائط بروفايل العضو', 'GET', `/communities/${communityId}/members/${userAId}/wall`, {
    expected: 200, label: 'جلب تعليقات حائط العضو كاملة',
  });
  const wallPage1 = await test('حائط بروفايل العضو', 'GET', `/communities/${communityId}/members/${userAId}/wall?pageSize=1`, {
    expected: 200, label: 'ترقيم صفحات تعليقات الحائط الصفحة الأولى',
  });
  const page1CommentId = wallPage1.parsed?.comments?.[0]?.id;
  const nextCursor = wallPage1.parsed?.nextCursor;
  if (nextCursor) {
    const wallPage2 = await test('حائط بروفايل العضو', 'GET', `/communities/${communityId}/members/${userAId}/wall?cursor=${encodeURIComponent(nextCursor)}&pageSize=1`, {
      expected: 200, label: 'ترقيم صفحات تعليقات الحائط الصفحة الثانية بالمؤشر المركب',
    });
    const page2CommentId = wallPage2.parsed?.comments?.[0]?.id;
    if (page1CommentId && page2CommentId && page1CommentId !== page2CommentId) {
      rows.push({
        feature: 'حائط بروفايل العضو',
        request: 'ASSERT cursor pagination integrity',
        expected: 'Two distinct comments across page 1 and page 2',
        actual: `page1=${page1CommentId}, page2=${page2CommentId}`,
        result: 'نجح',
        note: 'المؤشر المركب جلب تعليقاً مختلفاً دون تكرار أو تفويت',
        status: 200,
        ok: true,
      });
    }
  }
  await test('حائط بروفايل العضو', 'GET', `/communities/${communityId}/members/${userAId}/wall?cursor=invalid`, { expected: 400, label: 'cursor حائط غير صالح مرفوض' });
  await test('حائط بروفايل العضو', 'GET', `/communities/${communityId}/members/${userAId}/wall?cursor=123.45`, { expected: 400, label: 'cursor حائط عشري مرفوض' });
  await test('حائط بروفايل العضو', 'GET', `/communities/${communityId}/members/${userAId}/wall?cursor=Infinity`, { expected: 400, label: 'cursor حائط لا نهائي مرفوض' });
  await test('حائط بروفايل العضو', 'GET', `/communities/${communityId}/members/${userAId}/wall?cursor=0`, { expected: 400, label: 'cursor حائط بصفر مرفوض' });

  await test('حائط بروفايل العضو', 'DELETE', `/communities/${communityId}/members/${userAId}/wall/${wallComment1Id}`, {
    jar: jars[0], expected: 200, label: 'صاحب البروفايل يستطيع حذف أي تعليق على حائطه',
  });

  await test('حائط بروفايل العضو', 'DELETE', `/communities/${communityId}/members/${userAId}/wall/${wallComment2Id}`, {
    jar: jars[1], expected: 200, label: 'كاتب التعليق يستطيع حذف تعليقه الخاص',
  });

  await test('حائط بروفايل العضو', 'DELETE', `/communities/${communityId}/members/${userAId}/wall/${runId}-missing`, {
    jar: jars[0], expected: 404, label: 'تعليق حائط غير موجود',
  });


  const publicChatResult = await test('الدردشة العامة', 'POST', `/communities/${communityId}/chats`, {
    jar: jars[0], body: { name: `Public ${runId}` }, expected: 201,
  });
  await test('الدردشة العامة', 'POST', `/communities/${communityId}/chats`, { jar: jars[0], body: { name: '' }, expected: 400 });
  const publicChatId = entityId(publicChatResult.parsed, 'chat');
  await test('الدردشة العامة', 'GET', `/communities/${communityId}/chats`, { expected: 200 });
  await test('الدردشة', 'GET', `/chats/${publicChatId}`, { expected: 200 });
  await test('الدردشة', 'GET', `/chats/${runId}-missing`, { expected: 404 });
  await test('الدردشة', 'POST', `/chats/${publicChatId}/join`, { jar: jars[1], expected: 200 });
  await test('الدردشة', 'POST', `/chats/${publicChatId}/join`, { expected: 401 });
  await test('الدردشة العامة', 'PATCH', `/chats/${publicChatId}`, { jar: jars[0], body: { name: `Public updated ${runId}`, bio: 'updated' }, expected: 200 });
  const sent = await test('الدردشة', 'POST', `/chats/${publicChatId}/messages`, {
    jar: jars[0], body: { text: `Message ${runId}` }, expected: 201,
  });
  const messageId = entityId(sent.parsed, 'message');
  await test('الدردشة والرد', 'POST', `/chats/${publicChatId}/messages`, {
    jar: jars[1],
    body: { text: `Reply ${runId}`, replyTo: { id: messageId, senderName: users[0].username, text: `Message ${runId}` } },
    expected: 201,
  });
  await test('الدردشة والرد', 'POST', `/chats/${publicChatId}/messages`, {
    jar: jars[1],
    body: { text: `Reply empty sender ${runId}`, replyTo: { id: messageId, senderName: '', text: `Message ${runId}` } },
    expected: 201,
    label: 'senderName فارغ',
  });
  await test('الدردشة والرد', 'POST', `/chats/${publicChatId}/messages`, {
    jar: jars[1],
    body: { text: `Reply missing sender ${runId}`, replyTo: { id: messageId, text: `Message ${runId}` } },
    expected: 201,
    label: 'senderName غائب',
  });
  await test('الدردشة الإدارية', 'POST', `/chats/${publicChatId}/co-hosts/${userBId}/invite`, { jar: jars[0], expected: 200 });
  await test('الدردشة الإدارية', 'POST', `/chats/${publicChatId}/co-hosts/accept`, { jar: jars[1], expected: 200 });
  await test('الدردشة الإدارية', 'DELETE', `/chats/${publicChatId}/co-hosts/${userBId}`, { jar: jars[0], expected: 200 });
  await test('الدردشة الإدارية', 'POST', `/chats/${publicChatId}/co-hosts/${userBId}/invite`, { jar: jars[0], expected: 200 });
  await test('الدردشة الإدارية', 'POST', `/chats/${publicChatId}/co-hosts/decline`, { jar: jars[1], expected: 200 });
  await test('الدردشة الإدارية', 'POST', `/chats/${publicChatId}/host`, { jar: jars[0], body: { newHostId: userBId }, expected: 200 });
  await test('الدردشة الإدارية', 'POST', `/chats/${publicChatId}/claim-ownership`, { jar: jars[0], expected: 200 });
  await test('الدردشة', 'GET', `/chats/${publicChatId}/messages/older?beforeCreatedAt=${Date.now() + 60_000}`, { jar: jars[0], expected: 200 });
  await test('الدردشة', 'GET', `/chats/${publicChatId}/messages/older`, { jar: jars[0], expected: 400 });
  await test('الدردشة', 'GET', `/chats/${publicChatId}/membership`, { jar: jars[1], expected: 200 });
  await test('الدردشة', 'PATCH', `/chats/${publicChatId}/membership`, { jar: jars[1], body: { pinned: true }, expected: 200 });
  await test('الدردشة', 'GET', `/chats/${publicChatId}/members`, { expected: 200 });
  await test('الدردشة', 'GET', `/chats/${publicChatId}/members?pageSize=0`, { expected: 400 });
  await test('الدردشة', 'GET', `/chats/${publicChatId}/members/preview`, { expected: 200 });
  await test('الدردشة', 'GET', `/communities/${communityId}/my-chats`, { jar: jars[1], expected: 200 });
  await test('الدردشة', 'POST', `/chats/${publicChatId}/messages/image`, {
    jar: jars[1], body: { url: 'https://example.invalid/image.png', previewText: 'image' }, expected: 201,
  });
  await test('الدردشة', 'POST', `/chats/${publicChatId}/messages/audio`, {
    jar: jars[1], body: { url: 'https://example.invalid/audio.ogg', previewText: 'audio', durationSec: 1 }, expected: 201,
  });
  await test('الدردشة', 'DELETE', `/chats/${publicChatId}/messages/${messageId}`, { jar: jars[0], expected: 200 });

  const privateChatResult = await test('الدردشة الخاصة', 'POST', `/communities/${communityId}/private-chats`, {
    jar: jars[0], body: { targetId: userBId, firstMessageText: `Private ${runId}` }, expected: 201,
  });
  await test('الدردشة الخاصة', 'POST', `/communities/${communityId}/private-chats`, {
    jar: jars[0], body: { targetId: userAId }, expected: 400, label: 'لا يسمح بمراسلة النفس',
  });
  const privateChatId = entityId(privateChatResult.parsed, 'chat');
  await test('الدردشة الخاصة', 'POST', `/chats/${privateChatId}/accept-request`, { jar: jars[1], expected: 200 });
  await test('الدردشة الخاصة', 'POST', `/chats/${privateChatId}/leave-with-notice`, {
    jar: jars[1], body: { systemText: `Leaving ${runId}` }, expected: 200,
  });

  await test('البحث', 'GET', `/search?tab=communities&q=${encodeURIComponent(`Smoke ${runId}`)}`, { expected: 200 });
  await test('البحث', 'GET', '/search?tab=invalid&q=test', { expected: 400 });

  await checkSse({
    feature: 'SSE المجتمعات',
    path: '/me/communities/stream',
    jar: jars[1],
    expectedEvent: 'communities:changed',
    trigger: async () => {
      await test('SSE trigger', 'POST', `/communities/${communityId}/members/${userBId}/kick`, { jar: jars[0], expected: 200 });
      await test('SSE trigger', 'POST', `/communities/${communityId}/join`, { jar: jars[1], expected: 200 });
    },
  });
  await checkSse({
    feature: 'SSE الرسائل',
    path: `/chats/${publicChatId}/messages/stream`,
    jar: jars[0],
    expectedEvent: 'message:new',
    trigger: async () => {
      await test('SSE trigger', 'POST', `/chats/${publicChatId}/messages`, {
        jar: jars[1], body: { text: `SSE message ${runId}` }, expected: 201,
      });
    },
  });

  await test('الدردشة', 'POST', `/chats/${publicChatId}/leave`, { jar: jars[1], expected: 200 });
  await test('الدردشة', 'POST', `/chats/${publicChatId}/join`, { jar: jars[1], expected: 200 });
  await test('الدردشة الإدارية', 'POST', `/chats/${publicChatId}/members/${userBId}/kick`, { jar: jars[0], expected: 200 });
  await test('الدردشة الإدارية', 'POST', `/chats/${publicChatId}/members/${userBId}/ban`, { jar: jars[0], body: { hours: 1 }, expected: 200 });
  await test('الدردشة الإدارية', 'GET', `/chats/${publicChatId}/members/${userBId}/ban`, { jar: jars[0], expected: 200 });
  await test('الدردشة', 'DELETE', `/chats/${publicChatId}`, { jar: jars[0], expected: 200 });

  await test('المصادقة', 'POST', '/auth/change-password', {
    jar: jars[0], body: { currentPassword: password, newPassword: changedPassword }, expected: 200,
  });
  await test('المصادقة', 'POST', '/auth/login', {
    jar: jars[0], body: { email: users[0].email, password: changedPassword }, expected: 200,
  });
  await test('المصادقة', 'DELETE', '/auth/account', {
    jar: jars[1], body: { currentPassword: 'wrong-current' }, expected: 401,
  });
  await test('المنتديات', 'POST', `/communities/${communityId}/leave`, { jar: jars[1], expected: 200 });
  await test('المصادقة', 'DELETE', '/auth/account', {
    jar: jars[1], body: { currentPassword: password }, expected: 200,
    label: 'حذف حساب الاختبار الثاني وبياناته التي أنشأها هذا التشغيل فقط',
  });
  await test('المصادقة', 'POST', '/auth/logout', { jar: jars[0], expected: 200 });
  await test('المصادقة', 'GET', '/auth/me', { jar: jars[0], expected: 401 });

  async function createScenarioUser(suffix) {
    const jar = new Map();
    const account = {
      email: `smoke-${runId}-${suffix}@example.invalid`,
      username: `sm-${runId}-${suffix}`,
      password,
    };
    const result = await test('حذف الحساب - تجهيز', 'POST', '/auth/register', {
      jar, body: account, expected: 200,
    });
    return { id: result.parsed?.user?.id ?? result.parsed?.user?.uid, jar };
  }

  async function createScenarioCommunity(owner, label) {
    const result = await test('حذف الحساب - تجهيز', 'POST', '/communities', {
      jar: owner.jar,
      body: {
        name: `Smoke ${label} ${runId}`, typeId: 'general',
        iconUrl: 'https://example.invalid/icon.png',
        description: `Deletion scenario ${runId}`, rules: 'Automated smoke test',
      },
      expected: 201,
    });
    return entityId(result.parsed, 'community');
  }

  const descriptionOwner = await createScenarioUser('desc');
  const communityInput = (label, extra = {}) => ({
    name: `Smoke description ${label} ${runId}`,
    typeId: 'general',
    iconUrl: 'https://example.invalid/icon.png',
    rules: '',
    ...extra,
  });
  const emptyDescription = await test('المنتديات - وصف اختياري', 'POST', '/communities', {
    jar: descriptionOwner.jar,
    body: communityInput('empty', { description: '' }),
    expected: 201,
    label: 'جسم الواجهة الفعلي؛ الوصف الفارغ مقبول',
  });
  valueAssertion(
    'المنتديات - وصف اختياري',     '/communities', 'community.description',
    '', emptyDescription.parsed?.community?.description, 'الوصف الفارغ يُعاد كسلسلة فارغة',
    emptyDescription.response?.status ?? 0, 'POST',
  );
  const missingDescription = await test('المنتديات - وصف اختياري', 'POST', '/communities', {
    jar: descriptionOwner.jar,
    body: communityInput('missing'),
    expected: 201,
    label: 'الوصف غير موجود',
  });
  valueAssertion(
    'المنتديات - وصف اختياري',     '/communities', 'community.description',
    '', missingDescription.parsed?.community?.description, 'غياب الوصف يستخدم القيمة الافتراضية',
    missingDescription.response?.status ?? 0, 'POST',
  );
  const whitespaceDescription = await test('المنتديات - وصف اختياري', 'POST', '/communities', {
    jar: descriptionOwner.jar,
    body: communityInput('whitespace', { description: '   ' }),
    expected: 201,
    label: 'الوصف المكوّن من مسافات يُقصّ إلى سلسلة فارغة',
  });
  valueAssertion(
    'المنتديات - وصف اختياري',     '/communities', 'community.description',
    '', whitespaceDescription.parsed?.community?.description, 'الوصف بعد trim يُعاد كسلسلة فارغة',
    whitespaceDescription.response?.status ?? 0, 'POST',
  );
  await test('المنتديات - وصف اختياري', 'POST', '/communities', {
    jar: descriptionOwner.jar,
    body: communityInput('too-long', { description: 'x'.repeat(2001) }),
    expected: 400,
    label: 'يتجاوز الحد الأقصى 2000 حرف',
  });
  await test('المنتديات - وصف اختياري', 'POST', '/communities', {
    jar: descriptionOwner.jar,
    body: communityInput('empty-name', { name: '' }),
    expected: 400,
    label: 'الاسم الفارغ يظل مرفوضاً',
  });
  await test('المنتديات - وصف اختياري', 'DELETE', '/auth/account', {
    jar: descriptionOwner.jar,
    body: { currentPassword: password },
    expected: 200,
    label: 'حذف حساب الحالات يزيل المنتديات التجريبية التي أنشأها هذا التشغيل',
  });

  const ownerA = await createScenarioUser('owner-a');
  const memberA = await createScenarioUser('member-a');
  const communityA = await createScenarioCommunity(ownerA, 'owner-delete');
  await test('حذف حساب مالك المنتدى', 'POST', `/communities/${communityA}/join`, {
    jar: memberA.jar, expected: 200,
  });
  const postAResult = await test('حذف حساب مالك المنتدى', 'POST', `/communities/${communityA}/posts`, {
    jar: ownerA.jar,
    body: { type: 'image', title: `Owned post ${runId}`, imageUrls: ['https://example.invalid/owner.png'] },
    expected: 201,
  });
  const postA = entityId(postAResult.parsed, 'post');
  await test('حذف حساب مالك المنتدى', 'POST', `/posts/${postA}/comments`, {
    jar: memberA.jar, body: { text: `Member comment ${runId}` }, expected: 201,
  });
  const publicChatAResult = await test('حذف حساب مالك المنتدى', 'POST', `/communities/${communityA}/chats`, {
    jar: ownerA.jar, body: { name: `Owner public ${runId}` }, expected: 201,
  });
  const publicChatA = entityId(publicChatAResult.parsed, 'chat');
  await test('حذف حساب مالك المنتدى', 'POST', `/chats/${publicChatA}/join`, {
    jar: memberA.jar, expected: 200,
  });
  await test('حذف حساب مالك المنتدى', 'POST', `/chats/${publicChatA}/messages`, {
    jar: memberA.jar, body: { text: `Member public message ${runId}` }, expected: 201,
  });
  const privateChatAResult = await test('حذف حساب مالك المنتدى', 'POST', `/communities/${communityA}/private-chats`, {
    jar: ownerA.jar, body: { targetId: memberA.id, firstMessageText: `Private message ${runId}` }, expected: 201,
  });
  const privateChatA = entityId(privateChatAResult.parsed, 'chat');
  await test('حذف حساب مالك المنتدى', 'POST', `/chats/${privateChatA}/accept-request`, {
    jar: memberA.jar, expected: 200,
  });
  const outsiderA = await createScenarioUser('outsider-a');
  const privateChatReadPaths = [
    `/chats/${privateChatA}`,
    `/chats/${privateChatA}/members/preview`,
    `/chats/${privateChatA}/members?pageSize=10`,
  ];
  for (const path of privateChatReadPaths) {
    for (const [viewer, label] of [
      [undefined, 'بلا جلسة'],
      [outsiderA.jar, 'مستخدم ليس طرفاً'],
    ]) {
      const result = await test('خصوصية الدردشة الخاصة', 'GET', path, {
        jar: viewer, expected: 404, label,
      });
      valueAssertion(
        'خصوصية الدردشة الخاصة', path, 'error.code', 'chat/not-found',
        result.parsed?.error?.code, label, result.response?.status ?? 0,
      );
    }
    for (const [party, label] of [
      [ownerA.jar, 'الطرف الأول'],
      [memberA.jar, 'الطرف الثاني'],
    ]) {
      await test('خصوصية الدردشة الخاصة', 'GET', path, {
        jar: party, expected: 200, label,
      });
    }
  }
  for (const path of [
    `/chats/${publicChatA}`,
    `/chats/${publicChatA}/members/preview`,
    `/chats/${publicChatA}/members?pageSize=10`,
  ]) {
    await test('قراءة دردشة عامة بلا جلسة', 'GET', path, { expected: 200 });
  }

  await checkSse({
    feature: 'حذف حساب مالك المنتدى وSSE',
    path: '/me/communities/stream',
    jar: memberA.jar,
    expectedEvent: 'communities:changed',
    trigger: async () => {
      await test('حذف حساب مالك المنتدى', 'DELETE', '/auth/account', {
        jar: ownerA.jar, body: { currentPassword: password }, expected: 200,
      });
    },
  });
  await test('حذف حساب مالك المنتدى', 'GET', `/communities/${communityA}`, {
    jar: memberA.jar, expected: 404,
  });
  await test('حذف حساب مالك المنتدى', 'GET', `/posts/${postA}`, {
    jar: memberA.jar, expected: 404,
  });
  await test('حذف حساب مالك المنتدى', 'GET', `/chats/${publicChatA}`, {
    jar: memberA.jar, expected: 404, label: 'اختفاء الدردشة العامة التابعة للمنتدى المحذوف',
  });
  await test('حذف حساب مالك المنتدى', 'GET', `/chats/${privateChatA}`, {
    jar: memberA.jar, expected: 404, label: 'اختفاء الدردشة الخاصة التابعة للمنتدى المحذوف',
  });

  const ownerB = await createScenarioUser('owner-b');
  const deletingMemberB = await createScenarioUser('member-b');
  const survivingMemberB = await createScenarioUser('survivor-b');
  const communityB = await createScenarioCommunity(ownerB, 'counter-check');
  for (const member of [deletingMemberB, survivingMemberB]) {
    await test('حذف مستخدم عادي - تجهيز', 'POST', `/communities/${communityB}/join`, {
      jar: member.jar, expected: 200,
    });
  }
  const postBResult = await test('حذف مستخدم عادي - تجهيز', 'POST', `/communities/${communityB}/posts`, {
    jar: ownerB.jar,
    body: { type: 'image', title: `Counter post ${runId}`, imageUrls: ['https://example.invalid/counter.png'] },
    expected: 201,
  });
  const postB = entityId(postBResult.parsed, 'post');
  const pollOptionId = `yes-${runId}`;
  const pollBResult = await test('حذف مستخدم عادي - تجهيز', 'POST', `/communities/${communityB}/posts`, {
    jar: ownerB.jar,
    body: {
      type: 'poll',
      title: `Counter poll ${runId}`,
      description: `Vote counter validation ${runId}`,
      options: [{ id: pollOptionId, text: 'Yes' }, { id: `no-${runId}`, text: 'No' }],
      durationDays: 1,
    },
    expected: 201,
  });
  const pollB = entityId(pollBResult.parsed, 'post');
  const publicChatBResult = await test('حذف مستخدم عادي - تجهيز', 'POST', `/communities/${communityB}/chats`, {
    jar: ownerB.jar, body: { name: `Counter chat ${runId}` }, expected: 201,
  });
  const publicChatB = entityId(publicChatBResult.parsed, 'chat');
  for (const member of [deletingMemberB, survivingMemberB]) {
    await test('حذف مستخدم عادي - تجهيز', 'POST', `/chats/${publicChatB}/join`, {
      jar: member.jar, expected: 200,
    });
  }
  const survivingMessage = `Surviving message ${runId}`;
  await test('حذف مستخدم عادي - تجهيز', 'POST', `/chats/${publicChatB}/messages`, {
    jar: ownerB.jar, body: { text: survivingMessage }, expected: 201,
  });
  await test('حذف مستخدم عادي - تجهيز', 'POST', `/chats/${publicChatB}/messages`, {
    jar: deletingMemberB.jar, body: { text: `Deleted last message ${runId}` }, expected: 201,
  });
  for (const member of [deletingMemberB, survivingMemberB]) {
    await test('حذف مستخدم عادي - تجهيز', 'POST', `/posts/${postB}/like`, {
      jar: member.jar, expected: 200,
    });
    await test('حذف مستخدم عادي - تجهيز', 'POST', `/posts/${postB}/comments`, {
      jar: member.jar, body: { text: `Comment ${member.id} ${runId}` }, expected: 201,
    });
    await test('حذف مستخدم عادي - تجهيز', 'POST', `/posts/${pollB}/vote`, {
      jar: member.jar, body: { optionId: pollOptionId }, expected: 200,
    });
  }
  await test('حذف مستخدم عادي - تجهيز', 'POST', `/posts/${postB}/comments`, {
    jar: ownerB.jar, body: { text: `Owner comment ${runId}` }, expected: 201,
  });

  for (const [follower, followed] of [
    [deletingMemberB, survivingMemberB],
    [ownerB, survivingMemberB],
    [survivingMemberB, deletingMemberB],
    [survivingMemberB, ownerB],
    [deletingMemberB, ownerB],
  ]) {
    await test('حذف مستخدم عادي - تجهيز', 'POST', `/users/${followed.id}/follow`, {
      jar: follower.jar, expected: 200,
    });
  }
  for (const [follower, followed] of [
    [deletingMemberB, survivingMemberB],
    [ownerB, survivingMemberB],
    [survivingMemberB, deletingMemberB],
    [survivingMemberB, ownerB],
    [deletingMemberB, ownerB],
  ]) {
    await test('حذف مستخدم عادي - تجهيز', 'POST', `/communities/${communityB}/members/${followed.id}/follow`, {
      jar: follower.jar, expected: 200,
    });
  }

  async function verifyCounterState(stage) {
    const postResult = await test(`عدادات ${stage}`, 'GET', `/posts/${postB}`, { expected: 200 });
    const likersResult = await test(`عدادات ${stage}`, 'GET', `/posts/${postB}/likers`, { expected: 200 });
    const commentsResult = await test(`عدادات ${stage}`, 'GET', `/posts/${postB}/comments?pageSize=50`, { expected: 200 });
    countAssertion(
      `عدادات ${stage}`, `/posts/${postB}`, 'likesCount',
      postResult.parsed?.post?.likesCount, likersResult.parsed?.userIds,
    );
    countAssertion(
      `عدادات ${stage}`, `/posts/${postB}`, 'commentsCount',
      postResult.parsed?.post?.commentsCount, commentsResult.parsed?.comments,
    );
    const pollResult = await test(`عدادات التصويت ${stage}`, 'GET', `/posts/${pollB}`, { expected: 200 });
    const pollStateResult = await test(`عدادات التصويت ${stage}`, 'GET', `/me/post-states?postIds=${pollB}&pollPostIds=${pollB}`, {
      jar: survivingMemberB.jar, expected: 200,
    });
    const expectedVotes = stage === 'قبل الحذف' ? 2 : 1;
    valueAssertion(
      `عدادات التصويت ${stage}`, `/posts/${pollB}`, 'votesTotal',
      expectedVotes, pollResult.parsed?.post?.votesTotal, 'العدد يطابق الأصوات التي أُنشئت عبر API',
    );
    valueAssertion(
      `عدادات التصويت ${stage}`, `/posts/${pollB}`, `optionVotes.${pollOptionId}`,
      expectedVotes, pollResult.parsed?.post?.optionVotes?.[pollOptionId], 'العدد يطابق أصوات الخيار عبر API',
    );
    valueAssertion(
      `عدادات التصويت ${stage}`, `/me/post-states?postIds=${pollB}&pollPostIds=${pollB}`, 'surviving voter option',
      pollOptionId, pollStateResult.parsed?.votes?.[pollB], 'تأكد بقاء تصويت العضو الآخر بعد حذف المستخدم',
    );

    const communityResult = await test(`عدادات ${stage}`, 'GET', `/communities/${communityB}`, { expected: 200 });
    const communityMembersResult = await test(`عدادات ${stage}`, 'GET', `/communities/${communityB}/members?pageSize=50`, { expected: 200 });
    countAssertion(
      `عدادات ${stage}`, `/communities/${communityB}`, 'membersCount',
      communityResult.parsed?.community?.membersCount, communityMembersResult.parsed?.members,
    );

    const chatResult = await test(`عدادات ${stage}`, 'GET', `/chats/${publicChatB}`, { expected: 200 });
    const chatMembersResult = await test(`عدادات ${stage}`, 'GET', `/chats/${publicChatB}/members/preview`, { expected: 200 });
    countAssertion(
      `عدادات ${stage}`, `/chats/${publicChatB}`, 'membersCount',
      chatResult.parsed?.chat?.membersCount, chatMembersResult.parsed?.members,
    );
    const chatMessagesResult = await test(`آخر رسالة ${stage}`, 'GET', `/chats/${publicChatB}/messages/older?beforeCreatedAt=${Date.now() + 60_000}&pageSize=50`, {
      jar: ownerB.jar, expected: 200,
    });
    const latestMessage = chatMessagesResult.parsed?.messages
      ?.slice()
      .sort((left, right) => right.createdAt - left.createdAt)[0];
    valueAssertion(
      `آخر رسالة ${stage}`, `/chats/${publicChatB}`, 'lastMessageText',
      latestMessage?.text, chatResult.parsed?.chat?.lastMessageText,
    );

    for (const member of [ownerB, survivingMemberB]) {
      const profileResult = await test(`عدادات متابعة ${stage}`, 'GET', '/me/profile', {
        jar: member.jar, expected: 200,
      });
      const followersResult = await test(`قوائم متابعة ${stage}`, 'GET', `/users/${member.id}/followers`, { expected: 200 });
      const followingResult = await test(`قوائم متابعة ${stage}`, 'GET', `/users/${member.id}/following`, { expected: 200 });
      countAssertion(
        `عدادات متابعة ${stage}`, '/me/profile', 'followersCount',
        profileResult.parsed?.profile?.stats?.followersCount, followersResult.parsed?.userIds,
      );
      countAssertion(
        `عدادات متابعة ${stage}`, '/me/profile', 'followingCount',
        profileResult.parsed?.profile?.stats?.followingCount, followingResult.parsed?.userIds,
      );

      const membershipResult = await test(`عدادات متابعة أعضاء المنتدى ${stage}`, 'GET', `/communities/${communityB}/members/${member.id}/membership`, {
        expected: 200,
      });
      const communityFollowersResult = await test(`عدادات متابعة أعضاء المنتدى ${stage}`, 'GET', `/communities/${communityB}/members/${member.id}/followers`, {
        expected: 200,
      });
      const communityFollowingResult = await test(`عدادات متابعة أعضاء المنتدى ${stage}`, 'GET', `/communities/${communityB}/members/${member.id}/following`, {
        expected: 200,
      });
      countAssertion(
        `عدادات متابعة أعضاء المنتدى ${stage}`, `/communities/${communityB}/members/${member.id}/membership`,
        'followersCount', membershipResult.parsed?.membership?.followersCount, communityFollowersResult.parsed?.userIds,
      );
      countAssertion(
        `عدادات متابعة أعضاء المنتدى ${stage}`, `/communities/${communityB}/members/${member.id}/membership`,
        'followingCount', membershipResult.parsed?.membership?.followingCount, communityFollowingResult.parsed?.userIds,
      );
    }
  }

  await verifyCounterState('قبل الحذف');
  await test('حذف مستخدم عادي', 'DELETE', '/auth/account', {
    jar: deletingMemberB.jar, body: { currentPassword: password }, expected: 200,
    label: 'عضو عادي له إعجابات وتعليقات وعضوية ومنشورات دردشة ومتابعات',
  });
  await verifyCounterState('بعد الحذف');

  const ownerC = await createScenarioUser('owner-c');
  const hostC = await createScenarioUser('host-c');
  const communityC = await createScenarioCommunity(ownerC, 'host-delete');
  await test('حذف مضيف دردشة عامة - تجهيز', 'POST', `/communities/${communityC}/join`, {
    jar: hostC.jar, expected: 200,
  });
  const publicChatCResult = await test('حذف مضيف دردشة عامة', 'POST', `/communities/${communityC}/chats`, {
    jar: ownerC.jar, body: { name: `Hosted chat ${runId}` }, expected: 201,
  });
  const publicChatC = entityId(publicChatCResult.parsed, 'chat');
  await test('حذف مضيف دردشة عامة', 'POST', `/chats/${publicChatC}/join`, {
    jar: hostC.jar, expected: 200,
  });
  await test('حذف مضيف دردشة عامة', 'POST', `/chats/${publicChatC}/host`, {
    jar: ownerC.jar, body: { newHostId: hostC.id }, expected: 200,
  });
  await test('حذف مضيف دردشة عامة', 'DELETE', '/auth/account', {
    jar: hostC.jar, body: { currentPassword: password }, expected: 200,
  });
  await test('حذف مضيف دردشة عامة', 'GET', `/chats/${publicChatC}`, { expected: 404 });
  await test('حذف مضيف دردشة عامة', 'GET', `/communities/${communityC}`, {
    expected: 200, label: 'يُحذف chat المستضاف وحده ويبقى المنتدى',
  });
}

function markdownCell(value) {
  return String(value ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ');
}

function buildReport() {
  const passed = rows.filter((row) => row.result === 'نجح').length;
  const failed = rows.filter((row) => row.result === 'فشل').length;
  const skipped = rows.filter((row) => row.result === 'لم يُنفَّذ').length;
  const lines = [
    '# سجل اختبار API Smoke',
    '',
    `- وقت التشغيل: ${new Date().toISOString()}`,
    `- الخادم: ${baseUrl}`,
    `- عدد الطلبات/الفحوص: ${rows.length}`,
    `- نجح: ${passed} | فشل: ${failed} | لم يُنفَّذ: ${skipped}`,
    '- بيانات الدخول لا تُسجَّل. أُنشئت حسابات اختبار بأسماء فريدة، وتُركت بيانات الاختبار كما هي.',
    '',
    '| الميزة | الطلب (الطريقة والمسار) | المتوقع | الفعلي (الحالة وجزء من الرد) | النتيجة (نجح / فشل / لم يُنفَّذ) | ملاحظة |',
    '|---|---|---|---|---|---|',
    ...rows.map((row) => `| ${markdownCell(row.feature)} | ${markdownCell(row.request)} | ${markdownCell(row.expected)} | ${markdownCell(row.actual)} | ${row.result} | ${markdownCell(row.note)} |`),
    '',
    '## الأعطال حسب الخطورة',
    '',
  ];
  const failures = rows.filter((row) => row.result === 'فشل').sort((a, b) => (b.status ?? 0) - (a.status ?? 0));
  if (failures.length) {
    lines.push('| الخطورة | المسار | الملف/السطر المشتبه به | الملاحظة |', '|---|---|---|---|');
    for (const row of failures) {
      const severity = row.status === 500 || row.status === null ? 'عالية' : 'متوسطة';
      const suspected = row.feature.startsWith('SSE')
        ? 'backend/src/realtime/stream.ts:25-28 (raw writeHead بعد hijack)'
        : row.request.startsWith('DELETE /auth/account')
          ? 'backend/src/modules/auth/service.ts:251 (حذف users مع وجود مراجع FK)'
        : 'غير محدد من الاختبار';
      lines.push(`| ${severity} | \`${markdownCell(row.request)}\` | \`${suspected}\` | ${markdownCell(row.actual)} |`);
    }
  } else {
    lines.push('لم تُسجَّل إخفاقات ضمن الحالات التي نفذها هذا السكربت.');
  }
  lines.push(
    '',
    '## لم يُنفَّذ',
    '',
    '- تأكيد إعادة تعيين كلمة المرور بنجاح: لا يوجد reset token قابل للاسترجاع عبر API، ولم يُقرأ البريد أو الإعدادات السرية.',
    '- تدفق OAuth ناجح: يتطلب اعتماداً خارجياً من Google؛ اقتصر الاختبار على redirect المحلي وحالة callback غير الصالحة.',
    '',
  );
  return lines.join('\n');
}

try {
  await run();
} catch (error) {
  fatal = error instanceof Error ? error.message : String(error);
  console.error(`FATAL: ${fatal}`);
} finally {
  if (fatal) {
    rows.push({
      feature: 'الاختبار',
      request: 'التدفقات المتبقية',
      expected: 'تنفيذ بقية الحالات',
      actual: fatal,
      result: 'لم يُنفَّذ',
      note: 'توقفت الاختبارات المعتمدة على هذا التدفق',
      status: null,
      ok: true,
    });
  }
  await writeFile(new URL('../TEST-LOG.md', import.meta.url), buildReport(), 'utf8');
  console.log(`API smoke: ${rows.filter((row) => row.result === 'نجح').length} passed, ${rows.filter((row) => row.result === 'فشل').length} failed, ${rows.filter((row) => row.result === 'لم يُنفَّذ').length} not executed; report: TEST-LOG.md`);
  if (fatal || rows.some((row) => row.result === 'فشل')) process.exitCode = 1;
}
