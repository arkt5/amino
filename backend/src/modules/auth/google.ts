import { eq } from 'drizzle-orm';
import { db } from '../../db/client';
import { users } from '../../db/schema/index';
import { exchangeCodeForAccessToken, fetchGoogleProfile } from '../../lib/googleOAuth';
import { conflict, unauthorized } from '../../lib/errors';
import { generateId } from '../../lib/ids';
import { createSession, deriveAminoId, isUniqueViolation, toAppUser, type AppUser, type SessionTokens } from './service';

/**
 * سياسة الربط: لا ربط تلقائي بين حساب Google وحساب كلمة مرور موجود بنفس
 * البريد — قرار مبسَّط متعمَّد لا يوسّع نطاق الدفعة المعتمَدة (لم تُطلب آلية
 * ربط حسابات صراحة). حساب موجود بمزوّد password يواجه خطأً واضحاً بدل ربط
 * صامت. إن احتاج المستخدم ربطاً فعلياً لاحقاً، هذا قرار منفصل يُطلب صراحة.
 */
export async function handleGoogleCallback(code: string): Promise<{ user: AppUser; session: SessionTokens }> {
  const accessToken = await exchangeCodeForAccessToken(code);
  const profile = await fetchGoogleProfile(accessToken);

  if (!profile.emailVerified) {
    throw unauthorized('auth/google-email-unverified', 'Google account email is not verified');
  }

  const [existing] = await db.select().from(users).where(eq(users.email, profile.email)).limit(1);
  if (existing) {
    if (existing.authProvider !== 'google') {
      throw conflict(
        'auth/google-email-taken',
        'An account with this email already exists — log in with your password instead',
      );
    }
    const session = await createSession(existing.id);
    return { user: toAppUser(existing), session };
  }

  const now = Date.now();
  const MAX_AMINO_ID_ATTEMPTS = 5;
  for (let attempt = 0; attempt < MAX_AMINO_ID_ATTEMPTS; attempt++) {
    const aminoId = deriveAminoId(profile.name);
    try {
      const [row] = await db
        .insert(users)
        .values({
          id: generateId(),
          email: profile.email,
          passwordHash: null,
          authProvider: 'google',
          aminoId,
          aminoIdLower: aminoId.toLowerCase(),
          username: profile.name,
          usernameLower: profile.name.toLowerCase(),
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      const session = await createSession(row.id);
      return { user: toAppUser(row), session };
    } catch (error) {
      if (isUniqueViolation(error, 'users_amino_id_unique') || isUniqueViolation(error, 'users_amino_id_lower_unique')) {
        continue;
      }
      if (isUniqueViolation(error, 'users_email_unique')) {
        // سباق نادر: حساب أُنشئ بنفس البريد بين التحقق أعلاه وهذه المحاولة
        // (مثلاً تسجيل عادي متزامن) — أعد القراءة بدل فشل الطلب بالكامل.
        const [race] = await db.select().from(users).where(eq(users.email, profile.email)).limit(1);
        if (race) {
          const session = await createSession(race.id);
          return { user: toAppUser(race), session };
        }
      }
      throw error;
    }
  }
  throw conflict('auth/amino-id-generation-failed', 'Could not generate a unique identifier, please retry');
}
