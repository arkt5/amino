import type { Page } from '@playwright/test';

/**
 * Shared helpers for the browser UI suite (extracted from workflows.spec.ts, P2.5):
 * browser evidence logging + diagnostics gate, Cloudinary upload stubbing,
 * and Mailpit probing. Workflow state (accounts, flows, report) stays in the
 * spec file; this module owns only stateless/mechanical helpers plus the
 * known-noise registry the diagnostics gate accumulates into.
 */

export type EvidenceEvent = { kind: string; detail: string };

export const knownNoise = new Set<string>();
export const mailpitBaseUrl = (process.env.MAILPIT_URL ?? 'http://localhost:8025').replace(/\/+$/, '');

export function safeUrl(raw: string): string {
  try {
    const url = new URL(raw);
    url.search = '';
    return `${url.origin}${url.pathname}`;
  } catch {
    return raw.split('?')[0] ?? raw;
  }
}

export function addBrowserLogging(page: Page, events: EvidenceEvent[]): void {
  page.on('console', (message) => {
    if (message.type() === 'error') events.push({ kind: 'console.error', detail: message.text() });
  });
  page.on('pageerror', (error) => events.push({ kind: 'pageerror', detail: error.message }));
  page.on('requestfailed', (request) => {
    events.push({
      kind: 'requestfailed',
      detail: `${request.method()} ${safeUrl(request.url())}: ${request.failure()?.errorText ?? 'failed'}`,
    });
  });
  page.on('request', (request) => {
    if (request.resourceType() === 'eventsource') {
      events.push({ kind: 'SSE request', detail: `${request.method()} ${safeUrl(request.url())}` });
    }
  });
  page.on('response', (response) => {
    if (response.request().resourceType() === 'eventsource') {
      events.push({ kind: 'SSE response', detail: `HTTP ${response.status()} ${safeUrl(response.url())}` });
    }
    if (response.status() >= 400) {
      events.push({
        kind: `HTTP ${response.status()}`,
        detail: `${response.request().method()} ${safeUrl(response.url())}`,
      });
    }
  });
}

export function escapeMarkdown(value: string): string {
  return value.replaceAll('|', '\\|').replaceAll('\n', '<br>');
}

export function stripAnsi(value: string): string {
  return value.replace(/\u001b\[[0-9;]*m/g, '');
}

export function eventsSince(offsets: number[], eventLogs: EvidenceEvent[][]): EvidenceEvent[] {
  return eventLogs.flatMap((items, index) => items.slice(offsets[index] ?? 0));
}

export function isExpectedBrowserNoise(event: EvidenceEvent, events: EvidenceEvent[]): boolean {
  const authNoise = events.some((item) =>
    item.kind === 'HTTP 401' && item.detail.includes('GET http://localhost:8080/auth/me'),
  );
  const iconNoise = events.some((item) =>
    item.kind === 'requestfailed' && item.detail.includes('https://example.invalid/icon.png'),
  );

  // Expected rejections whose browser "Failed to load resource" console line
  // carries no URL, so suppression is correlated with the HTTP event itself:
  // - POST /auth/refresh 400 before any session exists (no refresh cookie yet;
  //   documented correct behavior — the API smoke suite asserts the same).
  // - POST /auth/login 401 in the deleted-account flow, where rejection is the
  //   asserted outcome (the flow's own UI assertions still guard a real failure).
  // - POST /auth/password-reset/confirm 401 for the deliberately fake token in
  //   the reset flow, which asserts the server rejects it.
  const refreshNoise = events.some((item) =>
    item.kind === 'HTTP 400' && item.detail.includes('POST http://localhost:8080/auth/refresh'),
  );
  const login401Noise = events.some((item) =>
    item.kind === 'HTTP 401' && item.detail.includes('POST http://localhost:8080/auth/login'),
  );
  const resetConfirm401Noise = events.some((item) =>
    item.kind === 'HTTP 401' && item.detail.includes('POST http://localhost:8080/auth/password-reset/confirm'),
  );

  // Private-chat existence probe: opening the invite modal first GETs the
  // deterministic pair id (<uid>__<uid>); 404 chat/not-found is the designed
  // "no conversation yet" answer (chatService.getChat maps it to null).
  const privateChatProbeNoise = events.some((item) =>
    item.kind === 'HTTP 404' && /^GET http:\/\/localhost:8080\/chats\/[\w-]+__[\w-]+$/.test(item.detail),
  );

  if (event.kind === 'HTTP 404' && /^GET http:\/\/localhost:8080\/chats\/[\w-]+__[\w-]+$/.test(event.detail)) return true;
  if (event.kind === 'console.error' && privateChatProbeNoise && event.detail.includes('404 (Not Found)')) return true;
  if (event.kind === 'HTTP 401' && event.detail.includes('GET http://localhost:8080/auth/me')) return true;
  if (event.kind === 'console.error' && refreshNoise && event.detail.includes('400 (Bad Request)')) return true;
  if (event.kind === 'console.error' && login401Noise && event.detail.includes('401 (Unauthorized)')) return true;
  if (event.kind === 'console.error' && resetConfirm401Noise
    && (event.detail.includes('401 (Unauthorized)') || event.detail.includes('Confirm password reset error'))) return true;
  if (event.kind === 'requestfailed' && event.detail.includes('https://example.invalid/icon.png')) return true;
  if (event.kind === 'requestfailed'
    && event.detail.includes('GET http://localhost:8080/me/communities/stream: net::ERR_ABORTED')) return true;
  // Placeholder-icon load failures surface differently per environment:
  // ERR_TUNNEL_CONNECTION_FAILED behind a proxy, ERR_NAME_NOT_RESOLVED on
  // direct-DNS runners (observed on GitHub Actions) — both are the same
  // expected failure of the example.invalid placeholder, gated by iconNoise.
  if (event.kind === 'console.error' && iconNoise && /net::ERR_(TUNNEL_CONNECTION_FAILED|NAME_NOT_RESOLVED|INTERNET_DISCONNECTED)/.test(event.detail)) return true;
  if (event.kind === 'console.error' && authNoise && event.detail.includes('401 (Unauthorized)')) return true;
  return false;
}

export function unexpectedBrowserDiagnostics(offsets: number[], eventLogs: EvidenceEvent[][]): EvidenceEvent[] {
  const events = eventsSince(offsets, eventLogs);
  return events.filter((event) => {
    if (isExpectedBrowserNoise(event, events)) return false;
    if (event.kind === 'pageerror' || event.kind === 'console.error' || event.kind === 'requestfailed') return true;
    if (event.kind.startsWith('HTTP ')) {
      const status = Number(event.kind.slice(5));
      // 400/401/403 responses may be intentional validation/authentication outcomes;
      // a 404 or server error during a successful UI flow is not silently accepted.
      return status === 404 || status >= 500;
    }
    return false;
  });
}

export function evidenceSince(offsets: number[], eventLogs: EvidenceEvent[][]): string {
  const events = eventsSince(offsets, eventLogs);
  const authNoise = events.filter((event) =>
    event.kind === 'HTTP 401' && event.detail.includes('GET http://localhost:8080/auth/me'),
  );
  if (authNoise.length) knownNoise.add('GET /auth/me returned 401 before authentication.');
  const iconNoise = events.filter((event) =>
    event.kind === 'requestfailed' && event.detail.includes('https://example.invalid/icon.png'),
  );
  if (iconNoise.length) knownNoise.add('Known API-test placeholder icon failed to load.');
  const genericIconLoadErrors = iconNoise.length
    ? events.filter((event) => event.kind === 'console.error' && /net::ERR_(TUNNEL_CONNECTION_FAILED|NAME_NOT_RESOLVED|INTERNET_DISCONNECTED)/.test(event.detail))
    : [];
  if (genericIconLoadErrors.length) {
    knownNoise.add('Generic resource-load console errors occurred alongside the known placeholder-icon failures.');
  }
  const genericAuthErrors = authNoise.length
    ? events.filter((event) => event.kind === 'console.error' && event.detail.includes('401 (Unauthorized)'))
    : [];
  if (events.some((event) => event.kind === 'HTTP 400' && event.detail.includes('POST http://localhost:8080/auth/refresh'))) {
    knownNoise.add('POST /auth/refresh returned 400 before authentication (no refresh cookie yet — expected).');
  }
  if (events.some((event) => event.kind === 'HTTP 401' && event.detail.includes('POST http://localhost:8080/auth/login'))) {
    knownNoise.add('POST /auth/login returned 401 in a flow that expects the rejected login.');
  }
  if (events.some((event) => event.kind === 'HTTP 401' && event.detail.includes('POST http://localhost:8080/auth/password-reset/confirm'))) {
    knownNoise.add('POST /auth/password-reset/confirm returned 401 for the deliberately fake token.');
  }
  if (events.some((event) => event.kind === 'HTTP 404' && /^GET http:\/\/localhost:8080\/chats\/[\w-]+__[\w-]+$/.test(event.detail))) {
    knownNoise.add('GET /chats/<uid>__<uid> returned 404: the private-chat existence probe correctly found no conversation yet.');
  }
  const membershipStreamAborts = events.filter((event) =>
    event.kind === 'requestfailed'
    && event.detail.includes('GET http://localhost:8080/me/communities/stream: net::ERR_ABORTED'),
  );
  if (membershipStreamAborts.length) {
    knownNoise.add('Membership SSE requests were aborted while navigating away from their subscribed pages.');
  }

  const filtered = events.filter((event) => {
    if (isExpectedBrowserNoise(event, events)) return false;
    if (event.kind === 'HTTP 401' && event.detail.includes('GET http://localhost:8080/auth/me')) return false;
    if (event.kind === 'requestfailed' && event.detail.includes('https://example.invalid/icon.png')) return false;
    if (genericIconLoadErrors.includes(event)) return false;
    if (genericAuthErrors.includes(event)) return false;
    if (membershipStreamAborts.includes(event)) return false;
    return true;
  });
  return filtered
    .filter((event) => !event.kind.startsWith('SSE '))
    .map((event) => `${event.kind}: ${event.detail}`)
    .join('; ');
}

const cloudinaryMockedPages = new WeakSet<Page>();

export async function uploadCloudinaryImage(page: Page, input: ReturnType<Page['locator']>, file: {
  name: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<void> {
  // Intercept the unsigned Cloudinary upload so UI tests never depend on a
  // real Cloudinary account (P2.6): the app still exercises its full upload
  // code path, but the network call is stubbed with a deterministic payload.
  // The returned secure_url reuses the example.invalid placeholder the
  // diagnostics gate already tolerates failing to load as an <img>.
  if (!cloudinaryMockedPages.has(page)) {
    cloudinaryMockedPages.add(page);
    await page.route('https://api.cloudinary.com/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          secure_url: 'https://example.invalid/icon.png',
          url: 'https://example.invalid/icon.png',
          public_id: 'ui-test/icon',
          format: 'png',
          bytes: file.buffer.length,
          resource_type: 'image',
          created_at: new Date().toISOString(),
        }),
      });
    });
  }
  const uploadResponse = page.waitForResponse(
    (response) => response.url().includes('api.cloudinary.com') && response.request().method() === 'POST',
    { timeout: 60_000 },
  );
  const uploadFailure = page.waitForEvent('requestfailed', {
    predicate: (request) => request.url().includes('api.cloudinary.com') && request.method() === 'POST',
    timeout: 60_000,
  });
  await input.setInputFiles(file);
  const outcome = await Promise.race([
    uploadResponse.then((response) => ({ kind: 'response' as const, response })),
    uploadFailure.then((request) => ({ kind: 'failure' as const, request })),
  ]);
  if (outcome.kind === 'failure') {
    throw new Error(`Cloudinary upload network failure: ${outcome.request.failure()?.errorText ?? 'request failed'}`);
  }
  if (!outcome.response.ok()) {
    throw new Error(`Cloudinary upload returned HTTP ${outcome.response.status()}`);
  }
}

export async function getMailpitResponse(pathname: string): Promise<{ status: number; text: string; data: unknown }> {
  const response = await fetch(`${mailpitBaseUrl}${pathname}`, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(8_000),
  });
  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  return { status: response.status, text, data };
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null ? value as Record<string, unknown> : null;
}

export function collectStrings(value: unknown, output: string[] = []): string[] {
  if (typeof value === 'string') output.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, output));
  else if (typeof value === 'object' && value !== null) {
    Object.values(value).forEach((item) => collectStrings(item, output));
  }
  return output;
}
