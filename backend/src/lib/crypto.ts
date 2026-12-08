import { randomBytes, createHash } from 'node:crypto';
import { hash as argon2Hash, verify as argon2Verify } from '@node-rs/argon2';

/**
 * argon2id لتجزئة كلمات المرور — تبرير الاختيار على bcrypt بتقرير القرارات
 * المعتمَد (memory-hard، توصية OWASP الحالية). المعاملات الافتراضية لـ
 * @node-rs/argon2 تطابق توصية OWASP (m=19456 KiB, t=2, p=1) فلا حاجة لتخصيص.
 */
export function hashPassword(password: string): Promise<string> {
  return argon2Hash(password);
}

export function verifyPassword(hash: string, password: string): Promise<boolean> {
  return argon2Verify(hash, password);
}

/**
 * رمز جلسة معتم (opaque) — 32 بايت عشوائية آمنة تشفيرياً، بترميز base64url
 * (بلا حشو `=` ولا رموز غير آمنة بعناوين URL/كوكيز). القيمة الخام تُسلَّم
 * للعميل مرة واحدة فقط ولا تُخزَّن أبداً — فقط تجزئتها (انظر hashToken).
 */
export function generateOpaqueToken(): string {
  return randomBytes(32).toString('base64url');
}

/**
 * تجزئة سريعة (SHA-256) لا argon2 — الرمز نفسه عشوائي عالي الإنتروبيا أصلاً
 * (32 بايت)، فلا حاجة لتجزئة بطيئة مقاومة لهجوم القاموس كما مع كلمات المرور.
 * السرعة هنا مطلوبة فعلياً: كل طلب مصادَق يبحث بهذه التجزئة كمفتاح مفهرس.
 */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
