/**
 * Shared harness for the API smoke suite (extracted from api-smoke.mjs, P2.5):
 * cookie jars, request recording/assertions, SSE reading, and report-row
 * collectors. The sequential journey itself stays in api-smoke.mjs by design
 * (later sections reuse accounts/entities created by earlier ones — see
 * docs/testing.md "حدود الاختبارات الحالية").
 */

export const baseUrl = (process.env.API_BASE_URL ?? 'http://localhost:8080').replace(/\/+$/, '');
const frontendOrigin = 'http://localhost:3000';

export const rows = [];

export function safeSnippet(value) {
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

export function cookieHeader(jar) {
  return [...jar.entries()].map(([name, value]) => `${name}=${value}`).join('; ');
}

export function updateCookies(response, jar) {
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

export async function recordRequest(feature, method, path, options = {}) {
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

export async function test(feature, method, path, options = {}) {
  const result = await recordRequest(feature, method, path, options);
  if (!result.ok) console.error(`FAIL ${method} ${path}: expected ${options.expected ?? 200}, got ${result.response?.status ?? 'network error'}`);
  return result;
}

export function notExecuted(feature, request, expected, note) {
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

export async function readSseEvent(reader, state, timeoutMs = 8_000) {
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

export async function checkSse({ feature, path, jar, trigger, expectedEvent }) {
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

export function entityId(value, key) {
  const id = value?.[key]?.id;
  if (typeof id !== 'string' || !id) throw new Error(`Missing ${key}.id from successful response`);
  return id;
}

export function countAssertion(feature, path, field, storedValue, rowsValue) {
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

export function valueAssertion(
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
