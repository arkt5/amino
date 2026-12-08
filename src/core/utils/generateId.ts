const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const ID_LENGTH = 20;
// Largest multiple of ALPHABET.length that fits in a byte (0-255), used to reject
// biased bytes so every character keeps a uniform 1/62 probability.
const MAX_UNBIASED_BYTE = Math.floor(256 / ALPHABET.length) * ALPHABET.length;

/**
 * Generates a random 20-character document ID using the same alphabet as
 * Firestore's auto-generated IDs, so the format stays consistent with existing
 * documents and community links stay short. Not Firestore-specific otherwise —
 * any backend accepting arbitrary string IDs can keep using this.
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
