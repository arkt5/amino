import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { test, expect, type BrowserContext, type Page } from '@playwright/test';

type EvidenceEvent = { kind: string; detail: string };
type FlowResult = {
  flow: string;
  steps: string;
  expected: string;
  actual: string;
  result: 'نجح' | 'فشل' | 'لم يُنفَّذ';
  evidence: string;
};

type SortableFlowResults = FlowResult[] & {
  toSorted(compareFn: (left: FlowResult, right: FlowResult) => number): FlowResult[];
};

const flows: FlowResult[] = [];
const password = 'AminoUi!2026Test';
let activePassword = password;
const suffix = randomBytes(4).toString('hex');
const accounts = [
  { username: `ui${suffix}a`, email: `amino-ui-${suffix}-a@example.invalid` },
  { username: `ui${suffix}b`, email: `amino-ui-${suffix}-b@example.invalid` },
];
const forumName = `UI Forum ${suffix}`;
const artifactDirectory = path.resolve('tests/ui/artifacts');
const knownNoise = new Set<string>();
const mailpitBaseUrl = (process.env.MAILPIT_URL ?? 'http://localhost:8025').replace(/\/+$/, '');

function safeUrl(raw: string): string {
  try {
    const url = new URL(raw);
    url.search = '';
    return `${url.origin}${url.pathname}`;
  } catch {
    return raw.split('?')[0] ?? raw;
  }
}

function addBrowserLogging(page: Page, events: EvidenceEvent[]): void {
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

async function register(page: Page, account: (typeof accounts)[number]): Promise<void> {
  await page.goto('/login');
  await page.getByRole('button', { name: 'إنشاء حساب', exact: true }).first().click();
  await page.getByPlaceholder('اسم المستخدم أو اللقب').fill(account.username);
  await page.getByPlaceholder('البريد الإلكتروني').fill(account.email);
  await page.getByPlaceholder(/كلمة المرور/).fill(password);
  await page.getByRole('button', { name: 'إنشاء حساب', exact: true }).last().click();
  await expect(page.getByRole('button', { name: 'User Profile' })).toBeVisible();
}

async function logout(page: Page, pass = activePassword): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: 'User Profile' }).click();
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByText('حساب', { exact: true }).click();
  await page.getByRole('button', { name: 'تسجيل الخروج', exact: true }).click();
  const currentPassword = page.locator('input[type="password"]').first();
  await expect(currentPassword).toBeVisible();
  await currentPassword.fill(pass);
  await page.getByRole('button', { name: 'تسجيل الخروج', exact: true }).last().click();
  await expect(page).toHaveURL(/\/login(?:$|[?#])/);
}

async function login(page: Page, account: (typeof accounts)[number], pass = password): Promise<void> {
  if (!new URL(page.url()).pathname.endsWith('/login')) await page.goto('/login');
  const emailInput = page.locator('input:not([type="password"]):visible').first();
  await emailInput.fill(account.email);
  await page.locator('input[type="password"]').first().fill(pass);
  await page.getByRole('button', { name: 'تسجيل الدخول', exact: true }).click();
  await expect.poll(async () =>
    (await page.getByRole('button', { name: 'User Profile' }).count())
    + (await page.getByText(account.username, { exact: true }).count()),
  ).toBeGreaterThan(0);
}

function escapeMarkdown(value: string): string {
  return value.replaceAll('|', '\\|').replaceAll('\n', '<br>');
}

function stripAnsi(value: string): string {
  return value.replace(/\u001b\[[0-9;]*m/g, '');
}

function eventsSince(offsets: number[], eventLogs: EvidenceEvent[][]): EvidenceEvent[] {
  return eventLogs.flatMap((items, index) => items.slice(offsets[index] ?? 0));
}

function isExpectedBrowserNoise(event: EvidenceEvent, events: EvidenceEvent[]): boolean {
  const authNoise = events.some((item) =>
    item.kind === 'HTTP 401' && item.detail.includes('GET http://localhost:8080/auth/me'),
  );
  const iconNoise = events.some((item) =>
    item.kind === 'requestfailed' && item.detail.includes('https://example.invalid/icon.png'),
  );

  if (event.kind === 'HTTP 401' && event.detail.includes('GET http://localhost:8080/auth/me')) return true;
  if (event.kind === 'requestfailed' && event.detail.includes('https://example.invalid/icon.png')) return true;
  if (event.kind === 'requestfailed'
    && event.detail.includes('GET http://localhost:8080/me/communities/stream: net::ERR_ABORTED')) return true;
  if (event.kind === 'console.error' && iconNoise && event.detail.includes('net::ERR_TUNNEL_CONNECTION_FAILED')) return true;
  if (event.kind === 'console.error' && authNoise && event.detail.includes('401 (Unauthorized)')) return true;
  return false;
}

function unexpectedBrowserDiagnostics(offsets: number[], eventLogs: EvidenceEvent[][]): EvidenceEvent[] {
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

function evidenceSince(offsets: number[], eventLogs: EvidenceEvent[][]): string {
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
    ? events.filter((event) => event.kind === 'console.error' && event.detail.includes('net::ERR_TUNNEL_CONNECTION_FAILED'))
    : [];
  if (genericIconLoadErrors.length) {
    knownNoise.add('Generic resource-load console errors occurred alongside the known placeholder-icon failures.');
  }
  const genericAuthErrors = authNoise.length
    ? events.filter((event) => event.kind === 'console.error' && event.detail.includes('401 (Unauthorized)'))
    : [];
  const membershipStreamAborts = events.filter((event) =>
    event.kind === 'requestfailed'
    && event.detail.includes('GET http://localhost:8080/me/communities/stream: net::ERR_ABORTED'),
  );
  if (membershipStreamAborts.length) {
    knownNoise.add('Membership SSE requests were aborted while navigating away from their subscribed pages.');
  }

  const filtered = events.filter((event) => {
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

async function uploadCloudinaryImage(page: Page, input: ReturnType<Page['locator']>, file: {
  name: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<void> {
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

async function getMailpitResponse(pathname: string): Promise<{ status: number; text: string; data: unknown }> {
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

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null ? value as Record<string, unknown> : null;
}

function collectStrings(value: unknown, output: string[] = []): string[] {
  if (typeof value === 'string') output.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, output));
  else if (typeof value === 'object' && value !== null) {
    Object.values(value).forEach((item) => collectStrings(item, output));
  }
  return output;
}

function suspectedFile(flow: FlowResult): string {
  const match = `${flow.actual}\n${flow.evidence}`.match(/(?:src|tests)\/[\w./-]+\.(?:tsx?|mjs|js)/);
  return match?.[0] ?? 'غير محدد من اختبار المتصفح';
}

async function writeReport(): Promise<void> {
  const counts = {
    total: flows.length,
    passed: flows.filter((flow) => flow.result === 'نجح').length,
    failed: flows.filter((flow) => flow.result === 'فشل').length,
    notRun: flows.filter((flow) => flow.result === 'لم يُنفَّذ').length,
  };
  const rows = flows.map((flow) =>
    `| ${escapeMarkdown(flow.flow)} | ${escapeMarkdown(flow.steps)} | ${escapeMarkdown(flow.expected)} | ${escapeMarkdown(flow.actual)} | ${flow.result} | ${escapeMarkdown(flow.evidence || 'لا توجد أخطاء مسجلة')} |`,
  );
  const failures = flows.filter((flow) => flow.result === 'فشل');
  const report = [
    '# تقرير اختبار واجهة Amino',
    '',
    `الإجمالي: ${counts.total} تدفقاً — نجح: ${counts.passed}، فشل: ${counts.failed}، لم يُنفَّذ: ${counts.notRun}.`,
    `ضجيج معروف مستبعد من الإخفاقات: ${knownNoise.size ? [...knownNoise].join('؛ ') : 'لم يُرصد.'}`,
    '',
    '| التدفق | الخطوات | المتوقع | الفعلي | النتيجة | الدليل |',
    '|---|---|---|---|---|---|',
    ...rows,
    '',
    '## الأعطال مرتبة بالخطورة',
    '',
    ...(failures.length
      ?       (failures as SortableFlowResults)
        .toSorted((left, right) => {
          const severity = (flow: FlowResult): number =>
            /حساب|تسجيل|دردشة/.test(flow.flow) ? 0 : /منتدى|المنشورات/.test(flow.flow) ? 1 : 2;
          return severity(left) - severity(right);
        })
        .map((flow: FlowResult, index: number) =>
          `${index + 1}. **${flow.flow}** — الخطورة: ${/حساب|تسجيل|دردشة/.test(flow.flow) ? 'مرتفعة' : /منتدى|المنشورات/.test(flow.flow) ? 'متوسطة' : 'منخفضة'}؛ الشاشة/الخطوة: ${flow.steps}. الفعلي: ${flow.actual}. الدليل: ${flow.evidence || 'لا توجد رسالة خطأ مسجلة'}. الملف المشتبه به: ${suspectedFile(flow)}.`,
        )
      : ['لم تُسجّل أعطال تدفقات.']),
    '',
    '## ضجيج معروف',
    '',
    ...([...knownNoise].length ? [...knownNoise].map((noise) => `- ${noise}`) : ['لم يُرصد ضجيج معروف.']),
    '',
  ].join('\n');
  await writeFile(path.resolve('UI-TEST-LOG.md'), report, 'utf8');
}

test('Arabic browser UI workflows', async ({ browser }) => {
  const contexts: BrowserContext[] = [];
  const pages: Page[] = [];
  const eventLogs: EvidenceEvent[][] = [];
  let forumUrl: string | null = null;
  let forumCreated = false;
  let publicChatUrl: string | null = null;

  const newUserPage = async (): Promise<Page> => {
    const context = await browser.newContext();
    contexts.push(context);
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    page.setDefaultNavigationTimeout(15_000);
    const events: EvidenceEvent[] = [];
    eventLogs.push(events);
    pages.push(page);
    addBrowserLogging(page, events);
    return page;
  };

  const record = async (
    flow: string,
    steps: string,
    expected: string,
    page: Page | null,
    operation: () => Promise<string>,
  ): Promise<boolean> => {
    const offsets = eventLogs.map((events) => events.length);
    try {
      const actual = await operation();
      const unexpected = unexpectedBrowserDiagnostics(offsets, eventLogs);
      if (unexpected.length) {
        const details = unexpected.map((event) => `${event.kind}: ${event.detail}`).join('; ');
        throw new Error(`Unexpected browser diagnostics: ${details}`);
      }
      const evidence = evidenceSince(offsets, eventLogs);
      flows.push({ flow, steps, expected, actual, result: 'نجح', evidence });
      return true;
    } catch (error) {
      const message = stripAnsi(error instanceof Error ? error.message : String(error));
      let screenshot = '';
      if (page) {
        await mkdir(artifactDirectory, { recursive: true });
        const screenshotPath = path.join(artifactDirectory, `${flows.length + 1}-${Date.now()}.png`);
        try {
          await page.screenshot({ path: screenshotPath, fullPage: true, timeout: 10_000 });
          screenshot = `؛ لقطة: ${path.relative(process.cwd(), screenshotPath)}`;
        } catch (screenshotError) {
          screenshot = `؛ تعذر التقاط اللقطة: ${String(screenshotError)}`;
        }
      }
      const evidence = evidenceSince(offsets, eventLogs);
      flows.push({
        flow,
        steps,
        expected,
        actual: `تعذر إكمال الخطوات: ${message}`,
        result: 'فشل',
        evidence: `${evidence || 'لم تُسجل أخطاء كونسول أو استجابات فاشلة'}${screenshot}`,
      });
      return false;
    }
  };

  const notRun = (flow: string, steps: string, expected: string, reason: string): void => {
    flows.push({ flow, steps, expected, actual: reason, result: 'لم يُنفَّذ', evidence: reason });
  };

  const first = await newUserPage();
  const second = await newUserPage();
  const failureNames: string[] = [];

  try {
    if (!await record('1. الحساب الأول: التسجيل والخروج والدخول', 'فتح التسجيل، إنشاء مستخدم فريد، تسجيل الخروج ثم الدخول بالبريد وكلمة المرور.', 'إنشاء الحساب ثم العودة لشاشة الدخول بعد الخروج ثم دخول ناجح.', first, async () => {
      await register(first, accounts[0]!);
      await logout(first);
      await login(first, accounts[0]!);
      return `نجح التسجيل والخروج والدخول للمستخدم ${accounts[0]!.username}.`;
    })) failureNames.push('1');

    if (!await record('2. إنشاء منتدى', 'الانتقال إلى «منتديات»، اختيار إنشاء منتدى مخصص، رفع أيقونة اختبار داخل المتصفح، وإرسال النموذج.', 'ظهور المنتدى الجديد وفتح صفحته.', first, async () => {
      await first.goto('/');
      await first.getByRole('button', { name: 'منتديات', exact: true }).click();
      await first.getByRole('button', { name: 'أنشئ الخاص بك!', exact: true }).click();
      await first.getByRole('button', { name: /مخصص/ }).click();
      await first.getByRole('button', { name: 'إنشاء', exact: true }).click();
      const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/pS8AAAAASUVORK5CYII=', 'base64');
      await uploadCloudinaryImage(first, first.locator('input[type="file"]').first(), {
        name: 'ui-icon.png',
        mimeType: 'image/png',
        buffer: png,
      });
      await expect(first.getByRole('img', { name: 'Community Icon' })).toBeVisible();
      await first.getByPlaceholder('مثال: محبي الأنمي والمانجا').fill(forumName);
      const createResponse = first.waitForResponse(
        (response) => response.url().endsWith('/communities') && response.request().method() === 'POST',
        { timeout: 15_000 },
      );
      await first.getByRole('button', { name: 'تأكيد وإنشاء المنتدى', exact: true }).click();
      const response = await createResponse;
      if (response.status() !== 201) throw new Error(`POST /communities returned HTTP ${response.status()}.`);
      const responseBody = asRecord(await response.json());
      const community = asRecord(responseBody?.community);
      const communityId = community?.id;
      if (typeof communityId !== 'string' || !communityId) throw new Error('POST /communities did not return a community ID.');
      forumUrl = new URL(`/community/${communityId}`, first.url()).href;
      await first.goto(forumUrl);
      await expect(first.getByText(forumName, { exact: false }).first()).toBeVisible({ timeout: 15_000 });
      forumCreated = true;
      return `أعاد POST /communities HTTP ${response.status()}؛ فُتحت صفحة المنتدى «${forumName}» في ${safeUrl(forumUrl)}.`;
    })) failureNames.push('2');

    if (forumCreated) {
      const postsOk = await record('3. المنشورات والتفاعل', 'فتح قائمة «+»، إنشاء الأنواع النشطة (صورة، سؤال، استطلاع، مدونة)، ثم الإعجاب والتعليق.', 'إنشاء كل نوع فعلي متاح، وتسجيل إعجاب وتعليق ظاهرين.', first, async () => {
        if (!forumUrl) throw new Error('لم يُحفظ مسار المنتدى.');
        await first.goto(forumUrl);
        const createButton = first.getByRole('button', { name: /إنشاء|إضافة|Create|\+/ }).first();
        await createButton.click();
        const visibleMenu = await first.locator('button').allTextContents();
        const activeTypes = ['صورة', 'سؤال', 'استطلاع', 'مدونة'].filter((label) => visibleMenu.some((text) => text.includes(label)));
        if (!activeTypes.length) throw new Error('لم تظهر أنواع المنشورات النشطة في قائمة الإنشاء.');
        const createdTitles: string[] = [];
        let firstPostUrl: string | null = null;
        for (const [index, type] of activeTypes.entries()) {
          await first.getByRole('button', { name: new RegExp(type) }).click();
          const title = `UI ${type} ${suffix} ${index}`;
          const textInputs = first.locator('input:not([type="file"]), textarea');
          await expect(textInputs.first()).toBeVisible();
          const inputCount = await textInputs.count();
          if (!inputCount) throw new Error(`لم تظهر حقول إدخال لنوع ${type}.`);
          await textInputs.first().fill(title);
          for (let inputIndex = 1; inputIndex < inputCount; inputIndex += 1) {
            const input = textInputs.nth(inputIndex);
            if (await input.isVisible() && !(await input.inputValue())) {
              await input.fill(inputIndex === 1 ? `وصف اختبار ${suffix}` : `اختيار ${inputIndex}`);
            }
          }
          if (type === 'مدونة') {
            const editor = first.locator('[contenteditable="true"]');
            await expect(editor).toBeVisible();
            await editor.fill(`محتوى تجريبي ${suffix}`);
          }
          if (type === 'صورة') {
            const imageInput = first.locator('input[type="file"]').first();
            await uploadCloudinaryImage(first, imageInput, {
              name: 'ui-post.png',
              mimeType: 'image/png',
              buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/pS8AAAAASUVORK5CYII=', 'base64'),
            });
          }
          await first.getByRole('button', { name: /نشر|إنشاء|حفظ/ }).last().click();
          await expect(first.getByText(title, { exact: false })).toBeVisible({ timeout: 30_000 });
          createdTitles.push(title);
          if (index === 0) firstPostUrl = first.url();
          if (index < activeTypes.length - 1 && forumUrl) await first.goto(forumUrl);
          if (index < activeTypes.length - 1) await first.getByRole('button', { name: /إنشاء|إضافة|Create|\+/ }).first().click();
        }
        if (!firstPostUrl) throw new Error('لم يُحفظ مسار أول منشور.');
        await first.goto(firstPostUrl);
        const likeResponse = first.waitForResponse(
          (response) => response.url().includes('/posts/') && response.url().endsWith('/like') && response.request().method() === 'POST',
          { timeout: 15_000 },
        ).then(
          (response) => ({ response }),
          (error: unknown) => ({ error }),
        );
        const likeButton = first.locator('div.fixed.bottom-0').getByRole('button').first();
        await expect(likeButton).toBeVisible();
        await expect(likeButton).toContainText(/اعجاب|إعجاب/);
        await likeButton.click();
        const outcome = await likeResponse;
        if ('error' in outcome) {
          throw new Error(`No like response was received: ${outcome.error instanceof Error ? outcome.error.message : String(outcome.error)}`);
        }
        const liked = outcome.response;
        if (liked.status() < 200 || liked.status() >= 300) throw new Error(`Post like returned HTTP ${liked.status()}.`);
        const commentInput = first.locator('textarea').last();
        await commentInput.fill(`تعليق UI ${suffix}`);
        await first.getByRole('button', { name: /إرسال|تعليق|نشر/ }).last().click();
        await expect(first.getByText(`تعليق UI ${suffix}`, { exact: false })).toBeVisible();
        return `أُنشئت الأنواع: ${createdTitles.join('، ')} مع إعجاب وتعليق.`;
      });
      if (!postsOk) failureNames.push('3');
    } else {
      notRun('3. المنشورات والتفاعل', 'إنشاء أنواع المنشورات النشطة، الإعجاب والتعليق.', 'إنشاء منشورات والتفاعل معها.', 'لم يُنفَّذ: تعذّر إنشاء المنتدى prerequisite.');
    }

    if (forumCreated) {
      if (!await record('4. انضمام المستخدم الثاني والدردشة العامة عبر SSE', 'تسجيل المستخدم الثاني في سياق مستقل، فتح المنتدى، الانضمام، إنشاء دردشة عامة وإرسال رسالة، ومراقبتها من سياق المستخدم الثاني المفتوح دون إعادة تحميل.', 'ظهور الرسالة الجديدة فوراً لدى المستخدم الثاني عبر اتصال المتصفح اللحظي.', second, async () => {
        await register(second, accounts[1]!);
        if (!forumUrl) throw new Error('لا يوجد مسار منتدى.');
        const communityId = new URL(forumUrl).pathname.split('/').filter(Boolean).at(-1);
        if (!communityId) throw new Error('تعذر استخراج معرّف المنتدى من مساره.');
        await second.goto(forumUrl);
        const joinButton = second.getByRole('button', { name: /انضم/ });
        await expect(joinButton).toBeVisible();
        const joinResponse = second.waitForResponse(
          (response) => response.url().endsWith(`/communities/${communityId}/join`) && response.request().method() === 'POST',
          { timeout: 10_000 },
        );
        await joinButton.click();
        const joined = await joinResponse;
        if (joined.status() !== 200) throw new Error(`Community join returned HTTP ${joined.status()}.`);
        await second.goto(`/community/${communityId}/members`);
        await expect(second.getByText(accounts[1]!.username, { exact: false }).first()).toBeVisible();

        await first.goto(forumUrl);
        const createButton = first.getByRole('button', { name: /إنشاء|إضافة|Create|\+/ }).first();
        await createButton.click();
        await first.getByRole('button', { name: /دردشة عامة/ }).click();
        const chatName = `UI public chat ${suffix}`;
        const chatNameInput = first.locator('input[type="text"]').first();
        await expect(chatNameInput).toBeVisible();
        await chatNameInput.fill(chatName);
        const createChatResponse = first.waitForResponse(
          (response) => response.url().endsWith(`/communities/${communityId}/chats`) && response.request().method() === 'POST',
          { timeout: 10_000 },
        );
        await first.getByRole('button', { name: /إنشاء الدردشة/ }).click();
        const chatResponse = await createChatResponse;
        if (chatResponse.status() !== 201) throw new Error(`Public chat creation returned HTTP ${chatResponse.status()}.`);
        const chatEntity = asRecord(asRecord(await chatResponse.json())?.chat);
        const chatId = chatEntity?.id;
        if (typeof chatId !== 'string' || !chatId) throw new Error('Public chat response did not contain a chat ID.');
        publicChatUrl = new URL(`/community/${communityId}/chats/${chatId}`, first.url()).href;
        await first.goto(publicChatUrl);
        await expect(first.locator('input[type="text"]').last()).toBeVisible({ timeout: 15_000 });
        const streamResponse = second.waitForResponse(
          (response) => response.url().endsWith(`/chats/${chatId}/messages/stream`) && response.status() === 200,
          { timeout: 15_000 },
        );
        await second.goto(publicChatUrl);
        const sse = await streamResponse;
        if (sse.status() !== 200) throw new Error(`SSE stream returned HTTP ${sse.status()}.`);
        const chatInput = second.locator('input[type="text"]').last();
        await expect(chatInput).toBeVisible({ timeout: 15_000 });
        const message = `SSE UI ${suffix}`;
        const secondUrlBeforeMessage = second.url();
        await first.locator('input[type="text"]').last().fill(message);
        await first.getByRole('button', { name: /إرسال/ }).last().click();
        await expect(second.getByText(message, { exact: false })).toBeVisible({ timeout: 20_000 });
        if (second.url() !== secondUrlBeforeMessage) throw new Error('تغيّر مسار المستخدم الثاني أثناء انتظار رسالة SSE.');
        return `اتصال SSE أعاد HTTP ${sse.status()}، وظهرت «${message}» في المسار نفسه دون إعادة تحميل.`;
      })) failureNames.push('4');
    } else {
      await register(second, accounts[1]!);
      notRun('4. انضمام المستخدم الثاني والدردشة العامة عبر SSE', 'تسجيل مستخدم ثانٍ، الانضمام للمنتدى، إنشاء دردشة عامة وإرسال رسالة ومراقبة SSE.', 'وصول الرسالة فوراً في السياق الثاني.', 'لم يُنفَّذ: سُجّل المستخدم الثاني في سياق مستقل، لكن تعذّر إنشاء المنتدى اللازم للانضمام والدردشة.');
    }

    if (forumCreated) {
      if (!await record('5. دردشة خاصة وتبادل وردّ', 'فتح ملف المستخدم الآخر من قائمة أعضاء المنتدى، بدء دردشة خاصة، قبول الطلب من المستخدم الثاني، تبادل رسالة ثم الرد عليها.', 'تظهر رسائل الطرفين والرد المقتبس لدى الطرفين.', second, async () => {
        if (!forumUrl) throw new Error('لا يوجد مسار المنتدى.');
        const communityId = new URL(forumUrl).pathname.split('/').filter(Boolean).at(-1);
        if (!communityId) throw new Error('تعذر استخراج معرّف المنتدى من مساره.');
        await first.goto(`/community/${communityId}/members`);
        const memberName = first.getByText(accounts[1]!.username, { exact: false }).first();
        await expect(memberName).toBeVisible({ timeout: 15_000 });
        await memberName.click();
        await expect(first.getByText(/دردشة|رسالة/).first()).toBeVisible({ timeout: 10_000 });
        await first.getByRole('button', { name: /دردشة|رسالة/ }).last().click();
        const firstMessage = `Private invite ${suffix}`;
        const inviteInput = first.locator('input[type="text"]:visible').last();
        await expect(inviteInput).toBeVisible();
        await inviteInput.fill(firstMessage);
        const privateChatCreation = first.waitForResponse(
          (response) => response.url().endsWith(`/communities/${communityId}/private-chats`) && response.request().method() === 'POST',
          { timeout: 15_000 },
        ).then(
          (response) => ({ response }),
          (error: unknown) => ({ error }),
        );
        await first.getByRole('button', { name: /إرسال/ }).last().click();
        const privateChatOutcome = await privateChatCreation;
        if ('error' in privateChatOutcome) {
          throw new Error(`Private-chat creation request did not complete: ${privateChatOutcome.error instanceof Error ? privateChatOutcome.error.message : String(privateChatOutcome.error)}`);
        }
        const privateChatResponse = privateChatOutcome.response;
        if (privateChatResponse.status() !== 201) {
          throw new Error(`Private-chat creation returned HTTP ${privateChatResponse.status()}.`);
        }
        const privateChatEntity = asRecord(asRecord(await privateChatResponse.json())?.chat);
        const privateChatId = privateChatEntity?.id;
        if (typeof privateChatId !== 'string' || !privateChatId) throw new Error('Private-chat response did not include an ID.');
        const privateChatUrl = new URL(`/community/${communityId}/chats/${privateChatId}`, first.url()).href;
        await first.goto(privateChatUrl);
        await expect(first.locator('input[type="text"]').last()).toBeVisible({ timeout: 15_000 });
        await second.goto(privateChatUrl);
        const acceptRequest = second.getByRole('button', { name: /قبول/ });
        const secondMessageInput = second.locator('input[type="text"]').last();
        await expect(acceptRequest.or(secondMessageInput)).toBeVisible({ timeout: 15_000 });
        if (await acceptRequest.isVisible().catch(() => false)) await acceptRequest.click();
        await expect(secondMessageInput).toBeVisible({ timeout: 15_000 });
        const secondMessage = `Private reply ${suffix}`;
        const messageResponse = second.waitForResponse(
          (response) => response.url().includes('/messages') && response.request().method() === 'POST',
          { timeout: 10_000 },
        );
        await second.locator('input[type="text"]').last().fill(secondMessage);
        await second.getByRole('button', { name: /إرسال/ }).last().click();
        const posted = await messageResponse;
        if (posted.status() < 200 || posted.status() >= 300) throw new Error(`Private message returned HTTP ${posted.status()}.`);
        await expect(first.getByText(secondMessage, { exact: false })).toBeVisible({ timeout: 15_000 });
        const messageBubble = first.locator('[id^="chat-message-"]').filter({ hasText: secondMessage }).first();
        await expect(messageBubble).toBeVisible();
        const bubbleId = await messageBubble.getAttribute('id');
        if (!bubbleId) throw new Error('لم يُعثر على معرّف فقاعة الرسالة للرد.');
        const gestureTarget = first.locator(`#${bubbleId} .flex.flex-col`).first();
        const bounds = await gestureTarget.boundingBox();
        if (!bounds) throw new Error('فقاعة الرسالة خارج مساحة العرض ولا يمكن تنفيذ إيماءة الرد.');
        const startX = bounds.x + bounds.width / 2;
        const startY = bounds.y + bounds.height / 2;
        await first.mouse.move(startX, startY);
        await first.mouse.down();
        await first.mouse.move(startX - 72, startY, { steps: 8 });
        await first.mouse.up();
        const replyInput = first.locator('input[type="text"]').last();
        await expect(replyInput).toBeVisible();
        const replyText = `Reply UI ${suffix}`;
        await replyInput.fill(replyText);
        await first.getByRole('button', { name: /إرسال/ }).last().click();
        await expect(second.getByText(replyText, { exact: false })).toBeVisible({ timeout: 15_000 });
        return `ظهرت رسالة المستخدم الثاني «${secondMessage}» ورد المستخدم الأول «${replyText}» في الدردشة الخاصة.`;
      })) failureNames.push('5');
    } else {
      notRun('5. دردشة خاصة', 'بدء دردشة خاصة بين المستخدمين وتبادل رسالة.', 'تظهر الرسالة لدى الطرفين.', 'لم يُنفَّذ: تعذّر إنشاء المنتدى prerequisite.');
    }

    if (!await record('6. الملف الشخصي والإعدادات', 'فتح الملف الشخصي، تعديل حقل ظاهر، ثم تعديل إعداد تطبيق ظاهر.', 'حفظ التغييرات وإظهار القيمة الجديدة دون أخطاء.', first, async () => {
      await first.goto('/');
      await expect(first.getByRole('button', { name: 'User Profile' })).toBeVisible();
      await first.getByRole('button', { name: 'User Profile' }).click();
      await expect(first.getByRole('button', { name: /تعديل البروفايل/ })).toBeVisible();
      await first.getByRole('button', { name: /تعديل البروفايل/ }).click();
      await first.getByText('تعديل السيرة الذاتية', { exact: true }).click();
      const profileField = first.locator('textarea:visible').first();
      await expect(profileField).toBeVisible();
      await profileField.fill(`UI bio ${suffix}`);
      await first.getByRole('button', { name: 'حفظ', exact: true }).click();
      await expect(first.getByText(`UI bio ${suffix}`, { exact: false })).toBeVisible({ timeout: 15_000 });
      await first.getByRole('button', { name: 'رجوع' }).click();
      await first.getByRole('button', { name: 'Menu' }).click();
      await first.getByText('إعدادات', { exact: true }).click();
      await expect(first.getByText('اسمح بطلبات الدردشة الواردة', { exact: true })).toBeVisible();
      await first.getByText('اسمح بطلبات الدردشة الواردة', { exact: true }).click();
      await first.getByRole('button', { name: 'أعضاء أتابعهم', exact: true }).click();
      await expect(first.getByText('أعضاء أتابعهم', { exact: true })).toBeVisible();
      return 'حُفظت السيرة الذاتية وتغيّر إعداد طلبات الدردشة إلى «أعضاء أتابعهم».';
    })) failureNames.push('6');

    if (!await record('7. البحث عن المنتديات والمستخدمين', 'فتح البحث والبحث عن اسم المنتدى ثم اسم المستخدم الثاني.', 'ظهور المنتدى والمستخدم ضمن نتائج البحث.', first, async () => {
      await first.goto('/');
      await expect(first.getByText('بحث', { exact: true })).toBeVisible();
      await first.getByText('بحث', { exact: true }).click();
      const search = first.locator('input[placeholder*="ابحث"]').first();
      await search.fill(forumName);
      await first.getByRole('button', { name: 'منتديات', exact: true }).click();
      await expect(first.getByText(forumName, { exact: false }).first()).toBeVisible({ timeout: 15_000 });
      await search.fill(accounts[1]!.username);
      await first.getByRole('button', { name: 'المستخدمين', exact: true }).click();
      await expect(first.getByText(accounts[1]!.username, { exact: false }).first()).toBeVisible({ timeout: 15_000 });
      return `ظهر المنتدى «${forumName}» وظهر المستخدم ${accounts[1]!.username} في نتائج البحث.`;
    })) failureNames.push('7');

    let mailpitInfo: { status: number; text: string; data: unknown } | null = null;
    let mailpitProbeError = '';
    try {
      mailpitInfo = await getMailpitResponse('/api/v1/info');
    } catch (error) {
      mailpitProbeError = error instanceof Error ? error.message : String(error);
    }

    if (!await record('8. إعادة تعيين كلمة المرور', 'زيارة /reset-password دون token ثم مع token مزيّف، إرسال كلمة مرور جديدة.', 'النموذج المناسب لكل حالة، إزالة token من الرابط، ورسالة رمز غير صالح.', first, async () => {
      await first.goto('/reset-password');
      await expect(first.locator('input[type="email"]')).toBeVisible();
      await first.goto('/reset-password?token=fake');
      await expect(first.locator('input[type="password"]').first()).toBeVisible();
      await expect.poll(() => new URL(first.url()).searchParams.has('token')).toBe(false);
      await first.locator('input[type="password"]').first().fill('NewUiPassword!2026');
      await first.locator('input[type="password"]').nth(1).fill('NewUiPassword!2026');
      await first.getByRole('button', { name: /تعيين|إعادة/ }).click();
      await expect(first.getByText(/غير صالح|منتهي|انتهى|غير صحيح/).first()).toBeVisible({ timeout: 15_000 });
      return 'ظهر نموذج طلب البريد بلا token، ونموذج كلمة المرور مع token؛ أزيل token وأظهرت الصفحة رفض الرمز المزيّف.';
    })) failureNames.push('8');

    if (mailpitInfo?.status === 200) {
      if (!await record('8ب. إعادة تعيين حقيقية عبر Mailpit', 'تسجيل الخروج، طلب إعادة التعيين للعنوان التجريبي، قراءة رسالة Mailpit وفتح رابطها، تغيير كلمة المرور ثم تسجيل الدخول بها.', 'وصول الرسالة إلى Mailpit، قبول الرابط الحقيقي، ثم نجاح تسجيل الدخول بكلمة المرور الجديدة.', first, async () => {
        await logout(first);
        await first.goto('/reset-password');
        await first.locator('input[type="email"]').fill(accounts[0]!.email);
        await first.getByRole('button', { name: /إرسال|طلب/ }).last().click();
        await expect(first.getByText(/أرسلنا|تم الإرسال|إعادة تعيين/).first()).toBeVisible({ timeout: 10_000 });

        let targetMessage: Record<string, unknown> | null = null;
        for (let attempt = 0; attempt < 20 && !targetMessage; attempt += 1) {
          const listing = await getMailpitResponse('/api/v1/messages?limit=50');
          if (listing.status !== 200) throw new Error(`Mailpit messages API returned HTTP ${listing.status}: ${listing.text}`);
          const messages = asRecord(listing.data)?.messages;
          if (Array.isArray(messages)) {
            targetMessage = messages.map(asRecord).find((message) =>
              message && JSON.stringify(message).toLowerCase().includes(accounts[0]!.email.toLowerCase()),
            ) ?? null;
          }
          if (!targetMessage) await new Promise((resolve) => setTimeout(resolve, 1_000));
        }
        if (!targetMessage) throw new Error(`Mailpit did not receive a reset message for ${accounts[0]!.email}.`);
        const messageId = targetMessage.ID ?? targetMessage.id ?? targetMessage.MessageID;
        if (typeof messageId !== 'string' || !messageId) throw new Error('Mailpit reset message did not include an ID.');
        const detail = await getMailpitResponse(`/api/v1/message/${encodeURIComponent(messageId)}`);
        if (detail.status !== 200) throw new Error(`Mailpit message API returned HTTP ${detail.status}.`);
        const body = collectStrings(detail.data).join('\n') + detail.text;
        const match = body.match(/https?:\/\/[^\s"'<>]+/);
        if (!match) throw new Error('Mailpit reset message did not contain an HTTP link.');
        const resetLink = match[0].replaceAll('&amp;', '&').replace(/[),.;]+$/g, '');
        const resetUrl = new URL(resetLink);
        if (!resetUrl.pathname.includes('reset-password') || !resetUrl.searchParams.has('token')) {
          throw new Error('Mailpit link did not point to a tokenized reset-password page.');
        }
        await first.goto(resetUrl.href);
        await expect(first.locator('input[type="password"]').first()).toBeVisible();
        await expect.poll(() => new URL(first.url()).searchParams.has('token')).toBe(false);
        const newPassword = 'AminoUi!2026Reset';
        await first.locator('input[type="password"]').first().fill(newPassword);
        await first.locator('input[type="password"]').nth(1).fill(newPassword);
        await first.getByRole('button', { name: /تعيين|إعادة/ }).last().click();
        await expect(first.getByText(/نجاح|تم تغيير|تم تعيين|تسجيل الدخول/).first()).toBeVisible({ timeout: 15_000 });
        activePassword = newPassword;
        await first.goto('/login');
        await login(first, accounts[0]!, activePassword);
        return `وصلت رسالة Mailpit، فُتح رابط الإعادة الحقيقي، ثم نجح الدخول بكلمة المرور الجديدة للمستخدم ${accounts[0]!.username}.`;
      })) failureNames.push('8ب');
    } else {
      const probeActual = mailpitInfo
        ? `لم يُنفَّذ: GET /api/v1/info أعاد HTTP ${mailpitInfo.status}: ${mailpitInfo.text}`
        : `لم يُنفَّذ: تعذر الاتصال بـMailpit؛ ${mailpitProbeError || 'لم تصل استجابة HTTP'}`;
      notRun('8ب. إعادة تعيين حقيقية عبر Mailpit', 'طلب إعادة تعيين حقيقي، قراءة رسالة Mailpit، فتح الرابط، تغيير كلمة المرور والدخول بها.', 'إكمال تدفق البريد الحقيقي.', probeActual);
    }

    if (!await record('9. حذف الحساب ومحاولة الدخول', 'حذف الحساب الأول، ثم تسجيل خروج المستخدم الثاني ومحاولة دخول الحساب المحذوف في سياق مستقل.', 'العودة لتسجيل الدخول وفشل الدخول للحساب المحذوف مع HTTP 401.', second, async () => {
      await first.goto('/');
      await expect(first.getByRole('button', { name: 'User Profile' })).toBeVisible();
      await first.getByRole('button', { name: 'User Profile' }).click();
      await first.getByRole('button', { name: 'Menu' }).click();
      await first.getByText('حساب', { exact: true }).click();
      await first.getByRole('button', { name: 'حذف الحساب', exact: true }).click();
      const passwordFields = first.locator('input[type="password"]');
      await expect(passwordFields.first()).toBeVisible();
      await passwordFields.first().fill(activePassword);
      await first.getByRole('button', { name: 'تأكيد حذف الحساب', exact: true }).click();
      await expect(first).toHaveURL(/\/login(?:$|[?#])/);
      await logout(second, password);
      await second.locator('input:not([type="password"]):visible').first().fill(accounts[0]!.email);
      await second.locator('input[type="password"]').first().fill(activePassword);
      const rejectedLogin = second.waitForResponse(
        (response) => response.url().endsWith('/auth/login') && response.request().method() === 'POST',
        { timeout: 10_000 },
      );
      await second.getByRole('button', { name: 'تسجيل الدخول', exact: true }).click();
      const loginResponse = await rejectedLogin;
      if (loginResponse.status() !== 401) throw new Error(`Deleted-account login returned HTTP ${loginResponse.status()}, expected 401.`);
      await expect(second.getByRole('button', { name: 'User Profile' })).not.toBeVisible({ timeout: 10_000 });
      return `حُذف الحساب، وأعاد تسجيل الدخول بالبريد وكلمة المرور الحالية HTTP ${loginResponse.status()}.`;
    })) failureNames.push('9');
  } finally {
    await writeReport();
    await Promise.all(contexts.map((context) => context.close()));
  }

  expect(failureNames, `Failed UI flows: ${failureNames.join(', ')}`).toEqual([]);
});
