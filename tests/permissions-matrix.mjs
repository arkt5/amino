/**
 * Executable permission matrix (P2.9).
 *
 * Creates throwaway actors (owner / member / outsider / anonymous) and a
 * community on a live test backend, then asserts the allow/deny outcome of
 * every (actor × action) cell from docs/security-spec.md. Run against a
 * server booted with NODE_ENV=test on an isolated test database (see
 * docs/testing.md) — never against development/production data.
 *
 * Usage: npm run test:permissions   (API_BASE_URL env overrides the base)
 */
import { randomUUID } from 'node:crypto';

const baseUrl = (process.env.API_BASE_URL ?? 'http://localhost:8080').replace(/\/+$/, '');
const runId = randomUUID().replaceAll('-', '').slice(0, 12);
const password = `Matrix-${randomUUID()}-Aa1!`;
const results = [];

function cookieHeader(jar) {
  return [...jar.entries()].map(([n, v]) => `${n}=${v}`).join('; ');
}

function updateCookies(response, jar) {
  for (const cookie of response.headers.getSetCookie?.() ?? []) {
    const [pair] = cookie.split(';', 1);
    const at = pair.indexOf('=');
    if (at < 1) continue;
    const name = pair.slice(0, at);
    const value = pair.slice(at + 1);
    if (!value || /Max-Age=0/i.test(cookie)) jar.delete(name);
    else jar.set(name, value);
  }
}

async function call(method, path, { jar, body } = {}) {
  const headers = {};
  if (jar?.size) headers.cookie = cookieHeader(jar);
  if (body !== undefined) headers['content-type'] = 'application/json';
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: 'manual',
    signal: AbortSignal.timeout(12_000),
  });
  if (jar) updateCookies(response, jar);
  const text = await response.text();
  let parsed = null;
  try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
  return { status: response.status, parsed };
}

function check(actor, action, actual, expected) {
  const expectedList = Array.isArray(expected) ? expected : [expected];
  const ok = expectedList.includes(actual);
  results.push({ actor, action, expected: expectedList.join('/'), actual, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${actor}] ${action} -> ${actual} (expected ${expectedList.join('/')})`);
  return ok;
}

function idOf(parsed, key) {
  const id = parsed?.[key]?.id;
  if (typeof id !== 'string' || !id) throw new Error(`setup failed: missing ${key}.id in ${JSON.stringify(parsed)?.slice(0, 200)}`);
  return id;
}

async function registerActor(role) {
  const jar = new Map();
  const body = {
    email: `matrix-${runId}-${role}@example.invalid`,
    username: `matrix-${runId}-${role}`,
    password,
  };
  const res = await call('POST', '/auth/register', { jar, body });
  if (res.status !== 200) throw new Error(`setup failed: register ${role} -> ${res.status}`);
  const me = await call('GET', '/auth/me', { jar });
  const userId = me.parsed?.user?.uid ?? me.parsed?.user?.id;
  if (!userId) throw new Error(`setup failed: no uid for ${role}`);
  return { role, jar, userId };
}

const owner = await registerActor('owner');
const member = await registerActor('member');
const outsider = await registerActor('outsider');
const anon = null;

const communityRes = await call('POST', '/communities', {
  jar: owner.jar,
  body: { name: `Matrix ${runId}`, typeId: 'general', iconUrl: 'https://example.invalid/icon.png', description: 'permission matrix fixture', rules: 'test' },
});
if (communityRes.status !== 201) throw new Error(`setup failed: create community -> ${communityRes.status}`);
const communityId = idOf(communityRes.parsed, 'community');

const joinRes = await call('POST', `/communities/${communityId}/join`, { jar: member.jar });
if (joinRes.status !== 200) throw new Error(`setup failed: member join -> ${joinRes.status}`);

const ownerPost = idOf((await call('POST', `/communities/${communityId}/posts`, {
  jar: owner.jar,
  body: { type: 'question', title: `Owner post ${runId}`, description: 'fixture', imageUrls: [], bgColorKey: 'accent' },
})).parsed, 'post');
const memberPost = idOf((await call('POST', `/communities/${communityId}/posts`, {
  jar: member.jar,
  body: { type: 'question', title: `Member post ${runId}`, description: 'fixture', imageUrls: [], bgColorKey: 'accent' },
})).parsed, 'post');

const publicChat = idOf((await call('POST', `/communities/${communityId}/chats`, {
  jar: owner.jar,
  body: { name: `Matrix public ${runId}` },
})).parsed, 'chat');
await call('POST', `/chats/${publicChat}/join`, { jar: member.jar });

const privateChat = idOf((await call('POST', `/communities/${communityId}/private-chats`, {
  jar: member.jar,
  body: { targetId: owner.userId, firstMessageText: 'matrix fixture' },
})).parsed, 'chat');

// --- anonymous ---
check('anonymous', 'GET /communities/:id/posts (public read)', (await call('GET', `/communities/${communityId}/posts`)).status, 200);
check('anonymous', 'POST /communities/:id/posts', (await call('POST', `/communities/${communityId}/posts`, { body: { type: 'question', title: 'x' } })).status, 401);
check('anonymous', 'POST /communities/:id/join', (await call('POST', `/communities/${communityId}/join`)).status, 401);
check('anonymous', 'PATCH /communities/:id/profile', (await call('PATCH', `/communities/${communityId}/profile`, { body: { name: 'x' } })).status, 401);
check('anonymous', 'GET /me/profile', (await call('GET', '/me/profile')).status, 401);
check('anonymous', 'POST /posts/:id/like', (await call('POST', `/posts/${ownerPost}/like`)).status, 401);
check('anonymous', `DELETE /me/settings/blocked-users/:id`, (await call('DELETE', `/me/settings/blocked-users/${member.userId}`)).status, 401);

// --- outsider (registered, never joined) ---
check('outsider', 'POST /communities/:id/posts', (await call('POST', `/communities/${communityId}/posts`, { jar: outsider.jar, body: { type: 'question', title: 'x', description: 'fixture', imageUrls: [], bgColorKey: 'accent' } })).status, 403);
check('outsider', 'POST /posts/:id/like', (await call('POST', `/posts/${ownerPost}/like`, { jar: outsider.jar })).status, 403);
check('outsider', 'PATCH /communities/:id/profile {nickname}', (await call('PATCH', `/communities/${communityId}/profile`, { jar: outsider.jar, body: { nickname: 'x' } })).status, 404);
check('outsider', 'PATCH /communities/:id/profile {} (empty patch must not bypass membership)', (await call('PATCH', `/communities/${communityId}/profile`, { jar: outsider.jar, body: {} })).status, 404);
check('outsider', 'POST /communities/:id/private-chats (target=member)', (await call('POST', `/communities/${communityId}/private-chats`, { jar: outsider.jar, body: { targetId: member.userId } })).status, 403);
check('outsider', 'GET /chats/:privateChatId (not a participant)', (await call('GET', `/chats/${privateChat}`, { jar: outsider.jar })).status, 404);
check('outsider', 'POST /chats/:publicChatId/messages (not a member)', (await call('POST', `/chats/${publicChat}/messages`, { jar: outsider.jar, body: { text: 'intrusion' } })).status, [403, 404]);
check('outsider', 'DELETE /posts/:memberPostId (not author, not leader)', (await call('DELETE', `/posts/${memberPost}`, { jar: outsider.jar })).status, 403);

// --- member ---
check('member', 'POST /communities/:id/posts', (await call('POST', `/communities/${communityId}/posts`, { jar: member.jar, body: { type: 'question', title: `Member again ${runId}`, description: 'fixture', imageUrls: [], bgColorKey: 'accent' } })).status, 201);
check('member', 'POST /posts/:ownerPostId/like', (await call('POST', `/posts/${ownerPost}/like`, { jar: member.jar })).status, 200);
check('member', 'PATCH /communities/:id/profile {nickname} (own membership profile)', (await call('PATCH', `/communities/${communityId}/profile`, { jar: member.jar, body: { nickname: 'x' } })).status, 200);
check('member', 'POST /communities/:id/private-chats (target=outsider, non-member target)', (await call('POST', `/communities/${communityId}/private-chats`, { jar: member.jar, body: { targetId: outsider.userId } })).status, 403);
check('member', 'POST /chats/:privateChatId/accept-request (own request)', (await call('POST', `/chats/${privateChat}/accept-request`, { jar: member.jar })).status, 403);
check('member', 'DELETE /posts/:ownerPostId (not author)', (await call('DELETE', `/posts/${ownerPost}`, { jar: member.jar })).status, 403);
check('member', 'POST /communities/:id/members/:ownerId/kick (not leader)', (await call('POST', `/communities/${communityId}/members/${owner.userId}/kick`, { jar: member.jar })).status, 403);
check('member', 'DELETE /posts/:ownPostId (author)', (await call('DELETE', `/posts/${memberPost}`, { jar: member.jar })).status, 200);

// --- owner ---
check('owner', 'POST /chats/:privateChatId/accept-request (target)', (await call('POST', `/chats/${privateChat}/accept-request`, { jar: owner.jar })).status, 200);
check('owner', 'GET /chats/:privateChatId (participant)', (await call('GET', `/chats/${privateChat}`, { jar: owner.jar })).status, 200);
check('owner', 'POST /chats/:privateChatId/messages', (await call('POST', `/chats/${privateChat}/messages`, { jar: owner.jar, body: { text: 'owner reply' } })).status, 201);
check('owner', 'PATCH /communities/:id/profile {nickname}', (await call('PATCH', `/communities/${communityId}/profile`, { jar: owner.jar, body: { nickname: `owner-${runId}` } })).status, 200);
check('owner', 'DELETE /posts/:ownerPostId (author)', (await call('DELETE', `/posts/${ownerPost}`, { jar: owner.jar })).status, 200);

const failed = results.filter((r) => !r.ok);
console.log(`\nPermission matrix: ${results.length - failed.length}/${results.length} passed${failed.length ? `, ${failed.length} FAILED` : ''}`);
if (failed.length) {
  for (const f of failed) console.log(`  FAIL [${f.actor}] ${f.action} -> ${f.actual} (expected ${f.expected})`);
  process.exitCode = 1;
}
