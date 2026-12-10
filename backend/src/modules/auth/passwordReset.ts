import { and, eq, isNull } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { passwordResetTokens, sessions, users } from '../../db/schema/index.js';
import { env } from '../../lib/env.js';
import { generateOpaqueToken, hashPassword, hashToken } from '../../lib/crypto.js';
import { unauthorized } from '../../lib/errors.js';
import { generateId } from '../../lib/ids.js';
import { sendMail } from '../../lib/mailer.js';

const RESET_TOKEN_TTL_MS = 60 * 60_000; // ساعة واحدة، مطابقاً لسلوك Firebase الموثَّق بـdocs/backend-migration.md
// حد أدنى لزمن الاستجابة يُطبَّق دائماً بغض النظر عن مسار التنفيذ — يمنع
// تمييز "الحساب موجود" (يُرسِل بريداً فعلياً) عن "غير موجود" (يعود فوراً)
// عبر فارق التوقيت، بجانب توحيد جسم الاستجابة نفسه (لا استثناء يُميّز الحالتين).
const MIN_RESPONSE_MS = 300;

function buildResetEmail(token: string): { subject: string; text: string; html: string } {
  const link = `${env.PASSWORD_RESET_BASE_URL}?token=${encodeURIComponent(token)}`;
  return {
    subject: 'Reset your Amino password',
    text: `Reset your password: ${link}\nThis link expires in 1 hour and can be used once.`,
    html: `<p>Reset your password:</p><p><a href="${link}">${link}</a></p><p>This link expires in 1 hour and can be used once.</p>`,
  };
}

export async function requestPasswordReset(email: string): Promise<void> {
  const start = Date.now();

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (user && user.authProvider === 'password') {
    const token = generateOpaqueToken();
    const now = Date.now();
    await db.insert(passwordResetTokens).values({
      id: generateId(),
      userId: user.id,
      tokenHash: hashToken(token),
      createdAt: now,
      expiresAt: now + RESET_TOKEN_TTL_MS,
    });
    const message = buildResetEmail(token);
    await sendMail(user.email, message.subject, message.text, message.html);
  }

  const elapsed = Date.now() - start;
  if (elapsed < MIN_RESPONSE_MS) {
    await new Promise((resolve) => setTimeout(resolve, MIN_RESPONSE_MS - elapsed));
  }
}

export async function confirmPasswordReset(token: string, newPassword: string): Promise<void> {
  const hash = hashToken(token);
  const [row] = await db.select().from(passwordResetTokens).where(eq(passwordResetTokens.tokenHash, hash)).limit(1);

  if (!row || row.usedAt !== null || row.expiresAt < Date.now()) {
    throw unauthorized('auth/invalid-reset-token', 'This reset link is invalid or has expired');
  }

  const passwordHash = await hashPassword(newPassword);
  const now = Date.now();

  await db.update(users).set({ passwordHash, updatedAt: now }).where(eq(users.id, row.userId));
  await db.update(passwordResetTokens).set({ usedAt: now }).where(eq(passwordResetTokens.id, row.id));

  // إبطال كل الجلسات النشطة — يطابق سلوك Firebase الموثَّق (تغيير كلمة
  // المرور يُبطل رموز التحديث بكل الأجهزة الأخرى)، docs/backend-migration.md قسم ٦.
  await db
    .update(sessions)
    .set({ revokedAt: now })
    .where(and(eq(sessions.userId, row.userId), isNull(sessions.revokedAt)));
}
