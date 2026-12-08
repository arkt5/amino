const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const ID_LENGTH = 20;
// Largest multiple of ALPHABET.length that fits in a byte (0-255), used to reject
// biased bytes so every character keeps a uniform 1/62 probability.
const MAX_UNBIASED_BYTE = Math.floor(256 / ALPHABET.length) * ALPHABET.length;

/**
 * منقول حرفياً من core/utils/generateId.ts بالواجهة — موثَّق صراحة بـ
 * docs/backend-migration.md كصالح بلا تعديل لأي باكند يقبل معرّفات نصية
 * عشوائية. crypto.getRandomValues متاحة أصلاً بـNode 22 (Web Crypto API).
 */
export function generateId(): string {
  let id = '';
  while (id.length < ID_LENGTH) {
    const bytes = new Uint8Array(ID_LENGTH - id.length);
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte < MAX_UNBIASED_BYTE) {
        id += ALPHABET[byte % ALPHABET.length];
      }
    }
  }
  return id;
}
